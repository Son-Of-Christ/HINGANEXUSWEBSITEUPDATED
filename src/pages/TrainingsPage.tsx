import {
  GraduationCap,
  Sprout,
  Cpu,
  CheckCircle2,
  Clock,
  Users,
  ArrowRight,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useSeo, breadcrumbJsonLd } from '@/hooks/useSeo';
import { useContent, Spinner, ErrorState, EmptyState } from '@/hooks/useContent';
import { SectionHeading, Reveal, ContentImage } from '@/components/ui';
import type { TrainingProgram } from '@/lib/types';

const CATEGORY_ICONS: Record<string, typeof Sprout> = {
  'Agriculture Training': Sprout,
  'IoT Training in Agriculture': Cpu,
};

export function TrainingsPage() {
  useSeo({
    title: 'Trainings & Internships in Agriculture and IoT | HINGANEXUS Rwanda',
    description:
      'Hands-on agriculture training and IoT training in e-agriculture at HINGANEXUS in Musanze, Rwanda. Practical programs for farmers, students, institutions and interns in modern greenhouse and livestock farming.',
    path: '/trainings',
    jsonLd: [
      breadcrumbJsonLd([
        { name: 'Home', path: '/' },
        { name: 'Trainings & Internships', path: '/trainings' },
      ]),
      {
        '@context': 'https://schema.org',
        '@type': 'ItemList',
        name: 'Training Programs at HINGANEXUS',
        itemListElement: ['Agriculture Training', 'IoT Training in Agriculture'].map((t, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          item: { '@type': 'Course', name: t, provider: { '@type': 'Organization', name: 'HINGANEXUS' } },
        })),
      },
    ],
  });

  const { data: programs, loading, error } = useContent<TrainingProgram>('training_programs', {
    filters: { is_visible: true },
    order: { column: 'sort_order', ascending: true },
  });

  return (
    <div className="pt-18">
      <section className="bg-gradient-to-br from-dark-900 via-primary-800 to-primary-600 py-20">
        <div className="container-xl">
          <SectionHeading
            eyebrow="Trainings & Internships"
            title="Learn Practical Agriculture & Agri-Tech With Us"
            description="Hands-on training programs and internship placements at our farms in Musanze, Northern Province — Rwanda. Gain real skills in modern farming and agricultural technology."
            light
          />
        </div>
      </section>

      {/* Programs */}
      <section className="container-xl py-16 sm:py-20">
        {loading ? (
          <Spinner label="Loading training programs..." />
        ) : error ? (
          <div className="mx-auto max-w-md"><ErrorState message={error} /></div>
        ) : programs.length === 0 ? (
          <div className="mx-auto max-w-md">
            <EmptyState
              icon={<GraduationCap className="h-10 w-10" />}
              title="Training programs coming soon"
              description="Details about our training programs will be published here soon."
            />
          </div>
        ) : (
          <div className="grid gap-8 lg:grid-cols-2">
            {programs.map((program, i) => (
              <Reveal key={program.id} delay={(i % 2) * 100}>
                <TrainingCard program={program} />
              </Reveal>
            ))}
          </div>
        )}
      </section>

      {/* What you gain */}
      <section className="bg-surface py-16 sm:py-20">
        <div className="container-xl">
          <SectionHeading
            eyebrow="What You Gain"
            title="Practical Skills, Real Farms"
            description="Every program combines classroom sessions with hands-on practice at our greenhouses and livestock facilities."
          />
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[
              {
                icon: <Sprout className="h-5 w-5" />,
                title: 'Hands-on Practice',
                text: 'Train directly on working greenhouses and livestock farms, not just in theory.',
              },
              {
                icon: <Cpu className="h-5 w-5" />,
                title: 'Modern Technology',
                text: 'Work with IoT soil sensors, automated irrigation and data-driven farm management tools.',
              },
              {
                icon: <Users className="h-5 w-5" />,
                title: 'Internship Placements',
                text: 'Students and graduates can intern with our team and institutions we partner with.',
              },
              {
                icon: <CheckCircle2 className="h-5 w-5" />,
                title: 'Certificates',
                text: 'Receive a certificate of completion recognised by our partner institutions.',
              },
              {
                icon: <Clock className="h-5 w-5" />,
                title: 'Flexible Schedule',
                text: 'Short intensives and multi-week programs designed around your availability.',
              },
              {
                icon: <GraduationCap className="h-5 w-5" />,
                title: 'Expert Trainers',
                text: 'Learn from agronomists and agri-tech practitioners working daily in the field.',
              },
            ].map((item) => (
              <div key={item.title} className="card p-6">
                <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-50 text-primary-600">
                  {item.icon}
                </span>
                <h3 className="mt-4 font-display text-base font-bold text-dark-900">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-gray-600">{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="container-xl pb-16 sm:pb-20">
        <div className="rounded-3xl bg-gradient-to-br from-dark-900 via-primary-800 to-primary-600 px-8 py-14 text-center">
          <h2 className="font-display text-2xl font-bold text-white sm:text-3xl">
            Ready to Train or Intern With Us?
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-white/85">
            Reach out through our contact page or explore open internship positions on our careers
            page. Our team will guide you through enrollment.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <Link to="/careers" className="btn bg-white !py-2.5 text-primary-700 hover:bg-gray-100">
              View Open Positions <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/contact"
              className="btn border-2 border-white/60 !py-2.5 text-white hover:bg-white/10"
            >
              Contact Us
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

function TrainingCard({ program }: { program: TrainingProgram }) {
  const Icon = CATEGORY_ICONS[program.category] ?? GraduationCap;
  return (
    <article className="card flex h-full flex-col overflow-hidden">
      <div className="h-52 shrink-0 overflow-hidden">
        <ContentImage
          src={program.image_url}
          alt={program.title}
          className="h-full w-full"
          fallbackVariant="field"
        />
      </div>
      <div className="flex flex-1 flex-col p-7">
        <span className="badge w-fit bg-primary-50 text-primary-700">
          <Icon className="h-3 w-3" />
          {program.category}
        </span>
        <h2 className="mt-3 font-display text-xl font-bold text-dark-900">{program.title}</h2>
        <p className="mt-3 flex-1 whitespace-pre-wrap text-sm leading-relaxed text-gray-600">
          {program.description}
        </p>
        <Link
          to="/contact"
          className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-primary-600 hover:text-primary-700"
        >
          Request Training <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </article>
  );
}
