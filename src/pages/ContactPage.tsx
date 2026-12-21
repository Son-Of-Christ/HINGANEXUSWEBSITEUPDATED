// import { useEffect, useState } from 'react';
// import { useForm } from 'react-hook-form';
// import { zodResolver } from '@hookform/resolvers/zod';
// import { z } from 'zod';
// import { Mail, Phone, MapPin, Send, CheckCircle2, Loader2, Clock } from 'lucide-react';
// import { supabase } from '@/lib/supabase';
// import { useSeo, breadcrumbJsonLd } from '@/hooks/useSeo';
// import { getErrorMessage } from '@/lib/utils';
// import { SectionHeading, Reveal } from '@/components/ui';
// import type { CompanySettings } from '@/lib/types';

// const contactSchema = z.object({
//   name: z.string().min(2, 'Please enter your full name'),
//   email: z.string().email('Please enter a valid email address'),
//   phone: z.string().optional(),
//   subject: z.string().min(3, 'Please enter a subject'),
//   message: z.string().min(10, 'Please write a message of at least 10 characters'),
// });

// type ContactForm = z.infer<typeof contactSchema>;

// export function ContactPage({ settings }: { settings: CompanySettings | null }) {
//   useSeo({
//     title: 'Contact HINGANEXUS | Modern Agriculture & Farming Partners in Rwanda',
//     description:
//       'Contact HINGANEXUS in Musanze, Northern Province, Rwanda. Suppliers of seeds, fruits and modern agricultural products. Call +250786802046 or email hinganexus@gmail.com for partnerships, grants and supplies.',
//     path: '/contact',
//     jsonLd: [
//       breadcrumbJsonLd([
//         { name: 'Home', path: '/' },
//         { name: 'Contact Us', path: '/contact' },
//       ]),
//       {
//         '@context': 'https://schema.org',
//         '@type': 'ContactPage',
//         name: 'Contact HINGANEXUS',
//         url: 'https://hinganexus.com/contact',
//       },
//     ],
//   });
//   const [sent, setSent] = useState(false);
//   const [serverError, setServerError] = useState<string | null>(null);
//   const {
//     register,
//     handleSubmit,
//     reset,
//     formState: { errors, isSubmitting },
//   } = useForm<ContactForm>({ resolver: zodResolver(contactSchema) });

//   const onSubmit = async (values: ContactForm) => {
//     setServerError(null);
//     const { error } = await supabase.from('contact_messages').insert(values);
//     if (error) {
//       setServerError(getErrorMessage(error));
//       return;
//     }
//     // Queue an email notification; the scheduled dispatcher relays it to Gmail.
//     supabase
//       .from('email_queue')
//       .insert({
//         email_type: 'contact',
//         subject: `New contact message: ${values.subject}`,
//         payload: { ...values, subject_line: values.subject },
//       })
//       .then(() => undefined, () => undefined);
//     setSent(true);
//     reset();
//   };

//   const phones = [
//     '+250786802046',
//     '+250789001717',
//     '+250785458821',
//   ];
//   const contactRows = [
//     settings?.email
//       ? { icon: Mail, label: 'Email', value: settings.email, href: `mailto:${settings.email}` }
//       : null,
//     ...phones.map((p) => ({
//       icon: Phone,
//       label: 'Phone',
//       value: p,
//       href: `tel:${p.replace(/\s+/g, '')}`,
//     })),
//     settings?.address
//       ? { icon: MapPin, label: 'Address', value: settings.address, href: null }
//       : null,
//   ].filter(Boolean) as Array<{ icon: typeof Mail; label: string; value: string; href: string | null }>;

//   return (
//     <div className="pt-18">
//       <section className="bg-gradient-to-br from-dark-900 via-primary-800 to-primary-600 py-20">
//         <div className="container-xl">
//           <SectionHeading
//             eyebrow="Contact Us"
//             title="Let's Grow Something Together"
//             description="Have a question, an idea, or a partnership inquiry? We would love to hear from you."
//             light
//           />
//         </div>
//       </section>

