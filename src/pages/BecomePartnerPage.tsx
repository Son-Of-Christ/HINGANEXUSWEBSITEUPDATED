import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link } from 'react-router-dom';
import {
  Handshake,
  Loader2,
  CheckCircle2,
  Copy,
  FileUp,
  PiggyBank,
  Building2,
  Wrench,
  Gift,
  Landmark,
  HeartHandshake,
  Users,
  Info,
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useSeo, breadcrumbJsonLd } from '@/hooks/useSeo';
import { SectionHeading, Reveal } from '@/components/ui';
import {
  PARTNERSHIP_TYPES,
  CONTRIBUTION_TYPES,
  CURRENCIES,
  MAX_DOCUMENT_SIZE_MB,
} from '@/lib/constants';
import { uploadFile } from '@/services/storage';
import { getErrorMessage } from '@/lib/utils';

const schema = z.object({
  full_name: z.string().min(2, 'Please enter your full name'),
  organization: z.string().optional(),
  email: z.string().email('Please enter a valid email address'),
  phone: z.string().min(7, 'Please enter a valid phone number'),
  country: z.string().min(2, 'Please enter your country'),
  partnership_type: z.string().min(1, 'Please select a partnership type'),
  contribution_type: z.string().min(1, 'Please select a contribution type'),
  financial_contribution: z
    .string()
    .optional()
    .refine((v) => !v || !isNaN(Number(v)) || Number(v) >= 0, 'Enter a valid amount'),
  currency: z.string().optional(),
  message: z.string().min(20, 'Please describe your proposed support (at least 20 characters)'),
  consent: z.literal(true, { message: 'Please confirm to proceed' }),
});

type PartnerForm = z.infer<typeof schema>;

const opportunities = [
  { icon: PiggyBank, title: 'Financial Support', text: 'Donations and funding that directly expand our production capacity.' },
  { icon: Landmark, title: 'Grants & Funding', text: 'Project grants for greenhouse, livestock and innovation programs.' },
  { icon: Building2, title: 'Institutional Partnerships', text: 'Collaboration with universities, agencies and development bodies.' },
  { icon: HeartHandshake, title: 'Development Partnerships', text: 'Joint agricultural development programs with lasting local impact.' },
  { icon: Wrench, title: 'Technical Support', text: 'Expertise, training and technology transfer from experienced partners.' },
  { icon: Gift, title: 'Equipment & Materials', text: 'Donations of machinery, greenhouse systems and farm inputs.' },
];

function generateReference(): string {
  const chars = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 8; i += 1) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return `HN-${new Date().getFullYear()}-${code}`;
}

