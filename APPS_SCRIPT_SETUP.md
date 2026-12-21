# HINGANEXUS — Google Apps Script Email Relay Setup

This guide connects the website to your Gmail (hinganexus@gmail.com) using Google
Apps Script. Once done, every contact message and partnership application is
emailed to hinganexus@gmail.com automatically — within seconds of submission.

## How it works

1. A visitor submits the Contact or Become-a-Partner form.
2. The submission is saved to the database AND queued in the `email_queue` table.
3. Every 30 seconds, an automatic scheduled job (pg_cron) triggers the
   `email-dispatcher` serverless function.
4. That function forwards each queued message to your Apps Script relay.
5. The relay emails it to hinganexus@gmail.com through Gmail.

## Step-by-step

1. Go to https://script.google.com while signed in as hinganexus@gmail.com.
2. Click **New project**, name it "HINGANEXUS Email Relay".
3. Delete the sample code, paste the code below, and save.

```javascript
// HINGANEXUS email relay
// Receives JSON: { type, subject, html, to }
// Emails it to the company Gmail account (or a chosen recipient for replies
// and status confirmations).

function doPost(e) {
  try {
    const body = JSON.parse(e.postData.contents);
    if (!body || !body.subject || !body.html) {
      return jsonResponse({ ok: false, error: 'Missing subject or html' });
    }
    const to = body.to && String(body.to).indexOf('@') > 0
      ? String(body.to)
      : 'hinganexus@gmail.com';
    MailApp.sendEmail({
      to: to,
      subject: String(body.subject).slice(0, 200),
      htmlBody: String(body.html),
      name: 'HINGANEXUS Website',
    });
    return jsonResponse({ ok: true });
  } catch (err) {
    return jsonResponse({ ok: false, error: String(err) });
  }
}

function jsonResponse(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
```

4. Save, then click **Deploy > New deployment**.
5. Choose type **Web app**:
   - Description:HINGANEXUS relay
   - Execute as: **Me (hinganexus@gmail.com)**
   - Who has access: **Anyone**
6. Click Deploy and grant the requested Gmail permissions
   (Apps Script asks because it will send email on your behalf).
7. Copy the **Web app URL** (ends in `/exec`).

## Connect the relay to the website

Send the copied URL to your developer, or set it yourself in the Supabase
dashboard: Table Editor > `app_config` > row `apps_script_email_url` > paste the
URL. It takes effect within 30 seconds — no redeploy needed.

## Test it

1. Submit a test message through the website Contact page.
2. Check hinganexus@gmail.com for the message within a minute.
3. If nothing arrives: check the `email_queue` table (status column) and
   Apps Script **Executions** log for errors.

## Notes

- **IMPORTANT — we diagnosed your exact error**: your deployment responds
  **"Script function not found: doPost"**. That means the deployed version of
  the script does not contain the relay code — typically because the code was
  pasted (or saved) AFTER creating the deployment. A deployment is a frozen
  snapshot; saving the editor does NOT update it. The fix:
  1. Open https://script.google.com, open your project, and make sure the
     editor contains the full relay code (starting with `function doPost(e)…`)
     and press **Ctrl+S / Cmd+S** to save.
  2. Click **Deploy > Manage deployments >** pencil icon **> Version: New
     version > Deploy**. (Execute as: Me · Who has access: Anyone.)
  3. The Web app URL stays the same after "New version" — no need to change it
     in the dashboard.
  4. Then test with **Admin > Settings > Email Delivery > Send Test Email** —
     a green confirmation plus a test message in Gmail means everything works.
  5. If you ever see "Access Denied — You need access" instead, create
     **Deploy > New deployment** (brand new) with access "Anyone" and use that
     new link instead.
- Gmail's free daily sending limit is about 100 emails/day via Apps Script
  (MailApp quota) — far above what the forms generate.
- Uploaded partnership documents stay in the website's secure storage and appear
  in the admin dashboard; the email notes the document name so admins know to
  download it there. Gmail attachments are not sent through the relay.
- To change the destination inbox later, edit the `to:` fallback in the script
  and create a new deployment version.
