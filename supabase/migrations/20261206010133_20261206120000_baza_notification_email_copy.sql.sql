/*
# Sharper BazaAgronome notification emails (both directions, 4 languages)

1. What changes
- `baza_after_message()` (the trigger that queues notification emails) now writes
  direction-specific copy, as requested:
  - To the AGRONOMIST (farmer sent a message): "You have received a new message from
    {farmer name} ... please log in to your dashboard and respond to the message."
  - To the FARMER (agronomist replied): "You have received a response from Hinga Nexus
    Agronomist {agronomist name} ... please log in to your Hinga Nexus dashboard to check it."
- Copy is localized in Kinyarwanda (rw), French (fr), Kiswahili (sw) and English, based on
  the recipient's preferred language — same as before.
- Everything else is unchanged: only the first unread message in a conversation triggers an
  email, emails are queued into `email_queue` and delivered by the Apps Script relay.

2. No schema changes. No permission changes (function stays SECURITY DEFINER, revoked from
   PUBLIC/anon/authenticated — it only runs as a trigger).
*/

CREATE OR REPLACE FUNCTION public.baza_after_message()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_conv baza_conversations%ROWTYPE;
  v_from_agro boolean;
  v_recipient uuid;
  v_prev_unread integer;
  v_preview text;
  v_to_email text;
  v_to_name text;
  v_lang text;
  v_sender_name text;
  v_site text;
  v_link text;
  v_subject text;
  v_intro text;
  v_cta text;
  v_notify boolean;
BEGIN
  SELECT * INTO v_conv FROM baza_conversations WHERE id = NEW.conversation_id;
  IF v_conv.id IS NULL THEN
    RETURN NEW;
  END IF;
  v_from_agro := NEW.sender_id = v_conv.agronomist_id;
  v_recipient := CASE WHEN v_from_agro THEN v_conv.farmer_id ELSE v_conv.agronomist_id END;
  v_prev_unread := CASE WHEN v_from_agro THEN v_conv.farmer_unread ELSE v_conv.agronomist_unread END;
  v_preview := CASE NEW.kind WHEN 'image' THEN '[Photo]' WHEN 'voice' THEN '[Voice note]' ELSE left(NEW.body, 140) END;

  UPDATE baza_conversations SET
    last_message_at = NEW.created_at,
    last_message_preview = v_preview,
    last_sender_id = NEW.sender_id,
    farmer_unread = CASE WHEN v_from_agro THEN farmer_unread + 1 ELSE farmer_unread END,
    agronomist_unread = CASE WHEN v_from_agro THEN agronomist_unread ELSE agronomist_unread + 1 END,
    agronomist_replied = agronomist_replied OR v_from_agro
  WHERE id = NEW.conversation_id;

  SELECT email_notifications INTO v_notify FROM baza_settings WHERE id = 1;
  IF COALESCE(v_notify, true) AND v_prev_unread = 0 THEN
    SELECT email, full_name, preferred_language INTO v_to_email, v_to_name, v_lang
      FROM baza_accounts WHERE id = v_recipient AND is_active;
    SELECT full_name INTO v_sender_name FROM baza_accounts WHERE id = NEW.sender_id;
    SELECT COALESCE(NULLIF(website_url, ''), 'https://hinganexus.com') INTO v_site FROM company_settings WHERE id = 1;
    v_link := COALESCE(v_site, 'https://hinganexus.com') || '/baza-agronome/dashboard?c=' || NEW.conversation_id::text;

    IF v_to_email IS NOT NULL THEN
      IF v_from_agro THEN
        -- Recipient is the farmer; sender is the Hinga Nexus agronomist.
        v_subject := CASE v_lang
          WHEN 'rw' THEN 'BazaAgronome: gusubizwa na ' || v_sender_name
          WHEN 'fr' THEN 'BazaAgronome : reponse de votre agronome ' || v_sender_name
          WHEN 'sw' THEN 'BazaAgronome: Jibu kutoka kwa mtaalamu ' || v_sender_name
          ELSE 'BazaAgronome: You have a response from agronomist ' || v_sender_name END;
        v_intro := CASE v_lang
          WHEN 'rw' THEN 'Wakiriye igisubizo cya Hinga Nexus Agronomist'
          WHEN 'fr' THEN 'Vous avez recu une reponse de l''agronome Hinga Nexus'
          WHEN 'sw' THEN 'Umepokea jibu kutoka kwa mtaalamu wa kilimo wa Hinga Nexus'
          ELSE 'You have received a response from Hinga Nexus Agronomist' END;
        v_cta := CASE v_lang
          WHEN 'rw' THEN 'Injira muri dashboard yawe urebe igisubizo'
          WHEN 'fr' THEN 'Connectez-vous a votre tableau de bord pour lire la reponse'
          WHEN 'sw' THEN 'Ingia kwenye dashibodi yako kusoma jibu'
          ELSE 'Log in to your Hinga Nexus dashboard to check it' END;
      ELSE
        -- Recipient is the agronomist; sender is the farmer.
        v_subject := CASE v_lang
          WHEN 'rw' THEN 'BazaAgronome: Ubutumwa bushya buvuye kwa ' || v_sender_name
          WHEN 'fr' THEN 'BazaAgronome : nouveau message de ' || v_sender_name
          WHEN 'sw' THEN 'BazaAgronome: Ujumbe mpya kutoka kwa ' || v_sender_name
          ELSE 'BazaAgronome: New message from ' || v_sender_name END;
        v_intro := CASE v_lang
          WHEN 'rw' THEN 'Wakiriye ubutumwa bushya kuri BazaAgronome buvuye kwa'
          WHEN 'fr' THEN 'Vous avez recu un nouveau message sur BazaAgronome de la part de'
          WHEN 'sw' THEN 'Umepokea ujumbe mpya kwenye BazaAgronome kutoka kwa'
          ELSE 'You have received a new message on BazaAgronome from' END;
        v_cta := CASE v_lang
          WHEN 'rw' THEN 'Injira muri dashboard yawe usubize ubutumwa'
          WHEN 'fr' THEN 'Connectez-vous a votre tableau de bord et repondez au message'
          WHEN 'sw' THEN 'Ingia kwenye dashibodi yako na ujibu ujumbe'
          ELSE 'Please log in to your dashboard and respond to the message' END;
      END IF;

      INSERT INTO email_queue (email_type, subject, payload)
      VALUES (
        'baza_message',
        v_subject,
        jsonb_build_object(
          'to_email', v_to_email,
          'email_html',
            '<div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;color:#1D2923">'
            || '<h2 style="color:#176A50;margin-bottom:8px">BazaAgronome</h2>'
            || '<p>' || baza_html_escape(v_to_name) || ',</p>'
            || '<p>' || v_intro || ' <strong>' || baza_html_escape(v_sender_name) || '</strong>.</p>'
            || '<blockquote style="border-left:4px solid #2FBC8E;margin:16px 0;padding:8px 16px;background:#F7FAF8">'
            || baza_html_escape(v_preview) || '</blockquote>'
            || '<p><a href="' || v_link || '" style="display:inline-block;background:#2FBC8E;color:#fff;padding:12px 20px;border-radius:8px;text-decoration:none">'
            || v_cta || '</a></p>'
            || '<p style="font-size:12px;color:#6b7280">Hinga Nexus - BazaAgronome</p></div>'
        )
      );
    END IF;
  END IF;
  RETURN NEW;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.baza_after_message() FROM PUBLIC, anon, authenticated;