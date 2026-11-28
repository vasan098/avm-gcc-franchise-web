import { GCC_API_CONFIG } from '../config/countries';
import { inrToLocal } from '../utils/formatters';

const TOKEN_KEY = 'avm_dubai_guest_token_v1';
const CACHE_TTL_MS = 30 * 60 * 1000;

let memToken = null;
let memExpiresAt = 0;
let inflightLogin = null;

const detailCache = new Map();
const detailInflight = new Map();
const groupIdsCache = new Map();
const groupInflight = new Map();
const filtersMemCache = new Map();
const filtersInflight = new Map();

let franchiseMemCache = null;
let franchiseInflight = null;

function readSessionCache(key) {
  for (const store of [sessionStorage, localStorage]) {
    try {
      const raw = store.getItem(key);
      if (!raw) continue;
      const parsed = JSON.parse(raw);
      if (parsed && parsed.expiresAt > Date.now()) return parsed.value;
    } catch {}
  }
  return null;
}

function writeSessionCache(key, value) {
  const payload = JSON.stringify({ value, expiresAt: Date.now() + CACHE_TTL_MS });
  try { sessionStorage.setItem(key, payload); } catch {}
  try { localStorage.setItem(key, payload); } catch {}
}

function readCachedToken() {
  const now = Date.now();
  if (memToken && memExpiresAt > now + 60_000) return memToken;
  try {
    const raw = sessionStorage.getItem(TOKEN_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.token && parsed.expiresAt > now + 60_000) {
        memToken = parsed.token;
        memExpiresAt = parsed.expiresAt;
        return memToken;
      }
    }
  } catch {}
  return null;
}

function saveToken(token, expiresInSeconds, expiresAtUtc) {
  let exp = Date.now() + ((Number(expiresInSeconds) || 1700) * 1000);
  if (expiresAtUtc) {
    const parsed = Date.parse(expiresAtUtc);
    if (Number.isFinite(parsed) && parsed > Date.now()) exp = parsed;
  }
  memToken = token;
  memExpiresAt = exp;
  try {
    sessionStorage.setItem(TOKEN_KEY, JSON.stringify({ token, expiresAt: exp }));
  } catch {}
}

function clearToken() {
  memToken = null;
  memExpiresAt = 0;
  try { sessionStorage.removeItem(TOKEN_KEY); } catch {}
}

export async function login(forceRefresh = false) {
  if (!forceRefresh) {
    const existing = readCachedToken();
    if (existing) return existing;
  }
  if (inflightLogin) return inflightLogin;

  inflightLogin = (async () => {
    const res = await fetch(`${GCC_API_CONFIG.BASE_URL}${GCC_API_CONFIG.LOGIN_PATH}`, {
      method: 'POST',
      headers: {
        accept: 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        userName: GCC_API_CONFIG.GUEST_USER,
        password: GCC_API_CONFIG.GUEST_PASS,
      }),
    });
    if (!res.ok) throw new Error(`Guest login failed (HTTP ${res.status})`);
    const json = await res.json();
    const d = json && json.data;
    const token = (d && (d.accessToken || d.token)) || json.accessToken || json.token;
    if (!token) throw new Error('Guest login returned no accessToken');
    saveToken(token, d && d.expiresInSeconds, d && d.accessTokenExpiresAtUtc);
    return token;
  })().finally(() => {
    inflightLogin = null;
  });

  return inflightLogin;
}

