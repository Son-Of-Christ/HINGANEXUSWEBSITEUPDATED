import type { BazaLang } from '@/baza/i18n';

export type Availability = 'available' | 'busy' | 'offline';

export interface BazaAccount {
  id: string;
  account_type: 'farmer' | 'agronomist';
  email: string;
  full_name: string;
  phone: string | null;
  location: string | null;
  avatar_url: string | null;
  preferred_language: BazaLang;
  is_active: boolean;
  last_seen_at: string | null;
  created_at: string;
}

export interface AgronomistProfile {
  id: string;
  full_name: string;
  avatar_url: string | null;
  title: string | null;
  qualifications: string | null;
  experience_years: number;
  specialization: string;
  location: string | null;
  bio: string | null;
  languages: string[];
  availability: Availability;
  is_verified: boolean;
  is_active: boolean;
  rating_avg: number;
  rating_count: number;
  rank_score: number;
  created_at: string;
}

export interface BazaConversation {
  id: string;
  farmer_id: string;
  agronomist_id: string;
  last_message_at: string;
  last_message_preview: string | null;
  last_sender_id: string | null;
  farmer_unread: number;
  agronomist_unread: number;
  agronomist_replied: boolean;
  created_at: string;
}

export type MessageKind = 'text' | 'image' | 'voice';

export interface BazaMessage {
  id: string;
  conversation_id: string;
  sender_id: string;
  kind: MessageKind;
  body: string | null;
  media_path: string | null;
  media_duration: number | null;
  read_at: string | null;
  created_at: string;
}

export interface BazaReview {
  id: string;
  agronomist_id: string;
  farmer_id: string;
  rating: number;
  comment: string | null;
  reviewer_name: string | null;
  created_at: string;
}

export interface BazaSettings {
  id: number;
  logo_url: string | null;
  widget_enabled: boolean;
  email_notifications: boolean;
  about_text: string | null;
  retention_months: number;
  brand_name: string | null;
}

/** A conversation joined with the other participant's display info. */
export interface ConversationItem {
  conversation: BazaConversation;
  name: string;
  avatar: string | null;
  subtitle: string | null;
  unread: number;
}

export const SPECIALIZATIONS = [
  'General Agronomy',
  'Crop Protection & Plant Pathology',
  'Soil Science & Fertility',
  'Horticulture & Fruit Trees',
  'Irish Potato & Root Crops',
  'Greenhouse Farming',
  'Livestock & Veterinary',
  'Poultry Farming',
  'Dairy Farming',
  'Agroforestry',
  'Irrigation & Water Management',
  'Climate-Smart Agriculture',
  'Agribusiness & Marketing',
  'Smart Farming / IoT',
];
