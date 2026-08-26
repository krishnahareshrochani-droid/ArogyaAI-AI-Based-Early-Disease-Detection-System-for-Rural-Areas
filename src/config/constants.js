/**
 * Global constants for ArogyaAI.
 */

export const DISEASES = {
  TB: 'tb',
  DIABETES: 'diabetes',
  ANAEMIA: 'anaemia',
};

export const RISK_LEVELS = {
  LOW: 'low',
  MEDIUM: 'medium',
  HIGH: 'high',
};

export const RISK_THRESHOLDS = {
  // Risk percentage cut-offs for classification.
  lowMax: 33,
  mediumMax: 66,
};

export const EMERGENCY = {
  AMBULANCE: '108',
  HEALTH_HELPLINE: '104',
};

// Supported Indian regional languages (i18n locale keys).
export const LANGUAGES = [
  { code: 'en', name: 'English', native: 'English', flag: '🇬🇧', rtl: false },
  { code: 'hi', name: 'Hindi', native: 'हिन्दी', flag: '🇮🇳', rtl: false },
  { code: 'bn', name: 'Bengali', native: 'বাংলা', flag: '🇮🇳', rtl: false },
  { code: 'te', name: 'Telugu', native: 'తెలుగు', flag: '🇮🇳', rtl: false },
  { code: 'mr', name: 'Marathi', native: 'मराठी', flag: '🇮🇳', rtl: false },
  { code: 'ta', name: 'Tamil', native: 'தமிழ்', flag: '🇮🇳', rtl: false },
  { code: 'gu', name: 'Gujarati', native: 'ગુજરાતી', flag: '🇮🇳', rtl: false },
  { code: 'kn', name: 'Kannada', native: 'ಕನ್ನಡ', flag: '🇮🇳', rtl: false },
  { code: 'ml', name: 'Malayalam', native: 'മലയാളം', flag: '🇮🇳', rtl: false },
  { code: 'or', name: 'Odia', native: 'ଓଡ଼ିଆ', flag: '🇮🇳', rtl: false },
  { code: 'pa', name: 'Punjabi', native: 'ਪੰਜਾਬੀ', flag: '🇮🇳', rtl: false },
];

export const HEALTH_CENTRE_TYPES = {
  PHC: 'phc', // Primary Health Centre
  CHC: 'chc', // Community Health Centre
  DISTRICT_HOSPITAL: 'district_hospital',
  ASHA: 'asha', // ASHA worker
};

export const CACHE_RADIUS_KM = 100;

export const SYNC = {
  RETRY_ATTEMPTS: 3,
  RETRY_DELAY_MS: 5000,
  BATCH_SIZE: 50,
};

// Government schemes surfaced on the results / PDF report.
export const GOVT_SCHEMES = {
  tb: {
    name: 'Nikshay Poshan Yojana',
    description:
      'Financial incentive of ₹500/month to TB patients for nutritional support during treatment.',
    url: 'https://nikshay.in',
  },
  diabetes: {
    name: 'Ayushman Bharat - Pradhan Mantri Jan Arogya Yojana (PMJAY)',
    description:
      'Health cover up to ₹5 lakh per family per year for secondary and tertiary care hospitalization.',
    url: 'https://pmjay.gov.in',
  },
  anaemia: {
    name: 'Anaemic Mukt Bharat (Anaemia Free India)',
    description:
      'Weekly Iron and Folic Acid Supplementation (WIFS) and screening under the Ministry of Health & Family Welfare.',
    url: 'https://nhm.gov.in',
  },
  general: {
    name: 'Ayushman Bharat Health & Wellness Centres',
    description:
      'Free primary healthcare services including screening for NCDs at your nearest Health & Wellness Centre.',
    url: 'https://abdm.gov.in',
  },
};

export const ML_INFERENCE_TIMEOUT_MS = 2000;