async function authedGet(pathWithQuery, retryOn401 = true, retries429 = 3, retries5xx = 0, timeoutMs = 0) {
  const token = await login(false);
  const controller = timeoutMs > 0 ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;
  let res;
  try {
    res = await fetch(`${GCC_API_CONFIG.BASE_URL}${pathWithQuery}`, {
      method: 'GET',
      headers: {
        accept: 'application/json',
        Authorization: `Bearer ${token}`,
      },
      signal: controller ? controller.signal : undefined,
    });
  } finally {
    if (timer) clearTimeout(timer);
  }
  if (res.status === 401 && retryOn401) {
    clearToken();
    await login(true);
    return authedGet(pathWithQuery, false, retries429, retries5xx, timeoutMs);
  }
  if (res.status === 429 && retries429 > 0) {
    const ra = Number(res.headers && res.headers.get && res.headers.get('retry-after'));
    const attempt = 4 - retries429; // 1, 2, 3
    const fallbackWait = Math.min(2000 * attempt, 7000);
    const waitMs = Number.isFinite(ra) && ra > 0 ? Math.min(ra * 1000, 12000) : fallbackWait;
    await new Promise((r) => setTimeout(r, waitMs));
    return authedGet(pathWithQuery, retryOn401, retries429 - 1, retries5xx, timeoutMs);
  }
  if (res.status >= 500 && res.status <= 504 && retries5xx > 0) {
    await new Promise((r) => setTimeout(r, 1500));
    return authedGet(pathWithQuery, retryOn401, retries429, retries5xx - 1, timeoutMs);
  }
  if (!res.ok) throw new Error(`GCC API request failed (HTTP ${res.status})`);
  return res.json();
}

export async function fetchPriceList({ locationId, pageSize = 500, productGroup = '', search = '' }) {
  const isBaseCatalog = !productGroup && !search;
  const cacheKey = isBaseCatalog ? `avm_gcc_pl_v1_${locationId}` : null;
  if (cacheKey) {
    const hit = readSessionCache(cacheKey);
    if (hit) return hit;
  }

  const buildUrl = (pageNumber) => {
    const params = new URLSearchParams();
    params.set('LocationId', String(locationId));
    params.set('PageSize', String(pageSize));
    params.set('PageNumber', String(pageNumber));
    if (productGroup) params.set('ProductGroup', productGroup);
    if (search) params.set('Search', search);
    return `${GCC_API_CONFIG.PRICE_LIST_PATH}?${params.toString()}`;
  };

  const first = await authedGet(buildUrl(1));
  const data = first && first.data ? first.data : {};
  const paged = data.items || {};
  const allItems = Array.isArray(paged.items) ? paged.items.slice() : [];
  const totalPages = Number(paged.totalPages) || 1;

  if (totalPages > 1) {
    const restPages = await Promise.all(
      Array.from({ length: totalPages - 1 }, (_, i) => authedGet(buildUrl(i + 2)))
    );
    restPages.forEach((p) => {
      const arr = p && p.data && p.data.items && p.data.items.items;
      if (Array.isArray(arr)) allItems.push(...arr);
    });
  }

  const result = {
    locationId,
    currencyCode: data.currencyCode || 'AED',
    decimalPoints: typeof data.decimalPoints === 'number' ? data.decimalPoints : 2,
    categories: Array.isArray(data.categories) ? data.categories : [],
    items: allItems,
    totalRecords: Number(paged.totalRecords) || allItems.length,
  };
  if (cacheKey && allItems.length > 0) writeSessionCache(cacheKey, result);
  return result;
}

export async function fetchFilters(locationId) {
  const key = String(locationId);
  if (filtersMemCache.has(key)) return filtersMemCache.get(key);
  const cacheKey = `avm_gcc_fl_v1_${locationId}`;
  const hit = readSessionCache(cacheKey);
  if (hit) {
    filtersMemCache.set(key, hit);
    return hit;
  }
  if (filtersInflight.has(key)) return filtersInflight.get(key);

  const p = authedGet(`${GCC_API_CONFIG.FILTERS_PATH}?locationId=${encodeURIComponent(locationId)}`)
    .then((json) => {
      const data = Array.isArray(json && json.data) ? json.data : [];
      if (data.length > 0) {
        filtersMemCache.set(key, data);
        writeSessionCache(cacheKey, data);
      }
      return data;
    })
    .finally(() => {
      filtersInflight.delete(key);
    });

  filtersInflight.set(key, p);
  return p;
}

export async function fetchProductDetail(productId, locationId) {
  const key = `${locationId}:${productId}`;
  if (detailCache.has(key)) return detailCache.get(key);
  if (detailInflight.has(key)) return detailInflight.get(key);

  const p = authedGet(`${GCC_API_CONFIG.PRICE_LIST_PATH}/${encodeURIComponent(productId)}?locationId=${encodeURIComponent(locationId)}`)
    .then((json) => {
      const d = (json && json.data) || (json && (json.profiles || json.directTests || json.productId) ? json : null);
      if (d) detailCache.set(key, d);
      return d;
    })
    .finally(() => {
      detailInflight.delete(key);
    });

  detailInflight.set(key, p);
  return p;
}

