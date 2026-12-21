import { useEffect, useState } from 'react';
import { Loader2, Save, Building2, MapPin, Share2, FileText, Leaf, MailCheck, CheckCircle2, Send, XCircle, Eye } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { Spinner, ErrorState } from '@/hooks/useContent';
import { ImageUploader } from '@/components/admin/AdminUI';
import { logActivity } from '@/services/storage';
import { getErrorMessage, cn } from '@/lib/utils';
import type { CompanySettings, CoreValue } from '@/lib/types';

type SettingsForm = {
  [K in keyof Omit<
    CompanySettings,
    'id' | 'logo_url' | 'core_values' | 'social_links' | 'updated_at' | 'show_careers' | 'show_trainings' | 'visits_count' | 'visits_reset_at'
  >]: string;
};

const EMPTY_FORM: SettingsForm = {
  company_name: '',
  tagline: '',
  description: '',
  vision: '',
  mission: '',
  approach: '',
  address: '',
  phone: '',
  email: '',
  website_url: '',
  background: '',
  commitment: '',
  sustainability_goals: '',
};

const SOCIAL_FIELDS = [
  { key: 'linkedin', label: 'LinkedIn URL' },
  { key: 'facebook', label: 'Facebook URL' },
  { key: 'twitter', label: 'X / Twitter URL' },
  { key: 'instagram', label: 'Instagram URL' },
  { key: 'youtube', label: 'YouTube URL' },
] as const;