export function BecomePartnerPage() {
  useSeo({
    title: 'Agricultural Grants & Funding Opportunities in Rwanda | Partner With HINGANEXUS',
    description:
      'HINGANEXUS seeks agricultural grants, agribusiness financing and investment partnerships in Rwanda. Development agencies, NGOs, foundations and government programs can fund greenhouse and livestock projects in Musanze, Northern Province — apply through our partnership form.',
    keywords: [
      'agricultural grants Rwanda',
      'agricultural funding opportunities Africa',
      'agribusiness financing Rwanda',
      'agricultural investment opportunities East Africa',
      'government agriculture programs Rwanda',
      'grant funding for agriculture',
      'development organizations agriculture Rwanda',
      'NGO partnerships agriculture',
      'climate-smart agriculture funding',
      'food security grants Africa',
      'greenhouse farming grants',
      'livestock farming grants Rwanda',
      'donor funding agriculture',
      'impact investment agriculture',
      'foundation grants farming Rwanda',
    ],
    path: '/become-a-partner',
    jsonLd: [
      breadcrumbJsonLd([
        { name: 'Home', path: '/' },
        { name: 'Become a Partner', path: '/become-a-partner' },
      ]),
      {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: [
          {
            '@type': 'Question',
            name: 'How can I support or invest in modern agriculture in Rwanda?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'You can partner with HINGANEXUS through financial donations, grant funding, investment proposals, equipment donations or technical support. Submit the partnership application form at hinganexus.com/become-a-partner and our team will follow up with a reference number.',
            },
          },
          {
            '@type': 'Question',
            name: 'Does HINGANEXUS accept agricultural grants and institutional partnerships?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Yes. HINGANEXUS actively applies for and welcomes agricultural grants, donor funding and development partnerships. We work with government institutions, NGOs, development agencies and private funders supporting agriculture, greenhouse farming, livestock farming grants and agricultural innovation in Rwanda and East Africa.',
            },
          },
          {
            '@type': 'Question',
            name: 'How do funders and grant programs partner with HINGANEXUS?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Grantmakers, foundations, development agencies and impact investors can submit a proposal through the partnership form on this page. HINGANEXUS projects in greenhouse farming, livestock and food security in Musanze, Northern Province, Rwanda qualify for agricultural funding programs across Africa.',
            },
          },
          {
            '@type': 'Question',
            name: 'Does HINGANEXUS offer agricultural internships and student training?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Yes. Students and young agriculturists can learn modern greenhouse and livestock farming at our farms in Musanze, Northern Province, Rwanda. Contact us through the partnership form to arrange internships and training.',
            },
          },
        ],
      },
    ],
  });

  const [reference, setReference] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<PartnerForm>({ resolver: zodResolver(schema) });

  const contributionType = watch('contribution_type');
  const showFinancial = ['Financial donation', 'Investment proposal', 'Grant funding'].includes(
    contributionType ?? ''
  );

  const onSubmit = async (values: PartnerForm) => {
    setServerError(null);
    setFileError(null);

    // Prevent accidental double submission with the same reference attempt
    const referenceNumber = generateReference();
    let documentPath: string | null = null;
    let documentName: string | null = null;

    try {
      if (file) {
        const upload = await uploadFile('partnership-documents', file, 'applications');
        documentPath = upload.path;
        documentName = file.name;
      }

      const { error } = await supabase.from('partnership_applications').insert({
        reference_number: referenceNumber,
        full_name: values.full_name,
        organization: values.organization || null,
        email: values.email,
        phone: values.phone,
        country: values.country,
        partnership_type: values.partnership_type,
        contribution_type: values.contribution_type,
        financial_contribution:
          showFinancial && values.financial_contribution
            ? Number(values.financial_contribution)
            : null,
        currency: values.currency || 'USD',
        message: values.message,
        document_path: documentPath,
        document_name: documentName,
        consent: true,
      });
      if (error) throw error;
      setReference(referenceNumber);
      // Queue the notification; the scheduled dispatcher emails it to the
      // company Gmail via the Apps Script relay.
      supabase
        .from('email_queue')
        .insert({
          email_type: 'partnership',
          subject: `New partnership application ${referenceNumber} — ${values.full_name}`,
          payload: { ...values, reference_number: referenceNumber, document_name: documentName },
        })
        .then(() => undefined, () => undefined);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setServerError(getErrorMessage(err));
    }
  };

  const onFileChange = (selected: File | null) => {
    setFileError(null);
    if (!selected) {
      setFile(null);
      return;
    }
    if (selected.size > MAX_DOCUMENT_SIZE_MB * 1024 * 1024) {
      setFileError(`File must be smaller than ${MAX_DOCUMENT_SIZE_MB}MB`);
      setFile(null);
      return;
    }
    setFile(selected);
  };

  if (reference) {
    return (
      <div className="pt-18">
        <section className="container-xl flex min-h-[70vh] items-center justify-center py-20">
          <div className="card max-w-xl p-10 text-center">
            <span className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-primary-50 text-primary-500">
              <CheckCircle2 className="h-10 w-10" />
            </span>
            <h1 className="mt-6 font-display text-3xl font-bold text-dark-900">
              Application Submitted
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-gray-600">
              Thank you for your interest in partnering with HINGANEXUS. Your application
              has been received and our team will review it shortly.
            </p>
            <div className="mt-7 rounded-xl border border-primary-100 bg-primary-50 p-5">
              <p className="text-xs font-semibold uppercase tracking-widest text-primary-600">
                Your Reference Number
              </p>
              <div className="mt-2 flex items-center justify-center gap-3">
                <p className="font-display text-2xl font-bold tracking-wide text-dark-900">
                  {reference}
                </p>
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(reference);
                    setCopied(true);
                    setTimeout(() => setCopied(false), 2000);
                  }}
                  className="flex h-9 w-9 items-center justify-center rounded-lg bg-white text-primary-600 shadow-sm hover:bg-primary-100"
                  aria-label="Copy reference number"
                >
                  <Copy className="h-4 w-4" />
                </button>
              </div>
              {copied ? <p className="mt-2 text-xs text-primary-600">Copied to clipboard</p> : null}
            </div>
            <p className="mt-5 text-xs text-gray-500">
              Please save this reference number. Quote it in any future correspondence about
              your application.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link to="/" className="btn-dark">Back to Home</Link>
              <Link to="/services" className="btn-outline">Explore Our Services</Link>
            </div>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="pt-18">
      <section className="bg-gradient-to-br from-dark-900 via-primary-800 to-primary-600 py-20">
        <div className="container-xl">
          <SectionHeading
            eyebrow="Become a Partner"
            title="Invest in the Future of Agriculture"
            description="Individuals, investors, institutions, and organizations are all invited to support and grow with HINGANEXUS."
            light
          />
        </div>
      </section>

      <section className="container-xl pb-4 pt-10">
        <div className="mx-auto max-w-3xl text-sm leading-relaxed text-gray-600">
          <p>
            HINGANEXUS actively seeks <strong>agricultural grants, agribusiness
            investments and institutional partnerships</strong> to scale modern
            greenhouse farming and sustainable livestock production in Rwanda. Our
            projects qualify for support from development agencies, foundations and
            impact investors focused on <strong>food security, climate-smart
            agriculture and rural economic growth in East Africa</strong>. We also host
            <strong> agricultural internships and training</strong> for students and
            young farmers who want to learn modern farming in Rwanda.
          </p>
        </div>
      </section>

      <section className="container-xl py-16">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {opportunities.map((opp, i) => (
            <Reveal key={opp.title} delay={i * 70}>
              <div className="card h-full p-7">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary-50 text-primary-600">
                  <opp.icon className="h-5 w-5" />
                </span>
                <h3 className="mt-4 font-display text-lg font-bold text-dark-900">{opp.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-gray-600">{opp.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="bg-white py-16 sm:py-20">
        <div className="container-xl">
          <SectionHeading
            eyebrow="Partnership Application"
            title="Apply for Partnership"
            description="Complete the form below. Our team reviews every application and responds personally."
          />
          <div className="mx-auto mt-12 max-w-3xl">
            <form onSubmit={handleSubmit(onSubmit)} noValidate className="card p-8 sm:p-10">
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="full_name" className="label">Full Name *</label>
                  <input id="full_name" className="input" placeholder="Your full name" {...register('full_name')} />
                  {errors.full_name && <p className="error-text">{errors.full_name.message}</p>}
                </div>
                <div>
                  <label htmlFor="organization" className="label">Organization / Company</label>
                  <input id="organization" className="input" placeholder="Company or institution name" {...register('organization')} />
                </div>
                <div>
                  <label htmlFor="email" className="label">Email Address *</label>
                  <input id="email" type="email" className="input" placeholder="you@example.com" {...register('email')} />
                  {errors.email && <p className="error-text">{errors.email.message}</p>}
                </div>
                <div>
                  <label htmlFor="phone" className="label">Phone Number *</label>
                  <input id="phone" className="input" placeholder="+1 555 000 0000" {...register('phone')} />
                  {errors.phone && <p className="error-text">{errors.phone.message}</p>}
                </div>
                <div>
                  <label htmlFor="country" className="label">Country *</label>
                  <input id="country" className="input" placeholder="Your country" {...register('country')} />
                  {errors.country && <p className="error-text">{errors.country.message}</p>}
                </div>
                <div>
                  <label htmlFor="partnership_type" className="label">Partnership Type *</label>
                  <select id="partnership_type" className="input" defaultValue="" {...register('partnership_type')}>
                    <option value="" disabled>Select partnership type</option>
                    {PARTNERSHIP_TYPES.map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                  {errors.partnership_type && <p className="error-text">{errors.partnership_type.message}</p>}
                </div>
                <div>
                  <label htmlFor="contribution_type" className="label">Contribution Type *</label>
                  <select id="contribution_type" className="input" defaultValue="" {...register('contribution_type')}>
                    <option value="" disabled>Select contribution type</option>
                    {CONTRIBUTION_TYPES.map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                  {errors.contribution_type && <p className="error-text">{errors.contribution_type.message}</p>}
                </div>
                {showFinancial ? (
                  <>
                    <div>
                      <label htmlFor="financial" className="label">
                        Proposed Financial Contribution
                      </label>
                      <input
                        id="financial"
                        type="number"
                        min="0"
                        step="any"
                        className="input"
                        placeholder="e.g. 25000"
                        {...register('financial_contribution')}
                      />
                    </div>
                    <div>
                      <label htmlFor="currency" className="label">Currency</label>
                      <select id="currency" className="input" defaultValue="USD" {...register('currency')}>
                        {CURRENCIES.map((c) => (
                          <option key={c} value={c}>{c}</option>
                        ))}
                      </select>
                    </div>
                  </>
                ) : null}
                <div className="sm:col-span-2">
                  <label htmlFor="message" className="label">Message / Proposed Support *</label>
                  <textarea
                    id="message"
                    rows={5}
                    className="input resize-y"
                    placeholder="Explain the support you would like to provide and how you would like to partner with us..."
                    {...register('message')}
                  />
                  {errors.message && <p className="error-text">{errors.message.message}</p>}
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="document" className="label">Supporting Document (optional)</label>
                  <label
                    htmlFor="document"
                    className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-dashed border-gray-200 bg-gray-50 px-4 py-6 text-sm text-gray-500 transition hover:border-primary-300 hover:text-primary-600"
                  >
                    <FileUp className="h-5 w-5" />
                    {file ? file.name : 'Click to upload a proposal or supporting document'}
                  </label>
                  <input
                    id="document"
                    type="file"
                    className="sr-only"
                    accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                    onChange={(e) => onFileChange(e.target.files?.[0] ?? null)}
                  />
                  {fileError && <p className="error-text">{fileError}</p>}
                  <p className="mt-1.5 text-xs text-gray-400">
                    PDF, Word or image, up to {MAX_DOCUMENT_SIZE_MB}MB. Stored securely and
                    visible only to our administrators.
                  </p>
                </div>
                <div className="sm:col-span-2">
                  <label className="flex items-start gap-3">
                    <input
                      type="checkbox"
                      className="mt-1 h-4 w-4 rounded border-gray-300 text-primary-500 focus:ring-primary-400"
                      {...register('consent')}
                    />
                    <span className="text-sm text-gray-600">
                      I confirm that the information provided is accurate and I agree that
                      HINGANEXUS may contact me about this application. *
                    </span>
                  </label>
                  {errors.consent && <p className="error-text">{errors.consent.message}</p>}
                </div>
              </div>

              {serverError && (
                <p className="mt-5 rounded-lg bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
                  {serverError}
                </p>
              )}

              <button type="submit" disabled={isSubmitting} className="btn-primary mt-8 w-full sm:w-auto sm:px-10">
                {isSubmitting ? (
                  <><Loader2 className="h-4 w-4 animate-spin" /> Submitting Application...</>
                ) : (
                  <><Handshake className="h-4 w-4" /> Submit Application</>
                )}
              </button>

              <p className="mt-5 flex items-start gap-2 text-xs text-gray-400">
                <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                This is a partnership application, not a payment. No money is collected
                through this form.
              </p>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}