function compactFranchiseItem(it) {
  const p = it && it.product ? it.product : it || {};
  return {
    product: {
      productId: p.productId,
      productCode: p.productCode,
      productName: p.productName || p.shortName || '',
      productType: p.productType,
      isProfile: Boolean(p.isProfile),
      categoryCode: p.categoryCode,
      labCode: p.labCode || '',
      isFasting: Boolean(p.isFasting),
      processTat: p.processTat,
      parametersCount: p.parametersCount ? { total: p.parametersCount.total || 0 } : undefined,
    },
    labMenu: it.labMenu,
    isOutLab: Boolean(it.isOutLab),
    b2BPrice: Number(it.b2BPrice) || 0,
    b2CPrice: Number(it.b2CPrice) || 0,
    pcclm: Number(it.pcclm) || 0,
  };
}

export async function fetchFranchisePriceList({ pageSize = 100, productGroup = '', search = '' } = {}) {
  const isBaseCatalog = !productGroup && !search;
  const cacheKey = isBaseCatalog ? 'avm_gcc_fr_pl_v2' : null;
  if (isBaseCatalog) {
    if (franchiseMemCache) return franchiseMemCache;
    const hit = readSessionCache(cacheKey);
    if (hit) {
      franchiseMemCache = hit;
      return hit;
    }
    if (franchiseInflight) return franchiseInflight;
  }

  const buildUrl = (pageNumber) => {
    const params = new URLSearchParams();
    params.set('PageSize', String(pageSize));
    params.set('PageNumber', String(pageNumber));
    if (productGroup) params.set('ProductGroup', productGroup);
    if (search) params.set('Search', search);
    return `${GCC_API_CONFIG.FRANCHISE_PRICE_LIST_PATH}?${params.toString()}`;
  };

  const run = (async () => {
    const first = await authedGet(buildUrl(1), true, 1, 0, 8000);
    const data = first && first.data ? first.data : {};
    const paged = data.items || {};
    const allItems = Array.isArray(paged.items) ? paged.items.map(compactFranchiseItem) : [];
    const totalPages = Number(paged.totalPages) || 1;

    if (totalPages > 1) {
      for (let page = 2; page <= totalPages; page++) {
        const p = await authedGet(buildUrl(page));
        const arr = p && p.data && p.data.items && p.data.items.items;
        if (Array.isArray(arr)) allItems.push(...arr.map(compactFranchiseItem));
      }
    }

    const result = {
      currencyCode: data.currencyCode || 'INR',
      decimalPoints: typeof data.decimalPoints === 'number' ? data.decimalPoints : 2,
      menus: Array.isArray(data.menus) ? data.menus : [],
      items: allItems,
      totalRecords: Number(paged.totalRecords) || allItems.length,
    };
    if (isBaseCatalog && allItems.length > 0) {
      franchiseMemCache = result;
      writeSessionCache(cacheKey, result);
    }
    return result;
  })();

  if (isBaseCatalog) {
    franchiseInflight = run.finally(() => {
      franchiseInflight = null;
    });
    return franchiseInflight;
  }
  return run;
}

export async function fetchProductIdsForGroup(groupName, locationId) {
  const key = `${locationId}:${groupName}`;
  if (groupIdsCache.has(key)) return groupIdsCache.get(key);
  if (groupInflight.has(key)) return groupInflight.get(key);

  const p = fetchPriceList({ locationId, pageSize: 500, productGroup: groupName })
    .then((res) => {
      const idSet = new Set(
        (res.items || [])
          .map((it) => Number(it.productId))
          .filter((id) => Number.isFinite(id) && id > 0)
      );
      groupIdsCache.set(key, idSet);
      return idSet;
    })
    .finally(() => {
      groupInflight.delete(key);
    });

  groupInflight.set(key, p);
  return p;
}

const PROFILE_TYPES = new Set(['OFFER', 'PROFILE', 'PACKAGE', 'POP', 'PANEL']);