//       <section className="container-xl -mt-12 pb-20">
//         <div className="grid gap-8 lg:grid-cols-5">
//           <Reveal className="lg:col-span-2">
//             <div className="card h-full p-8">
//               <h3 className="font-display text-xl font-bold text-dark-900">Get in Touch</h3>
//               <p className="mt-2 text-sm leading-relaxed text-gray-600">
//                 Reach us directly, or send a message using the form and our team will respond.
//               </p>
//               <div className="mt-8 space-y-6">
//                 {contactRows.length > 0 ? (
//                   contactRows.map((row) => (
//                     <div key={row.label} className="flex items-start gap-4">
//                       <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary-50 text-primary-600">
//                         <row.icon className="h-5 w-5" />
//                       </span>
//                       <div>
//                         <p className="text-sm font-semibold text-dark-900">{row.label}</p>
//                         {row.href ? (
//                           <a href={row.href} className="block text-sm text-gray-600 hover:text-primary-600">
//                             {row.value}
//                           </a>
//                         ) : (
//                           <p className="text-sm text-gray-600">{row.value}</p>
//                         )}
//                       </div>
//                     </div>
//                   ))
//                 ) : (
//                   <div className="flex items-start gap-4">
//                     <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary-50 text-primary-600">
//                       <Clock className="h-5 w-5" />
//                     </span>
//                     <div>
//                       <p className="text-sm font-semibold text-dark-900">Contact details coming soon</p>
//                       <p className="text-sm text-gray-600">
//                         Official contact information will be published here shortly.
//                       </p>
//                     </div>
//                   </div>
//                 )}
//               </div>
//             </div>
//           </Reveal>

//           <Reveal delay={120} className="lg:col-span-3">
//             <div className="card p-8">
//               {sent ? (
//                 <div className="flex h-full flex-col items-center justify-center gap-4 py-12 text-center">
//                   <span className="flex h-16 w-16 items-center justify-center rounded-full bg-primary-50 text-primary-500">
//                     <CheckCircle2 className="h-8 w-8" />
//                   </span>
//                   <h3 className="font-display text-2xl font-bold text-dark-900">Message Sent</h3>
//                   <p className="max-w-md text-sm text-gray-600">
//                     Thank you for reaching out. Our team will review your message and get back to you soon.
//                   </p>
//                   <button
//                     onClick={() => setSent(false)}
//                     className="btn-outline mt-2"
//                   >
//                     Send another message
//                   </button>
//                 </div>
//               ) : (
//                 <form onSubmit={handleSubmit(onSubmit)} noValidate>
//                   <h3 className="font-display text-xl font-bold text-dark-900">Send a Message</h3>
//                   <div className="mt-6 grid gap-5 sm:grid-cols-2">
//                     <div>
//                       <label htmlFor="name" className="label">Full Name *</label>
//                       <input id="name" className="input" placeholder="Your full name" {...register('name')} />
//                       {errors.name && <p className="error-text">{errors.name.message}</p>}
//                     </div>
//                     <div>
//                       <label htmlFor="email" className="label">Email Address *</label>
//                       <input id="email" type="email" className="input" placeholder="you@example.com" {...register('email')} />
//                       {errors.email && <p className="error-text">{errors.email.message}</p>}
//                     </div>
//                     <div>
//                       <label htmlFor="phone" className="label">Phone Number</label>
//                       <input id="phone" className="input" placeholder="+1 555 000 0000" {...register('phone')} />
//                     </div>
//                     <div>
//                       <label htmlFor="subject" className="label">Subject *</label>
//                       <input id="subject" className="input" placeholder="How can we help?" {...register('subject')} />
//                       {errors.subject && <p className="error-text">{errors.subject.message}</p>}
//                     </div>
//                     <div className="sm:col-span-2">
//                       <label htmlFor="message" className="label">Message *</label>
//                       <textarea
//                         id="message"
//                         rows={5}
//                         className="input resize-y"
//                         placeholder="Tell us more about your inquiry..."
//                         {...register('message')}
//                       />
//                       {errors.message && <p className="error-text">{errors.message.message}</p>}
//                     </div>
//                   </div>
//                   {serverError && (
//                     <p className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
//                       {serverError}
//                     </p>
//                   )}
//                   <button type="submit" disabled={isSubmitting} className="btn-primary mt-6 w-full sm:w-auto">
//                     {isSubmitting ? (
//                       <><Loader2 className="h-4 w-4 animate-spin" /> Sending...</>
//                     ) : (
//                       <>Send Message <Send className="h-4 w-4" /></>
//                     )}
//                   </button>
//                 </form>
//               )}
//             </div>
//           </Reveal>
//         </div>
//       </section>
//     </div>
//   );
// }

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Mail,
  Phone,
  MapPin,
  Send,
  CheckCircle2,
  Loader2,
  Clock,
} from 'lucide-react';

