export const NAV_LINKS = [
  { label: 'Home', path: '/' },
  { label: 'Services', path: '/services' },
  { label: 'Greenhouse Farming', path: '/services#modern-greenhouse-farming' },
  { label: 'Livestock Farming', path: '/services#modern-livestock-farming' },
  { label: 'Agricultural Innovation', path: '/services#agricultural-innovation' },
  { label: 'About Us', path: '/about' },
  { label: 'Testimonials', path: '/testimonials' },
  { label: 'News', path: '/news' },
  { label: 'Contact Us', path: '/contact' },
];

export const PARTNERSHIP_TYPES = [
  'Individual',
  'Investor',
  'Institution',
  'Government / Public Agency',
  'NGO / Non-profit',
  'Company / Corporation',
  'Farmer / Producer Cooperative',
  'Other',
];

export const CONTRIBUTION_TYPES = [
  'Financial donation',
  'Investment proposal',
  'Grant funding',
  'Equipment donation',
  'Technical support',
  'Institutional partnership',
  'Other',
];

export const CURRENCIES = ['USD', 'EUR', 'GBP', 'AED', 'ETB', 'KES', 'TZS', 'UGX'];

export const APPLICATION_STATUSES = [
  'New',
  'Under Review',
  'Approved',
  'Rejected',
  'Completed',
] as const;

export const NEWS_CATEGORIES = [
  'Company News',
  'Agricultural News',
  'Greenhouse Farming',
  'Livestock Farming',
  'Innovation Projects',
  'Company Activities',
  'Partnership Announcements',
];

export const EMPLOYMENT_TYPES = [
  'Full-time',
  'Part-time',
  'Contract',
  'Internship',
  'Seasonal',
] as const;

export const TRAINING_CATEGORIES = [
  'Agriculture Training',
  'IoT Training in Agriculture',
] as const;

export const MAX_DOCUMENT_SIZE_MB = 10;
export const MAX_IMAGE_SIZE_MB = 5;