function roundMoney(val, decimals) {
  const factor = Math.pow(10, typeof decimals === 'number' ? decimals : 2);
  return Math.round((Number(val) || 0) * factor) / factor;
}

function formatTatHours(hrs) {
  const n = Number(hrs);
  if (!Number.isFinite(n) || n <= 0) return '';
  if (n >= 48 && n % 24 === 0) return `${n / 24} days`;
  return `${n} hrs`;
}

export async function loadGccCatalog(country) {
  const locationId = country.locationId;
  const [locationData, filtersData] = await Promise.all([
    fetchPriceList({ locationId, pageSize: 500 }),
    fetchFilters(locationId).catch(() => []),
  ]);

  const tests = [];
  const packages = [];
  const byCode = {};
  const packageById = {};

  (locationData.items || []).forEach((it, idx) => {
    const productId = Number(it.productId);
    const catCode = String(it.categoryCode || '').toUpperCase();
    const catName = String(it.categoryName || '').trim();
    const prodType = String(it.productType || 'TEST').toUpperCase();
    const isProfile = catCode === 'AVM' || catCode === 'WELLNESS' || PROFILE_TYPES.has(prodType);
    const processedAt = it.isLPL !== false ? 'LPL' : 'CRL';
    const price = roundMoney(Number(it.price) || 0, country.decimals);

    const rawCode = String(it.productCode || it.shortName || productId || `ITEM${idx + 1}`).trim();
    const displayCode = String(it.shortName || rawCode).trim();
    const nameStr = String(it.productName || it.itemDesc || '').trim();
    const paramCount =
      Number(it.totalParameterCount) ||
      Number(it.includedTestCount) ||
      Number(it.testCount) ||
      1;
    const fastLabel = it.isFasting ? 'Fasting Required' : 'Non-Fasting';
    const tatText = formatTatHours(it.processTat) || String(it.tat || '').trim();

    if (isProfile) {
      const pkgId = `GCC_PKG_${productId}`;
      const pkg = {
        id: pkgId,
        productId,
        sr: idx + 1,
        code: rawCode,
        displayCode,
        name: nameStr,
        category: processedAt,
        categoryCode: catCode || 'WELLNESS',
        categoryName: catName || (catCode === 'AVM' ? 'AVM Profiles' : 'Wellness'),
        productType: prodType,
        processedAt,
        labCode: it.labCode || 'AVM Labs',
        isLPL: processedAt === 'LPL',
        isFasting: Boolean(it.isFasting),
        tat: tatText,
        sample: fastLabel,
        testCount: paramCount,
        paramCount,
        pricing: { b2b: price, b2c: price },
        b2b: price,
        b2c: price,
        isLiveApi: true,
        locationId,
      };
      packages.push(pkg);
      packageById[pkgId] = pkg;
    } else {
      const testCode = rawCode || `T${productId}`;
      const t = {
        sr: idx + 1,
        productId,
        code: testCode,
        displayCode,
        name: nameStr,
        categoryCode: catCode || 'TESTS',
        categoryName: catName || 'Tests',
        productType: prodType,
        processedAt,
        labCode: it.labCode || 'AVM Labs',
        isLPL: processedAt === 'LPL',
        isFasting: Boolean(it.isFasting),
        tat: tatText,
        sample: fastLabel,
        sampleId: it.isFasting ? 'fasting' : 'non-fasting',
        paramCount,
        b2b: price,
        b2c: price,
        isLiveApi: true,
        locationId,
      };
      tests.push(t);
      if (!byCode[testCode]) byCode[testCode] = t;
    }
  });

  return {
    locationId,
    locationCode: country.locationCode,
    locationName: country.locationLabel,
    currency: locationData.currencyCode || country.currency,
    decimals: typeof locationData.decimalPoints === 'number' ? locationData.decimalPoints : country.decimals,
    categories: locationData.categories || [],
    filters: (filtersData || []).filter((f) => f && f.name),
    tests,
    packages,
    byCode,
    packageById,
    totalRecords: locationData.totalRecords || (tests.length + packages.length),
    isLiveApi: true,
  };
}
