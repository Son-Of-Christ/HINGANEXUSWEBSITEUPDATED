import { Link } from 'react-router-dom';
import { Sprout } from 'lucide-react';
import { useSeo } from '@/hooks/useSeo';

export function PrivacyPage() {
  useSeo({
    title: 'Privacy Policy | HINGANEXUS Agriculture Rwanda',
    description:
      'How HINGANEXUS collects, uses and protects information submitted through partnership applications and contact forms on hinganexus.com.',
    path: '/privacy',
  });
  return (
    <div className="pt-18">
      <section className="bg-gradient-to-br from-dark-900 via-primary-800 to-primary-600 py-16">
        <div className="container-xl">
          <span className="eyebrow bg-white/10 text-primary-200">Legal</span>
          <h1 className="mt-4 font-display text-4xl font-bold text-white">Privacy Policy</h1>
        </div>
      </section>
      <section className="container-xl py-14">
        <div className="mx-auto max-w-3xl space-y-6 text-sm leading-relaxed text-gray-700">
          <p>
            HINGANEXUS ("we", "our") respects your privacy. This policy explains what
            information we collect through this website and how we use it.
          </p>
          <div>
            <h2 className="font-display text-lg font-bold text-dark-900">Information We Collect</h2>
            <p className="mt-2">
              When you submit a partnership application or contact message, we collect the
              details you provide: your name, organization, contact information, and the
              content of your message, including any supporting documents you choose to upload.
            </p>
          </div>
          <div>
            <h2 className="font-display text-lg font-bold text-dark-900">How We Use Information</h2>
            <p className="mt-2">
              We use your information solely to evaluate and respond to your application or
              inquiry. Application documents are stored securely and are visible only to
              authorized administrators. We never sell your data.
            </p>
          </div>
          <div>
            <h2 className="font-display text-lg font-bold text-dark-900">Data Retention</h2>
            <p className="mt-2">
              We retain application records for as long as needed to process and follow up on
              partnership requests. You may contact us to request correction or deletion of
              your personal data.
            </p>
          </div>
          <div>
            <h2 className="font-display text-lg font-bold text-dark-900">Contact</h2>
            <p className="mt-2">
              For privacy questions, reach us through the contact page.
            </p>
          </div>
          <Link to="/contact" className="btn-outline mt-4 inline-flex">Contact Us</Link>
        </div>
      </section>
      <div className="pb-16 text-center">
        <span className="inline-flex items-center gap-2 text-xs text-gray-400">
          <Sprout className="h-4 w-4 text-primary-400" />
          {new Date().getFullYear()} HINGANEXUS. All rights reserved.
        </span>
      </div>
    </div>
  );
}
