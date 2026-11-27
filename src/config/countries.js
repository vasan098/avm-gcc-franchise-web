export const USD_RATE = 80;

export const COUNTRIES = {
  AE: {
    code: 'AE',
    locationId: 6,
    locationCode: 'DUBL',
    locationLabel: 'Dubai, UAE',
    name: 'United Arab Emirates',
    short: 'Dubai · UAE',
    flag: '🇦🇪',
    currency: 'AED',
    symbol: 'AED ',
    locale: 'en-AE',
    usdRate: 3.6725,
    decimals: 2,
    roundTo: 1,
    dialCode: '+971',
    mobileDigits: [9],
    mobileHint: '5X XXX XXXX',
    address: 'Shop no 6, Ground Floor, Saraya Building, B Block, Dubai, UAE',
    subtitle: 'Saraya Building · Dubai · Abu Dhabi · Sharjah',
    cities: ['Dubai', 'Abu Dhabi', 'Sharjah', 'Ajman', 'Ras Al Khaimah', 'Fujairah', 'Umm Al Quwain', 'Al Ain', 'Khor Fakkan'],
  },
  SA_RIYL: {
    code: 'SA_RIYL',
    countryGroup: 'SA',
    locationId: 16,
    locationCode: 'RIYL',
    locationLabel: 'Riyadh, Saudi Arabia',
    name: 'Saudi Arabia (Riyadh)',
    short: 'Riyadh · KSA',
    flag: '🇸🇦',
    currency: 'SAR',
    symbol: 'SAR ',
    locale: 'en-SA',
    usdRate: 3.75,
    decimals: 2,
    roundTo: 1,
    dialCode: '+966',
    mobileDigits: [9],
    mobileHint: '5X XXX XXXX',
    address: 'Prince Fahad Ibn Ibrahim Al Saud St, Al Malaz, Riyadh',
    subtitle: 'Al Malaz, Riyadh · Jeddah · Makkah · Madinah',
    cities: ['Riyadh', 'Jeddah', 'Makkah', 'Madinah', 'Taif', 'Tabuk', 'Abha', 'Buraydah', 'Khamis Mushait', 'Hail', 'Najran', 'Jazan', 'Yanbu', 'Al Baha', 'Al Kharj'],
  },
  SA_KHOL: {
    code: 'SA_KHOL',
    countryGroup: 'SA',
    locationId: 15,
    locationCode: 'KHOL',
    locationLabel: 'Al Khobar, Saudi Arabia',
    name: 'Saudi Arabia (Al Khobar)',
    short: 'Al Khobar · KSA',
    flag: '🇸🇦',
    currency: 'SAR',
    symbol: 'SAR ',
    locale: 'en-SA',
    usdRate: 3.75,
    decimals: 2,
    roundTo: 1,
    dialCode: '+966',
    mobileDigits: [9],
    mobileHint: '5X XXX XXXX',
    address: '1st Floor, Building 6546, King Abdul Aziz Road 4588, Al Khobar',
    subtitle: 'King Abdul Aziz Rd, Al Khobar · Dammam · Dhahran',
    cities: ['Al Khobar', 'Dammam', 'Dhahran', 'Jubail', 'Al Ahsa', 'Qatif', 'Hofuf', 'Hafr Al Batin', 'Ras Tanura'],
  },
  BH: {
    code: 'BH',
    locationId: 1,
    locationCode: 'BAHL',
    locationLabel: 'Bahrain',
    name: 'Bahrain',
    short: 'Bahrain',
    flag: '🇧🇭',
    currency: 'BHD',
    symbol: 'BHD ',
    locale: 'en-BH',
    usdRate: 0.376,
    decimals: 3,
    roundTo: 0.05,
    dialCode: '+973',
    mobileDigits: [8],
    mobileHint: '3XXX XXXX',
    address: 'Flat 31, Building 737, Road 1510, Block 115, Hidd, Bahrain',
    subtitle: 'Hidd · Manama · Muharraq · Riffa',
    cities: ['Manama', 'Hidd', 'Muharraq', 'Riffa', 'Hamad Town', 'Isa Town', 'Sitra', "A'ali", 'Budaiya', 'Jidhafs', 'Saar'],
  },
  OM: {
    code: 'OM',
    locationId: 9,
    locationCode: 'MUSL',
    locationLabel: 'Muscat, Oman',
    name: 'Oman',
    short: 'Muscat · Oman',
    flag: '🇴🇲',
    currency: 'OMR',
    symbol: 'OMR ',
    locale: 'en-OM',
    usdRate: 0.3845,
    decimals: 3,
    roundTo: 0.05,
    dialCode: '+968',
    mobileDigits: [8],
    mobileHint: '9XXX XXXX',
    address: '3, Ground Floor, Al Noor Building, Way 403, Block 205, Muscat, Oman',
    subtitle: 'Al Noor Building · Muscat · Salalah · Sohar',
    cities: ['Muscat', 'Salalah', 'Sohar', 'Nizwa', 'Sur', 'Ibri', 'Barka', 'Seeb', 'Bawshar', 'Rustaq', 'Buraimi', 'Khasab', 'Duqm'],
  },
};

export const COUNTRY_ORDER = ['AE', 'SA_RIYL', 'SA_KHOL', 'BH', 'OM'];
export const DEFAULT_COUNTRY = 'AE';
export const STORAGE_COUNTRY = 'gcc_country';