import { supabase } from '@/lib/supabase';
import { useSeo, breadcrumbJsonLd } from '@/hooks/useSeo';
import { getErrorMessage } from '@/lib/utils';
import { SectionHeading, Reveal } from '@/components/ui';
import type { CompanySettings } from '@/lib/types';

const contactSchema = z.object({
  name: z.string().min(2, 'Please enter your full name'),
  email: z.string().email('Please enter a valid email address'),
  phone: z.string().optional(),
  subject: z.string().min(3, 'Please enter a subject'),
  message: z.string().min(10, 'Please write a message of at least 10 characters'),
});

type ContactForm = z.infer<typeof contactSchema>;

export function ContactPage({
  settings,
}: {
  settings: CompanySettings | null;
}) {
  useSeo({
    title: 'Contact HINGANEXUS | Modern Agriculture & Farming Partners in Rwanda',
    description:
      'Contact HINGANEXUS in Musanze, Northern Province, Rwanda. Suppliers of seeds, fruits and modern agricultural products. Call +250786802046 or email hinganexus@gmail.com for partnerships, grants and supplies.',
    path: '/contact',
    jsonLd: [
      breadcrumbJsonLd([
        { name: 'Home', path: '/' },
        { name: 'Contact Us', path: '/contact' },
      ]),
      {
        '@context': 'https://schema.org',
        '@type': 'ContactPage',
        name: 'Contact HINGANEXUS',
        url: 'https://hinganexus.com/contact',
      },
    ],
  });

  const [sent, setSent] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactForm>({
    resolver: zodResolver(contactSchema),
  });

  const onSubmit = async (values: ContactForm) => {
    setServerError(null);

    const { error } = await supabase
      .from('contact_messages')
      .insert(values);

    if (error) {
      setServerError(getErrorMessage(error));
      return;
    }

    // Queue an email notification.
    supabase
      .from('email_queue')
      .insert({
        email_type: 'contact',
        subject: `New contact message: ${values.subject}`,
        payload: {
          ...values,
          subject_line: values.subject,
        },
      })
      .then(() => undefined, () => undefined);

    setSent(true);
    reset();
  };

  // Official phone numbers
  const phones = [
    '+250786802046',
    '+250789001717',
    '+250785458821',
  ];

  // Prepare contact information
  const rawContactRows = [
    ...(settings?.email
      ? [
          {
            icon: Mail,
            label: 'Email',
            value: settings.email.trim(),
            href: `mailto:${settings.email.trim()}`,
          },
        ]
      : []),

    ...phones.map((phone) => ({
      icon: Phone,
      label: 'Phone',
      value: phone.trim(),
      href: `tel:${phone.replace(/\s+/g, '')}`,
    })),

    ...(settings?.address
      ? [
          {
            icon: MapPin,
            label: 'Address',
            value: settings.address.trim(),
            href: null,
          },
        ]
      : []),
  ];

  // Remove duplicate contact details automatically
  const seenContacts = new Set<string>();

  const contactRows = rawContactRows.filter((row) => {
    const normalizedValue = row.value
      .replace(/\s+/g, '')
      .toLowerCase();

    const uniqueKey = `${row.label.toLowerCase()}:${normalizedValue}`;

    if (seenContacts.has(uniqueKey)) {
      return false;
    }

    seenContacts.add(uniqueKey);
    return true;
  });

  return (
    <div className="pt-18">

      {/* Hero Section */}
      <section className="bg-gradient-to-br from-dark-900 via-primary-800 to-primary-600 py-20">
        <div className="container-xl">
          <SectionHeading
            eyebrow="Contact Us"
            title="Let's Grow Something Together"
            description="Have a question, an idea, or a partnership inquiry? We would love to hear from you."
            light
          />
        </div>
      </section>

      {/* Contact Section */}
      <section className="container-xl -mt-12 pb-20">
        <div className="grid gap-8 lg:grid-cols-5">

          {/* Contact Information */}
          <Reveal className="lg:col-span-2">
            <div className="card h-full p-8">

              <h3 className="font-display text-xl font-bold text-dark-900">
                Get in Touch
              </h3>

              <p className="mt-2 text-sm leading-relaxed text-gray-600">
                Reach us directly, or send a message using the form and our team will respond.
              </p>

              <div className="mt-8 space-y-6">

                {contactRows.length > 0 ? (
                  contactRows.map((row) => (
                    <div
                      key={`${row.label}-${row.value}`}
                      className="flex items-start gap-4"
                    >
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary-50 text-primary-600">
                        <row.icon className="h-5 w-5" />
                      </span>

                      <div>
                        <p className="text-sm font-semibold text-dark-900">
                          {row.label}
                        </p>

                        {row.href ? (
                          <a
                            href={row.href}
                            className="block text-sm text-gray-600 hover:text-primary-600"
                          >
                            {row.value}
                          </a>
                        ) : (
                          <p className="text-sm text-gray-600">
                            {row.value}
                          </p>
                        )}
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="flex items-start gap-4">

                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary-50 text-primary-600">
                      <Clock className="h-5 w-5" />
                    </span>

                    <div>
                      <p className="text-sm font-semibold text-dark-900">
                        Contact details coming soon
                      </p>

                      <p className="text-sm text-gray-600">
                        Official contact information will be published here shortly.
                      </p>
                    </div>

                  </div>
                )}

              </div>
            </div>
          </Reveal>

          {/* Contact Form */}
          <Reveal delay={120} className="lg:col-span-3">
            <div className="card p-8">

              {sent ? (

                <div className="flex h-full flex-col items-center justify-center gap-4 py-12 text-center">

                  <span className="flex h-16 w-16 items-center justify-center rounded-full bg-primary-50 text-primary-500">
                    <CheckCircle2 className="h-8 w-8" />
                  </span>

                  <h3 className="font-display text-2xl font-bold text-dark-900">
                    Message Sent
                  </h3>

                  <p className="max-w-md text-sm text-gray-600">
                    Thank you for reaching out. Our team will review your message and get back to you soon.
                  </p>

                  <button
                    onClick={() => setSent(false)}
                    className="btn-outline mt-2"
                  >
                    Send another message
                  </button>

                </div>

              ) : (

                <form onSubmit={handleSubmit(onSubmit)} noValidate>

                  <h3 className="font-display text-xl font-bold text-dark-900">
                    Send a Message
                  </h3>

                  <div className="mt-6 grid gap-5 sm:grid-cols-2">

                    {/* Full Name */}
                    <div>
                      <label htmlFor="name" className="label">
                        Full Name *
                      </label>

                      <input
                        id="name"
                        className="input"
                        placeholder="Your full name"
                        {...register('name')}
                      />

                      {errors.name && (
                        <p className="error-text">
                          {errors.name.message}
                        </p>
                      )}
                    </div>

                    {/* Email */}
                    <div>
                      <label htmlFor="email" className="label">
                        Email Address *
                      </label>

                      <input
                        id="email"
                        type="email"
                        className="input"
                        placeholder="you@example.com"
                        {...register('email')}
                      />

                      {errors.email && (
                        <p className="error-text">
                          {errors.email.message}
                        </p>
                      )}
                    </div>

                    {/* Phone */}
                    <div>
                      <label htmlFor="phone" className="label">
                        Phone Number
                      </label>

                      <input
                        id="phone"
                        className="input"
                        placeholder="+250 7XX XXX XXX"
                        {...register('phone')}
                      />
                    </div>

                    {/* Subject */}
                    <div>
                      <label htmlFor="subject" className="label">
                        Subject *
                      </label>

                      <input
                        id="subject"
                        className="input"
                        placeholder="How can we help?"
                        {...register('subject')}
                      />

                      {errors.subject && (
                        <p className="error-text">
                          {errors.subject.message}
                        </p>
                      )}
                    </div>

                    {/* Message */}
                    <div className="sm:col-span-2">
                      <label htmlFor="message" className="label">
                        Message *
                      </label>

                      <textarea
                        id="message"
                        rows={5}
                        className="input resize-y"
                        placeholder="Tell us more about your inquiry..."
                        {...register('message')}
                      />

                      {errors.message && (
                        <p className="error-text">
                          {errors.message.message}
                        </p>
                      )}
                    </div>

                  </div>

                  {/* Server Error */}
                  {serverError && (
                    <p className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
                      {serverError}
                    </p>
                  )}

                  {/* Submit Button */}
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="btn-primary mt-6 w-full sm:w-auto"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Sending...
                      </>
                    ) : (
                      <>
                        Send Message
                        <Send className="h-4 w-4" />
                      </>
                    )}
                  </button>

                </form>

              )}

            </div>
          </Reveal>

        </div>
      </section>
    </div>
  );
}