export function AdminSettingsPage() {
  const [form, setForm] = useState<SettingsForm>(EMPTY_FORM);
  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const [coreValues, setCoreValues] = useState<CoreValue[]>([]);
  const [socialLinks, setSocialLinks] = useState<Record<string, string>>({});
  const [relayUrl, setRelayUrl] = useState('');
  const [showCareers, setShowCareers] = useState(false);
  const [showTrainings, setShowTrainings] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ ok: boolean; message: string } | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      setError(null);
      const { data, error: err } = await supabase
        .from('company_settings')
        .select('*')
        .eq('id', 1)
        .maybeSingle();
      if (cancelled) return;
      if (err) {
        setError(getErrorMessage(err));
      } else {
        if (data) {
          const s = data as CompanySettings;
          setForm({
            company_name: s.company_name ?? '',
            tagline: s.tagline ?? '',
            description: s.description ?? '',
            vision: s.vision ?? '',
            mission: s.mission ?? '',
            approach: s.approach ?? '',
            address: s.address ?? '',
            phone: s.phone ?? '',
            email: s.email ?? '',
            website_url: s.website_url ?? '',
            background: s.background ?? '',
            commitment: s.commitment ?? '',
            sustainability_goals: s.sustainability_goals ?? '',
          });
          setLogoUrl(s.logo_url);
          setCoreValues(s.core_values ?? []);
          setSocialLinks(s.social_links ?? {});
          setShowCareers(s.show_careers ?? false);
          setShowTrainings(s.show_trainings ?? false);
        }
        const { data: relay } = await supabase
          .from('app_config')
          .select('value')
          .eq('key', 'apps_script_email_url')
          .maybeSingle();
        setRelayUrl(relay?.value ?? '');
      }
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const set = <K extends keyof SettingsForm>(key: K, value: SettingsForm[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  const testRelay = async () => {
    const url = relayUrl.trim();
    if (!url) {
      setTestResult({ ok: false, message: 'Paste the Apps Script URL first, then test.' });
      return;
    }
    setTesting(true);
    setTestResult(null);
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({
          type: 'test',
          subject: 'HINGANEXUS test message',
          html: '<p>This is a test from your website dashboard. If you can read this in Gmail, the email relay is working.</p>',
          to: 'hinganexus@gmail.com',
        }),
        redirect: 'follow',
      });
      const text = await res.text();
      let ok = false;
      let message = '';
      try {
        const json = JSON.parse(text);
        ok = res.ok && json.ok === true;
        message = ok
          ? 'Test email sent! Check hinganexus@gmail.com within a minute.'
          : `Relay rejected the test: ${json.error ?? 'unknown error'}`;
      } catch {
        ok = false;
        message = text.toLowerCase().includes('sign in') || text.includes('Access Denied')
          ? 'Google is blocking access. Redeploy the Apps Script as a NEW deployment with "Who has access: Anyone" (see APPS_SCRIPT_SETUP.md).'
          : `Unexpected response (HTTP ${res.status}). Check the deployment settings.`;
      }
      setTestResult({ ok, message });
    } catch (err) {
      setTestResult({
        ok: false,
        message: err instanceof Error ? err.message : 'Test failed',
      });
    } finally {
      setTesting(false);
    }
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaveError(null);
    setSaved(false);
    setSaving(true);
    const payload = {
      ...form,
      logo_url: logoUrl,
      core_values: coreValues,
      social_links: socialLinks,
      show_careers: showCareers,
      show_trainings: showTrainings,
    };
    const { error: err } = await supabase
      .from('company_settings')
      .update(payload)
      .eq('id', 1);
    if (!err) {
      const { error: relayErr } = await supabase
        .from('app_config')
        .update({ value: relayUrl.trim(), updated_at: new Date().toISOString() })
        .eq('key', 'apps_script_email_url');
      if (relayErr) {
        setSaving(false);
        setSaveError(getErrorMessage(relayErr));
        return;
      }
    }
    setSaving(false);
    if (err) {
      setSaveError(getErrorMessage(err));
      return;
    }
    await logActivity('Updated', 'company settings', null, {});
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  if (loading) return <Spinner label="Loading settings…" />;
  if (error) return <ErrorState message={error} />;

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-dark-900">Website Settings</h1>
          <p className="text-sm text-gray-500">Company profile and details used across the website.</p>
        </div>
        <button type="submit" disabled={saving} className="btn-primary !py-2.5">
          {saving ? <><Loader2 className="h-4 w-4 animate-spin" /> Saving…</> : <><Save className="h-4 w-4" /> Save Changes</>}
        </button>
      </div>

      {saved && (
        <p className="rounded-lg bg-primary-50 px-4 py-3 text-sm font-medium text-primary-700">
          Settings saved successfully.
        </p>
      )}
      {saveError && (
        <p className="rounded-lg bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{saveError}</p>
      )}

      {/* Floating save toast so the confirmation is visible anywhere on the page */}
      <div
        aria-live="polite"
        className={cn(
          'pointer-events-none fixed bottom-6 left-1/2 z-50 -translate-x-1/2 transition-all duration-300',
          saved ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
        )}
      >
        {saved ? (
          <div className="flex items-center gap-2 rounded-full bg-dark-900 px-5 py-3 text-sm font-semibold text-white shadow-xl">
            <CheckCircle2 className="h-4.5 w-4.5 h-5 w-5 text-primary-300" />
            Settings saved successfully
          </div>
        ) : null}
      </div>

      {/* Identity */}
      <section className="card p-6">
        <SectionTitle icon={Building2} title="Company Identity" />
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="c-name" className="label">Company Name *</label>
            <input id="c-name" className="input" value={form.company_name} onChange={(e) => set('company_name', e.target.value)} required />
          </div>
          <div>
            <label htmlFor="c-tagline" className="label">Tagline</label>
            <input id="c-tagline" className="input" value={form.tagline} onChange={(e) => set('tagline', e.target.value)} />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="c-desc" className="label">Short Description</label>
            <textarea id="c-desc" rows={3} className="input resize-y" value={form.description} onChange={(e) => set('description', e.target.value)} />
          </div>
          <div className="sm:col-span-2">
            <ImageUploader bucket="company-logo" value={logoUrl} onChange={setLogoUrl} label="Company Logo" />
          </div>
        </div>
      </section>

      {/* Email relay */}
      <section className="card p-6">
        <SectionTitle icon={MailCheck} title="Email Delivery (Google Apps Script)" />
        <div className="mt-5 grid gap-4">
          <div>
            <label htmlFor="c-relay" className="label">Apps Script Web App URL</label>
            <input
              id="c-relay"
              type="url"
              className="input"
              placeholder="https://script.google.com/macros/s/…/exec"
              value={relayUrl}
              onChange={(e) => setRelayUrl(e.target.value)}
            />
            <p className="mt-1.5 text-xs text-gray-400">
              Pastes the Google Apps Script deployment URL that delivers contact and
              partnership notifications to hinganexus@gmail.com. See APPS_SCRIPT_SETUP.md
              for the one-time setup. Leave empty to keep messages in the admin dashboard only.
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={testRelay}
                disabled={testing}
                className="btn-outline !py-2 text-xs"
              >
                {testing ? <><Loader2 className="h-3.5 w-3.5 animate-spin" /> Testing…</> : <><Send className="h-3.5 w-3.5" /> Send Test Email</>}
              </button>
              {testResult ? (
                <span
                  className={`inline-flex items-center gap-1.5 text-xs font-medium ${testResult.ok ? 'text-primary-600' : 'text-red-600'}`}
                >
                  {testResult.ok ? <CheckCircle2 className="h-4 w-4" /> : <XCircle className="h-4 w-4" />}
                  {testResult.message}
                </span>
              ) : null}
            </div>
          </div>
        </div>
      </section>

      {/* Optional pages */}
      <section className="card p-6">
        <SectionTitle icon={Eye} title="Optional Pages (Navigation Links)" />
        <div className="mt-5 space-y-4">
          <p className="text-sm text-gray-500">
            Turn these on to add the page and its link to the website menu. The content of each page
            is managed under Careers and Trainings in the sidebar.
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-gray-100 p-4 transition hover:border-primary-200">
              <input
                type="checkbox"
                checked={showCareers}
                onChange={(e) => setShowCareers(e.target.checked)}
                className="mt-0.5 h-4 w-4 accent-primary-500"
              />
              <span>
                <span className="block text-sm font-semibold text-dark-900">Careers</span>
                <span className="block text-xs text-gray-500">
                  Public jobs page with online CV applications.
                </span>
              </span>
            </label>
            <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-gray-100 p-4 transition hover:border-primary-200">
              <input
                type="checkbox"
                checked={showTrainings}
                onChange={(e) => setShowTrainings(e.target.checked)}
                className="mt-0.5 h-4 w-4 accent-primary-500"
              />
              <span>
                <span className="block text-sm font-semibold text-dark-900">
                  Trainings & Internships
                </span>
                <span className="block text-xs text-gray-500">
                  Agriculture Training, IoT Training in Agriculture and more.
                </span>
              </span>
            </label>
          </div>
        </div>
      </section>

      {/* Story */}
      <section className="card p-6">
        <SectionTitle icon={FileText} title="Our Story" />
        <div className="mt-5 grid gap-5">
          <div>
            <label htmlFor="c-vision" className="label">Vision</label>
            <textarea id="c-vision" rows={3} className="input resize-y" value={form.vision} onChange={(e) => set('vision', e.target.value)} />
          </div>
          <div>
            <label htmlFor="c-mission" className="label">Mission</label>
            <textarea id="c-mission" rows={3} className="input resize-y" value={form.mission} onChange={(e) => set('mission', e.target.value)} />
          </div>
          <div>
            <label htmlFor="c-approach" className="label">Our Approach</label>
            <textarea id="c-approach" rows={3} className="input resize-y" value={form.approach} onChange={(e) => set('approach', e.target.value)} />
          </div>
          <div>
            <label htmlFor="c-background" className="label">Company Background</label>
            <textarea id="c-background" rows={4} className="input resize-y" value={form.background} onChange={(e) => set('background', e.target.value)} />
          </div>
          <div>
            <label htmlFor="c-commitment" className="label">Our Commitment</label>
            <textarea id="c-commitment" rows={3} className="input resize-y" value={form.commitment} onChange={(e) => set('commitment', e.target.value)} />
          </div>
          <CoreValuesEditor values={coreValues} onChange={setCoreValues} />
        </div>
      </section>

      {/* Contact */}
      <section className="card p-6">
        <SectionTitle icon={MapPin} title="Contact Details" />
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label htmlFor="c-address" className="label">Address</label>
            <input id="c-address" className="input" value={form.address} onChange={(e) => set('address', e.target.value)} />
          </div>
          <div>
            <label htmlFor="c-phone" className="label">Phone</label>
            <input id="c-phone" type="tel" className="input" value={form.phone} onChange={(e) => set('phone', e.target.value)} />
          </div>
          <div>
            <label htmlFor="c-email" className="label">Email</label>
            <input id="c-email" type="email" className="input" value={form.email} onChange={(e) => set('email', e.target.value)} />
          </div>
          <div>
            <label htmlFor="c-web" className="label">Website URL</label>
            <input id="c-web" type="url" className="input" placeholder="https://…" value={form.website_url} onChange={(e) => set('website_url', e.target.value)} />
          </div>
        </div>
      </section>

      {/* Social + sustainability */}
      <section className="card p-6">
        <SectionTitle icon={Share2} title="Social Links & Sustainability" />
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          {SOCIAL_FIELDS.map((field) => (
            <div key={field.key}>
              <label htmlFor={`c-${field.key}`} className="label">{field.label}</label>
              <input
                id={`c-${field.key}`}
                type="url"
                className="input"
                placeholder="https://…"
                value={socialLinks[field.key] ?? ''}
                onChange={(e) => setSocialLinks((s) => ({ ...s, [field.key]: e.target.value }))}
              />
            </div>
          ))}
          <div className="sm:col-span-2">
            <label htmlFor="c-sustain" className="label">
              <span className="inline-flex items-center gap-1.5"><Leaf className="h-3.5 w-3.5 text-primary-500" /> Sustainability Goals</span>
            </label>
            <textarea id="c-sustain" rows={3} className="input resize-y" value={form.sustainability_goals} onChange={(e) => set('sustainability_goals', e.target.value)} />
          </div>
        </div>
      </section>

      <div className="flex justify-end">
        <button type="submit" disabled={saving} className="btn-primary">
          {saving ? <><Loader2 className="h-4 w-4 animate-spin" /> Saving…</> : <><Save className="h-4 w-4" /> Save Changes</>}
        </button>
      </div>
    </form>
  );
}