export const ALIASES = {
  SA: 'SA_RIYL',
  KSA: 'SA_RIYL',
  RIYADH: 'SA_RIYL',
  RIYL: 'SA_RIYL',
  KHOBAR: 'SA_KHOL',
  KHOL: 'SA_KHOL',
  DUBL: 'AE',
  DUBAI: 'AE',
  UAE: 'AE',
  BAHL: 'BH',
  BAHRAIN: 'BH',
  MUSL: 'OM',
  MUSCAT: 'OM',
  OMAN: 'OM',
};

export const GCC_API_CONFIG = {
  BASE_URL: 'https://b2capi.avmlabs.com',
  LOGIN_PATH: '/api/v1/auth/guest/login',
  PRICE_LIST_PATH: '/api/v1/price-list',
  FRANCHISE_PRICE_LIST_PATH: '/api/v1/franchise/price-list',
  FILTERS_PATH: '/api/v1/price-list/filters',
  GUEST_USER: 'AVMB2CIND',
  GUEST_PASS: '@*&^RFD@34$R#$%@GV',
};

export const CONTACT = {
  EMAIL: 'gcc@avmlabs.com',
  PHONE: '+966 50 639 9959',
  WHATSAPP_NUMBER: '966506399959',
  GOOGLE_SCRIPT_URL: import.meta.env.VITE_GOOGLE_SCRIPT_URL || '',
};

export const STORAGE_KEYS = {
  PROFILE: 'gcc_profile',
  PRINT_PAYLOAD: 'gcc_print_payload_v1',
  PARTNER_BRANDING: 'gcc_partner_branding',
  COUNTRY: STORAGE_COUNTRY,
};

export const CONFLICT_GROUPS = [
  {
    id: 'blood-sugar',
    label: 'Blood Sugar',
    note: "Same glucose analyte under different collection conditions — choose the one that matches your patient's state.",
    codes: ['FBS', 'PPBS', 'RBS'],
  },
  {
    id: 'fasting-insulin',
    label: 'Fasting Insulin',
    note: "Fasting Insulin needs a fasting sample — it can't be drawn alongside a post-meal or random blood sugar.",
    codes: ['INSFA', 'PPBS', 'RBS'],
  },
];

export function findAllowedGccCity(cityName, countryCode) {
  const normalized = String(cityName || '').trim().toLowerCase();
  if (!normalized) return null;
  const country = COUNTRIES[countryCode] || COUNTRIES[DEFAULT_COUNTRY];
  const cities = (country && country.cities) || [];
  return cities.find((c) => c.toLowerCase() === normalized) || null;
}

export function resolveCountryKey(raw) {
  if (!raw) return null;
  const u = String(raw).trim().toUpperCase();
  if (COUNTRIES[u]) return u;
  if (ALIASES[u] && COUNTRIES[ALIASES[u]]) return ALIASES[u];
  const byId = COUNTRY_ORDER.find((k) => String(COUNTRIES[k].locationId) === u);
  if (byId) return byId;
  const byCur = COUNTRY_ORDER.find((k) => COUNTRIES[k].currency === u);
  if (byCur) return byCur;
  return null;
}

export function detectInitialCountry() {
  try {
    const params = new URLSearchParams(window.location.search);
    const q = params.get('location') || params.get('locationId') || params.get('country') || params.get('currency') || '';
    const hit = resolveCountryKey(q);
    if (hit) {
      try { localStorage.setItem(STORAGE_COUNTRY, hit); } catch {}
      return hit;
    }
  } catch {}
  try {
    const host = (window.location.hostname || '').toLowerCase();
    if (/^(uae|ae|dubai|dubl)\./.test(host)) return 'AE';
    if (/^(khobar|khol)\./.test(host)) return 'SA_KHOL';
    if (/^(ksa|sa|saudi|riyadh|riyl)\./.test(host)) return 'SA_RIYL';
    if (/^(bh|bahrain|bahl)\./.test(host)) return 'BH';
    if (/^(om|oman|muscat|musl)\./.test(host)) return 'OM';
  } catch {}
  try {
    const saved = resolveCountryKey(localStorage.getItem(STORAGE_COUNTRY));
    if (saved) return saved;
  } catch {}
  return DEFAULT_COUNTRY;
}

export function getPriceBands(country) {
  const cur = country.currency;
  const isThreeDec = country.decimals >= 3;
  if (isThreeDec) {
    return [
      { id: 'low', label: `Under ${cur} 5`, max: 4.999 },
      { id: 'mid', label: `${cur} 5 – ${cur} 15`, min: 5, max: 15 },
      { id: 'high', label: `${cur} 15 – ${cur} 35`, min: 15.001, max: 35 },
      { id: 'top', label: `Above ${cur} 35`, min: 35.001 },
    ];
  }
  return [
    { id: 'low', label: `Under ${cur} 50`, max: 49.99 },
    { id: 'mid', label: `${cur} 50 – ${cur} 150`, min: 50, max: 150 },
    { id: 'high', label: `${cur} 150 – ${cur} 350`, min: 150.01, max: 350 },
    { id: 'top', label: `Above ${cur} 350`, min: 350.01 },
  ];
}
