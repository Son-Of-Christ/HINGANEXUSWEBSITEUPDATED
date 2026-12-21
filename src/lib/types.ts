export interface Profile {
  id: string;
  email: string;
  full_name: string | null;
  role: 'admin' | 'editor' | 'viewer';
  permissions: Record<string, boolean> | null;
  last_login_at: string | null;
  avatar_url: string | null;
  company: string | null;
  created_at: string;
  updated_at: string;
}

export const PERMISSION_LABELS: Record<string, { label: string; description: string }> = {
  view_partnerships: {
    label: 'View partnership applications',
    description: 'See partnership applications and their documents',
  },
  reply_email: { label: 'Reply by email', description: 'Send email replies to received messages' },
  view_messages: { label: 'View messages', description: 'Read contact messages from the website' },
  add_content: {
    label: 'Add content',
    description: 'Create testimonials, news, jobs, trainings, team members and services',
  },
  edit_content: {
    label: 'Update content',
    description: 'Edit existing content and publish or hide it',
  },
  delete_content: { label: 'Delete content', description: 'Permanently remove content' },
};

export interface Service {
  id: string;
  slug: string;
  title: string;
  summary: string;
  description: string;
  icon: string;
  image_url: string | null;
  features: string[];
  sort_order: number;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

export interface HeroSlide {
  id: string;
  headline: string;
  description: string | null;
  image_url: string | null;
  cta_primary_label: string | null;
  cta_primary_url: string | null;
  cta_secondary_label: string | null;
  cta_secondary_url: string | null;
  sort_order: number;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

export interface NewsArticle {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  category: string;
  image_url: string | null;
  is_published: boolean;
  published_at: string;
  created_at: string;
  updated_at: string;
}

export interface Testimonial {
  id: string;
  name: string;
  organization: string | null;
  position: string | null;
  message: string;
  image_url: string | null;
  video_url: string | null;
  video_description: string | null;
  is_published: boolean;
  is_featured: boolean;
  published_at: string;
  created_at: string;
  updated_at: string;
}

export interface TeamMember {
  id: string;
  name: string;
  position: string;
  bio: string | null;
  email: string | null;
  phone: string | null;
  tier: number;
  image_url: string | null;
  sort_order: number;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

export type PartnershipStatus =
  | 'New'
  | 'Under Review'
  | 'Approved'
  | 'Rejected'
  | 'Completed';

export interface PartnershipApplication {
  id: string;
  reference_number: string;
  full_name: string;
  organization: string | null;
  email: string;
  phone: string;
  country: string;
  partnership_type: string;
  contribution_type: string;
  financial_contribution: number | null;
  currency: string;
  message: string;
  document_path: string | null;
  document_name: string | null;
  status: PartnershipStatus;
  admin_notes: string | null;
  consent: boolean;
  created_at: string;
  updated_at: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  subject: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

export interface CoreValue {
  title: string;
  description: string;
}

export interface CompanySettings {
  id: number;
  company_name: string;
  tagline: string | null;
  description: string | null;
  logo_url: string | null;
  vision: string | null;
  mission: string | null;
  core_values: CoreValue[];
  approach: string | null;
  address: string | null;
  phone: string | null;
  email: string | null;
  website_url: string | null;
  social_links: {
    linkedin?: string;
    facebook?: string;
    twitter?: string;
    instagram?: string;
    youtube?: string;
  };
  background: string | null;
  commitment: string | null;
  sustainability_goals: string | null;
  show_careers: boolean;
  show_trainings: boolean;
  visits_count: number;
  visits_reset_at: string | null;
  updated_at: string;
}

export interface JobPosting {
  id: string;
  title: string;
  description: string;
  location: string;
  employment_type: string;
  max_applications: number;
  applications_count: number;
  status: 'Open' | 'Closed';
  is_visible: boolean;
  created_at: string;
  updated_at: string;
}

export interface JobApplication {
  id: string;
  job_id: string;
  full_name: string;
  email: string;
  phone: string | null;
  cv_path: string;
  cv_name: string | null;
  message: string | null;
  created_at: string;
}

export interface TrainingProgram {
  id: string;
  title: string;
  category: string;
  description: string;
  image_url: string | null;
  is_visible: boolean;
  sort_order: number;
  created_at: string;
}

export interface WebsiteStatistic {
  id: string;
  label: string;
  value: number;
  suffix: string;
  icon: string;
  sort_order: number;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

export interface EmailQueueItem {
  id: string;
  email_type: string;
  subject: string;
  payload: Record<string, unknown>;
  status: 'pending' | 'sent' | 'failed';
  attempts: number;
  last_error: string | null;
  created_at: string;
  sent_at: string | null;
}

export interface ActivityLog {
  id: string;
  user_id: string | null;
  user_email: string | null;
  action: string;
  entity: string;
  entity_id: string | null;
  details: Record<string, unknown>;
  created_at: string;
}
