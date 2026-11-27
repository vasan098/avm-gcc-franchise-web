window.AVM = window.AVM || {};

/* ==========================================================================
   AVMLabs GCC — Multi-Location Live API Configuration
   --------------------------------------------------------------------------
   Live GCC Locations on https://b2capi.avmlabs.com:
     - DUBL (Id:  6) -> Dubai, UAE           (AED, 2 decimals)
     - RIYL (Id: 16) -> Riyadh, Saudi Arabia (SAR, 2 decimals)
     - KHOL (Id: 15) -> Al Khobar, KSA       (SAR, 2 decimals)
     - BAHL (Id:  1) -> Bahrain              (BHD, 3 decimals)
     - MUSL (Id:  9) -> Muscat, Oman         (OMR, 3 decimals)

   INR -> USD -> local conversion is still kept for SARC/PCCLM/MFC reference
   figures and as automatic fallback if the live API is unreachable.
   ========================================================================== */
(function () {
  const USD_RATE = 80;

  const COUNTRIES = {
    AE: {
      code: "AE",
      locationId: 6,
      locationCode: "DUBL",
      locationLabel: "Dubai, UAE",
      name: "United Arab Emirates",
      short: "Dubai · UAE",
      flag: "🇦🇪",
      currency: "AED",
      symbol: "AED ",
      locale: "en-AE",
      usdRate: 3.6725,
      decimals: 2,
      roundTo: 1,
      dialCode: "+971",
      mobileDigits: [9],
      mobileHint: "5X XXX XXXX",
      address: "Shop no 6, Ground Floor, Saraya Building, B Block, Dubai, UAE",
      cities: ["Dubai", "Abu Dhabi", "Sharjah", "Ajman", "Ras Al Khaimah", "Fujairah", "Umm Al Quwain", "Al Ain", "Khor Fakkan"],
    },
    SA_RIYL: {
      code: "SA_RIYL",
      countryGroup: "SA",
      locationId: 16,
      locationCode: "RIYL",
      locationLabel: "Riyadh, Saudi Arabia",
      name: "Saudi Arabia (Riyadh)",
      short: "Riyadh · KSA",
      flag: "🇸🇦",
      currency: "SAR",
      symbol: "SAR ",
      locale: "en-SA",
      usdRate: 3.75,
      decimals: 2,
      roundTo: 1,
      dialCode: "+966",
      mobileDigits: [9],
      mobileHint: "5X XXX XXXX",
      address: "Prince Fahad Ibn Ibrahim Al Saud St, Al Malaz, Riyadh",
      cities: ["Riyadh", "Jeddah", "Makkah", "Madinah", "Taif", "Tabuk", "Abha", "Buraydah", "Khamis Mushait", "Hail", "Najran", "Jazan", "Yanbu", "Al Baha", "Al Kharj"],
    },
    SA_KHOL: {
      code: "SA_KHOL",
      countryGroup: "SA",
      locationId: 15,
      locationCode: "KHOL",
      locationLabel: "Al Khobar, Saudi Arabia",
      name: "Saudi Arabia (Al Khobar)",
      short: "Al Khobar · KSA",
      flag: "🇸🇦",
      currency: "SAR",
      symbol: "SAR ",
      locale: "en-SA",
      usdRate: 3.75,
      decimals: 2,
      roundTo: 1,
      dialCode: "+966",
      mobileDigits: [9],
      mobileHint: "5X XXX XXXX",
      address: "1st Floor, Building 6546, King Abdul Aziz Road 4588, Al Khobar",
      cities: ["Al Khobar", "Dammam", "Dhahran", "Jubail", "Al Ahsa", "Qatif", "Hofuf", "Hafr Al Batin", "Ras Tanura"],
    },
    BH: {
      code: "BH",
      locationId: 1,
      locationCode: "BAHL",
      locationLabel: "Bahrain",
      name: "Bahrain",
      short: "Bahrain",
      flag: "🇧🇭",
      currency: "BHD",
      symbol: "BHD ",
      locale: "en-BH",
      usdRate: 0.376,
      decimals: 3,
      roundTo: 0.05,
      dialCode: "+973",
      mobileDigits: [8],
      mobileHint: "3XXX XXXX",
      address: "Flat 31, Building 737, Road 1510, Block 115, Hidd, Bahrain",
      cities: ["Manama", "Hidd", "Muharraq", "Riffa", "Hamad Town", "Isa Town", "Sitra", "A'ali", "Budaiya", "Jidhafs", "Saar"],
    },
    OM: {
      code: "OM",
      locationId: 9,
      locationCode: "MUSL",
      locationLabel: "Muscat, Oman",
      name: "Oman",
      short: "Muscat · Oman",
      flag: "🇴🇲",
      currency: "OMR",
      symbol: "OMR ",
      locale: "en-OM",
      usdRate: 0.3845,
      decimals: 3,
      roundTo: 0.05,
      dialCode: "+968",
      mobileDigits: [8],
      mobileHint: "9XXX XXXX",
      address: "3, Ground Floor, Al Noor Building, Way 403, Block 205, Muscat, Oman",
      cities: ["Muscat", "Salalah", "Sohar", "Nizwa", "Sur", "Ibri", "Barka", "Seeb", "Bawshar", "Rustaq", "Buraimi", "Khasab", "Duqm"],
    },
  };

  // Backwards-compatible alias for legacy "SA" links/localStorage
  const ALIASES = {
    SA: "SA_RIYL",
    KSA: "SA_RIYL",
    RIYADH: "SA_RIYL",
    RIYL: "SA_RIYL",
    KHOBAR: "SA_KHOL",
    KHOL: "SA_KHOL",
    DUBL: "AE",
    DUBAI: "AE",
    UAE: "AE",
    BAHL: "BH",
    BAHRAIN: "BH",
    MUSL: "OM",
    MUSCAT: "OM",
    OMAN: "OM",
  };

  const COUNTRY_ORDER = ["AE", "SA_RIYL", "SA_KHOL", "BH", "OM"];
  const DEFAULT_COUNTRY = "AE";
  const STORAGE_COUNTRY = "gcc_country";

  function resolveKey(raw) {
    if (!raw) return null;
    const u = String(raw).trim().toUpperCase();
    if (COUNTRIES[u]) return u;
    if (ALIASES[u] && COUNTRIES[ALIASES[u]]) return ALIASES[u];
    const byId = COUNTRY_ORDER.find(k => String(COUNTRIES[k].locationId) === u);
    if (byId) return byId;
    const byCur = COUNTRY_ORDER.find(k => COUNTRIES[k].currency === u);
    if (byCur) return byCur;
    return null;
  }

  function detectCountry() {
    // 1. URL override: ?location=khol | ?locationId=15 | ?country=sa | ?currency=bhd
    try {
      const params = new URLSearchParams(window.location.search);
      const q = params.get("location") || params.get("locationId") || params.get("country") || params.get("currency") || "";
      const hit = resolveKey(q);
      if (hit) {
        try { localStorage.setItem(STORAGE_COUNTRY, hit); } catch (e) {}
        return hit;
      }
    } catch (e) {}
    // 2. Sub-domain detection
    try {
      const host = (window.location.hostname || "").toLowerCase();
      if (/^(uae|ae|dubai|dubl)\./.test(host)) return "AE";
      if (/^(khobar|khol)\./.test(host)) return "SA_KHOL";
      if (/^(ksa|sa|saudi|riyadh|riyl)\./.test(host)) return "SA_RIYL";
      if (/^(bh|bahrain|bahl)\./.test(host)) return "BH";
      if (/^(om|oman|muscat|musl)\./.test(host)) return "OM";
    } catch (e) {}
    // 3. Saved choice
    try {
      const saved = resolveKey(localStorage.getItem(STORAGE_COUNTRY));
      if (saved) return saved;
    } catch (e) {}
    return DEFAULT_COUNTRY;
  }

  const country = COUNTRIES[detectCountry()];

  function convertInrToUsd(inr) {
    if (typeof inr !== "number" || !Number.isFinite(inr) || inr === 0) return 0;
    const roundedInr = Math.round(inr / 10) * 10;
    return Math.round((roundedInr / USD_RATE) * 100) / 100;
  }

  function roundStep(v, step) {
    if (!step) return v;
    const r = Math.round(v / step) * step;
    return Math.round(r * 1000) / 1000;
  }

  // Always converts INR -> active GCC currency (used for PCCLM/SARC/MFC & Excel fallback)
  function inrToLocal(inr, c) {
    c = c || AVM.CONFIG.COUNTRY;
    if (typeof inr !== "number" || !Number.isFinite(inr) || inr === 0) return 0;
    const sign = inr < 0 ? -1 : 1;
    const usd = convertInrToUsd(Math.abs(inr));
    return sign * roundStep(usd * c.usdRate, c.roundTo);
  }

  // Catalog price -> local currency (passthrough when live GCC API returns native currency)
  function toLocal(val, c) {
    c = c || AVM.CONFIG.COUNTRY;
    if (typeof val !== "number" || !Number.isFinite(val) || val === 0) return 0;
    if (AVM.CONFIG && AVM.CONFIG.IS_NATIVE_API_CURRENCY) {
      const factor = Math.pow(10, typeof c.decimals === "number" ? c.decimals : 2);
      return Math.round(val * factor) / factor;
    }
    return inrToLocal(val, c);
  }

  function toBase(local, c) {
    c = c || AVM.CONFIG.COUNTRY;
    if (typeof local !== "number" || !Number.isFinite(local) || local === 0) return 0;
    if (AVM.CONFIG && AVM.CONFIG.IS_NATIVE_API_CURRENCY) {
      const factor = Math.pow(10, typeof c.decimals === "number" ? c.decimals : 2);
      return Math.round(local * factor) / factor;
    }
    return Math.round((local / c.usdRate) * USD_RATE);
  }

  AVM.convertInrToUsd = convertInrToUsd;
  AVM.inrToLocal = inrToLocal;
  AVM.toLocal = toLocal;
  AVM.toBase = toBase;

  AVM.CONFIG = {
    APP_NAME: "AVMLabs GCC Franchise",
    COMPANY_NAME: "AVMLabs GCC",
    REGION: "GCC",

    COUNTRIES,
    COUNTRY_ORDER,
    COUNTRY: country,
    COUNTRY_CODE: country.code,
    LOCATION_ID: country.locationId,
    LOCATION_CODE: country.locationCode,
    LOCATION_LABEL: country.locationLabel,
    CURRENCY: country.currency,
    CURRENCY_SYMBOL: country.currency,
    CURRENCY_LOCALE: country.locale,
    USD_RATE,

    DEFAULT_PAGE_SIZE: 25,
    AVAILABLE_PAGE_SIZES: [25, 50, 100],

    API_BASE_URL: "https://b2capi.avmlabs.com",
    IS_NATIVE_API_CURRENCY: false,
    DUBAI_API: {
      ENABLED: true,
      BASE_URL: "https://b2capi.avmlabs.com",
      LOCATION_ID: country.locationId,
      LOCATION_CODE: country.locationCode,
      LOCATION_NAME: country.locationLabel,
      LOGIN_PATH: "/api/v1/auth/guest/login",
      PRICE_LIST_PATH: "/api/v1/price-list",
      FILTERS_PATH: "/api/v1/price-list/filters",
      GUEST_USER: "AVMB2CIND",
      GUEST_PASS: "@*&^RFD@34$R#$%@GV",
    },

    GA_MEASUREMENT_ID: "",
    CONTACT_EMAIL: "gcc@avmlabs.com",
    CONTACT_PHONE: "+966 50 639 9959",
    WHATSAPP_NUMBER: "966506399959",
    GOOGLE_SCRIPT_URL: "",

    PRICE_BANDS: [],

    CONFLICT_GROUPS: [
      {
        id: "blood-sugar",
        label: "Blood Sugar",
        note: "Same glucose analyte under different collection conditions — choose the one that matches your patient's state.",
        codes: ["FBS", "PPBS", "RBS"],
      },
      {
        id: "fasting-insulin",
        label: "Fasting Insulin",
        note: "Fasting Insulin needs a fasting sample — it can't be drawn alongside a post-meal or random blood sugar.",
        codes: ["INSFA", "PPBS", "RBS"],
      },
    ],

    STORAGE_KEYS: {
      PROFILE: "gcc_profile",
      SAVED_PROFILES: "gcc_saved_profiles",
      PRINT_PAYLOAD: "gcc_print_payload_v1",
      PREFERENCES: "gcc_preferences",
      PARTNER_BRANDING: "gcc_partner_branding",
      CURRENCY: STORAGE_COUNTRY,
      COUNTRY: STORAGE_COUNTRY,
    },
  };

  (function buildBands() {
    const fmt = v => `${country.currency} ${inrToLocal(v).toLocaleString("en-US", { maximumFractionDigits: country.decimals })}`;
    AVM.CONFIG.PRICE_BANDS = [
      { id: "under-200", label: `Under ${fmt(200)}`, max: 199 },
      { id: "200-500", label: `${fmt(200)} – ${fmt(500)}`, min: 200, max: 500 },
      { id: "500-1000", label: `${fmt(501)} – ${fmt(1000)}`, min: 501, max: 1000 },
      { id: "above-1000", label: `Above ${fmt(1000)}`, min: 1001 },
    ];
  })();

  AVM.setCountry = function (code) {
    const key = resolveKey(code);
    if (!key) return;
    try { localStorage.setItem(STORAGE_COUNTRY, key); } catch (e) {}
    try { sessionStorage.setItem("gcc_keep_cart", "1"); } catch (e) {}
    try {
      const url = new URL(window.location.href);
      url.searchParams.delete("country");
      url.searchParams.delete("currency");
      url.searchParams.delete("location");
      url.searchParams.delete("locationId");
      window.location.replace(url.toString());
    } catch (e) {
      window.location.reload();
    }
  };

  try {
    document.documentElement.setAttribute("data-country", country.code);
    document.documentElement.setAttribute("data-location-id", String(country.locationId));
    document.documentElement.setAttribute("data-location-code", country.locationCode);
  } catch (e) {}
})();