function SectionTitle({ icon: Icon, title }: { icon: typeof Building2; title: string }) {
  return (
    <div className="flex items-center gap-2.5 border-b border-gray-100 pb-4">
      <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary-50 text-primary-600">
        <Icon className="h-4.5 w-4.5 h-5 w-5" />
      </span>
      <h2 className="font-display text-base font-bold text-dark-900">{title}</h2>
    </div>
  );
}

function CoreValuesEditor({
  values,
  onChange,
}: {
  values: CoreValue[];
  onChange: (v: CoreValue[]) => void;
}) {
  const update = (i: number, patch: Partial<CoreValue>) =>
    onChange(values.map((v, idx) => (idx === i ? { ...v, ...patch } : v)));

  return (
    <div>
      <span className="label">Core Values</span>
      <div className="space-y-3">
        {values.map((value, i) => (
          <div key={i} className="flex gap-2">
            <input
              className="input !w-44"
              value={value.title}
              placeholder="Title"
              aria-label={`Core value ${i + 1} title`}
              onChange={(e) => update(i, { title: e.target.value })}
            />
            <input
              className="input flex-1"
              value={value.description}
              placeholder="Description"
              aria-label={`Core value ${i + 1} description`}
              onChange={(e) => update(i, { description: e.target.value })}
            />
            <button
              type="button"
              onClick={() => onChange(values.filter((_, idx) => idx !== i))}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-gray-400 hover:bg-red-50 hover:text-red-600"
              aria-label={`Remove core value ${i + 1}`}
            >
              ×
            </button>
          </div>
        ))}
        <button
          type="button"
          onClick={() => onChange([...values, { title: '', description: '' }])}
          className="btn-outline !py-2 text-xs"
        >
          + Add Core Value
        </button>
      </div>
    </div>
  );
}
