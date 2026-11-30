import { GCC_API_CONFIG } from '../config/countries';

const TOKEN_KEY = 'avm_dubai_guest_token_v1';
const CACHE_TTL_MS = 30 * 60 * 1000;

let memToken = null;
let memExpiresAt = 0;
let inflightLogin = null;

const detailCache = new Map();
const detailInflight = new Map();
const groupIdsCache = new Map();
const groupInflight = new Map();
const sampleIdsCache = new Map();
const sampleInflight = new Map();
const filtersMemCache = new Map();
const filtersInflight = new Map();
const franchiseMemCache = new Map();
const franchiseInflight = new Map();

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
  const key = `${locationId || ''}:${productId || ''}`;
  if (detailCache.has(key)) return detailCache.get(key);
  if (detailInflight.has(key)) return detailInflight.get(key);

  const query = locationId != null ? `?locationId=${encodeURIComponent(locationId)}` : '';
  const p = authedGet(`${GCC_API_CONFIG.FRANCHISE_DETAIL_PATH}/${encodeURIComponent(productId)}${query}`)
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
      shortName: p.shortName || '',
      productName: p.productName || p.itemDesc || p.shortName || '',
      productType: p.productType,
      isProfile: Boolean(p.isProfile),
      categoryCode: p.categoryCode,
      labCode: p.labCode || '',
      isFasting: Boolean(p.isFasting),
      processTat: p.processTat,
      parametersCount: p.parametersCount ? { total: p.parametersCount.total || 0 } : undefined,
    },
    labMenu: it.labMenu || '',
    isInHouse: Boolean(it.isInHouse),
    isOutLab: Boolean(it.isOutLab),
    b2BPrice: Number(it.b2BPrice) || 0,
    b2CPrice: Number(it.b2CPrice) || 0,
    pcclm: Number(it.pcclm) || 0,
    tatValue: it.tatValue != null ? Number(it.tatValue) : null,
    tatUnit: it.tatUnit || '',
    sampleType: it.sampleType || '',
    technology: it.technology || '',
  };
}

export async function fetchFranchisePriceList({
  locationId,
  pageSize = 500,
  productGroup = '',
  search = '',
  labMenu = '',
  sampleType = '',
  includeComposition = false,
} = {}) {
  const isBaseCatalog = !productGroup && !search && !labMenu && !sampleType;
  const wantComposition = includeComposition || isBaseCatalog;
  const locKey = String(locationId || 'default');
  const cacheKey = isBaseCatalog ? `avm_gcc_fr_pl_v5_${locKey}` : null;

  if (isBaseCatalog) {
    if (franchiseMemCache.has(locKey)) return franchiseMemCache.get(locKey);
    const hit = readSessionCache(cacheKey);
    if (hit) {
      franchiseMemCache.set(locKey, hit);
      return hit;
    }
    if (franchiseInflight.has(locKey)) return franchiseInflight.get(locKey);
  }

  const buildUrl = (pageNumber) => {
    const params = new URLSearchParams();
    if (locationId != null) params.set('LocationId', String(locationId));
    params.set('PageSize', String(pageSize));
    params.set('PageNumber', String(pageNumber));
    if (wantComposition) params.set('IncludeComposition', 'true');
    if (productGroup) params.set('ProductGroup', productGroup);
    if (search) params.set('Search', search);
    if (labMenu) params.set('LabMenu', labMenu);
    if (sampleType) params.set('SampleType', sampleType);
    return `${GCC_API_CONFIG.FRANCHISE_PRICE_LIST_PATH}?${params.toString()}`;
  };

  const run = (async () => {
    const first = await authedGet(buildUrl(1), true, 3, 1);
    const data = first && first.data ? first.data : {};
    const paged = data.items || {};
    const allItems = Array.isArray(paged.items) ? paged.items.map(compactFranchiseItem) : [];
    const allGroups = Array.isArray(data.groups) ? data.groups.slice() : [];
    const allParameters = Array.isArray(data.parameters) ? data.parameters.slice() : [];
    const totalPages = Number(paged.totalPages) || 1;

    if (totalPages > 1) {
      const restPages = await Promise.all(
        Array.from({ length: totalPages - 1 }, (_, i) => authedGet(buildUrl(i + 2)))
      );
      restPages.forEach((p) => {
        const pd = p && p.data;
        const arr = pd && pd.items && pd.items.items;
        if (Array.isArray(arr)) allItems.push(...arr.map(compactFranchiseItem));
        if (Array.isArray(pd && pd.groups)) allGroups.push(...pd.groups);
        if (Array.isArray(pd && pd.parameters)) allParameters.push(...pd.parameters);
      });
    }

    const result = {
      locationId,
      currencyCode: data.currencyCode || 'AED',
      decimalPoints: typeof data.decimalPoints === 'number' ? data.decimalPoints : 2,
      menus: Array.isArray(data.menus) ? data.menus : [],
      items: allItems,
      groups: allGroups,
      parameters: allParameters,
      totalRecords: Number(paged.totalRecords) || allItems.length,
    };
    if (isBaseCatalog && allItems.length > 0) {
      franchiseMemCache.set(locKey, result);
      writeSessionCache(cacheKey, result);
    }
    return result;
  })();

  if (isBaseCatalog) {
    const wrapped = run.finally(() => {
      franchiseInflight.delete(locKey);
    });
    franchiseInflight.set(locKey, wrapped);
    return wrapped;
  }
  return run;
}

export async function fetchProductIdsForGroup(groupName, locationId) {
  const key = `${locationId}:${groupName}`;
  if (groupIdsCache.has(key)) return groupIdsCache.get(key);
  if (groupInflight.has(key)) return groupInflight.get(key);

  const p = fetchFranchisePriceList({ locationId, pageSize: 500, productGroup: groupName })
    .then((res) => {
      const idSet = new Set(
        (res.items || [])
          .map((it) => Number(it.product?.productId))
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

export async function fetchProductIdsForSampleType(sampleType, locationId) {
  const key = `${locationId}:${sampleType}`;
  if (sampleIdsCache.has(key)) return sampleIdsCache.get(key);
  if (sampleInflight.has(key)) return sampleInflight.get(key);

  const p = fetchFranchisePriceList({ locationId, pageSize: 500, sampleType })
    .then((res) => {
      const idSet = new Set(
        (res.items || [])
          .map((it) => Number(it.product?.productId))
          .filter((id) => Number.isFinite(id) && id > 0)
      );
      sampleIdsCache.set(key, idSet);
      return idSet;
    })
    .finally(() => {
      sampleInflight.delete(key);
    });

  sampleInflight.set(key, p);
  return p;
}

const PROFILE_TYPES = new Set(['OFFER', 'PROFILE', 'PACKAGE', 'POP', 'PANEL', 'CUSTOM PROFILE', 'OTHER PROFILE']);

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

function resolveLabType(it, prod) {
  const raw = String(it.labMenu || prod.labCode || '').trim().toUpperCase();
  if (it.isOutLab || raw === 'OUTLAB' || raw === 'OST' || raw === 'OUTSOURCED') return 'OST';
  if (raw === 'CRL') return 'CRL';
  if (raw === 'LPL') return 'LPL';
  return raw || 'LPL';
}

function formatCategoryName(catCode, isProfile) {
  if (catCode === 'AVM') return 'AVM Profiles';
  if (catCode === 'WELLNESS') return 'Wellness';
  if (catCode === 'TESTS') return 'Tests';
  return isProfile ? 'Profile' : 'Test';
}

export async function loadGccCatalog(country) {
  const locationId = country.locationId;
  const [franchiseData, filtersData] = await Promise.all([
    fetchFranchisePriceList({ locationId, pageSize: 500 }),
    fetchFilters(locationId).catch(() => []),
  ]);

  const decimals =
    typeof franchiseData.decimalPoints === 'number' ? franchiseData.decimalPoints : country.decimals;

  // Index composition groups and parameters by productId for instant detail display
  const groupsByProduct = new Map();
  (franchiseData.groups || []).forEach((g) => {
    const pid = Number(g.productId);
    if (!Number.isFinite(pid)) return;
    if (!groupsByProduct.has(pid)) groupsByProduct.set(pid, []);
    groupsByProduct.get(pid).push(g);
  });

  const paramsByProduct = new Map();
  (franchiseData.parameters || []).forEach((p) => {
    const pid = Number(p.productId);
    if (!Number.isFinite(pid)) return;
    if (!paramsByProduct.has(pid)) paramsByProduct.set(pid, []);
    paramsByProduct.get(pid).push(p);
  });

  const buildComposition = (pid) => {
    const rawGroups = groupsByProduct.get(pid) || [];
    const rawParams = paramsByProduct.get(pid) || [];
    const groupMap = new Map();
    const compositionGroups = rawGroups.map((g) => {
      const entry = {
        groupId: Number(g.groupId) || 0,
        groupCode: g.groupCode || '',
        groupName: g.groupName || g.groupCode || '',
        parameterCount: Number(g.parameterCount) || 0,
        parameters: [],
      };
      groupMap.set(entry.groupId, entry);
      return entry;
    });

    const directParameters = [];
    rawParams.forEach((p) => {
      const gid = Number(p.groupId) || 0;
      const paramObj = {
        parameterId: p.parameterId,
        parameterCode: p.parameterCode || '',
        parameterName: p.parameterName || p.parameterCode || '',
      };
      if (gid > 0 && groupMap.has(gid)) {
        groupMap.get(gid).parameters.push(paramObj);
      } else {
        directParameters.push(paramObj);
      }
    });

    return { compositionGroups, directParameters };
  };

  const tests = [];
  const packages = [];
  const byCode = {};
  const packageById = {};

  (franchiseData.items || []).forEach((it, idx) => {
    const prod = it.product || {};
    const productId = Number(prod.productId);
    const catCode = String(prod.categoryCode || '').toUpperCase();
    const prodType = String(prod.productType || 'TEST').toUpperCase();
    const isProfile =
      Boolean(prod.isProfile) || catCode === 'AVM' || catCode === 'WELLNESS' || PROFILE_TYPES.has(prodType);
    const catName = formatCategoryName(catCode, isProfile);
    const processedAt = resolveLabType(it, prod);
    const isOutLab = processedAt === 'OST' || Boolean(it.isOutLab);

    const b2b = roundMoney(Number(it.b2BPrice) || 0, decimals);
    const b2c = roundMoney(Number(it.b2CPrice) || 0, decimals);
    const pcclm = roundMoney(Number(it.pcclm) || 0, decimals);

    const rawCode = String(prod.productCode || prod.shortName || productId || `ITEM${idx + 1}`).trim();
    const displayCode = String(prod.shortName || rawCode).trim();
    const nameStr = String(prod.productName || '').trim();
    const paramCount = Number(prod.parametersCount?.total) || 1;
    const fastLabel = prod.isFasting ? 'Fasting Required' : 'Non-Fasting';
    const tatText =
      it.tatValue != null && Number(it.tatValue) > 0 && it.tatUnit
        ? `${Number(it.tatValue)} ${Number(it.tatValue) === 1 ? String(it.tatUnit).trim().replace(/s$/i, '') : String(it.tatUnit).trim()}`
        : formatTatHours(prod.processTat);
    const sampleType = String(it.sampleType || '').trim();
    const technology = String(it.technology || '').trim();
    const labLabel =
      processedAt === 'OST'
        ? 'Outsourced Lab (OST)'
        : processedAt === 'CRL'
        ? 'Central Reference Lab (CRL)'
        : 'Local Processing Lab (LPL)';

    const { compositionGroups, directParameters } = buildComposition(productId);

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
        categoryName: catName,
        productType: prodType,
        processedAt,
        labCode: prod.labCode || processedAt,
        labLabel,
        isLPL: processedAt === 'LPL',
        isOutLab,
        isFasting: Boolean(prod.isFasting),
        tat: tatText,
        sample: fastLabel,
        sampleType,
        technology,
        testCount: paramCount,
        paramCount,
        compositionGroups,
        directParameters,
        pricing: { b2b, b2c, pcclm },
        b2b,
        b2c,
        pcclm,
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
        categoryName: catName,
        productType: prodType,
        processedAt,
        labCode: prod.labCode || processedAt,
        labLabel,
        isLPL: processedAt === 'LPL',
        isOutLab,
        isFasting: Boolean(prod.isFasting),
        tat: tatText,
        sample: fastLabel,
        sampleType,
        technology,
        sampleId: prod.isFasting ? 'fasting' : 'non-fasting',
        paramCount,
        compositionGroups,
        directParameters,
        b2b,
        b2c,
        pcclm,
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
    currency: franchiseData.currencyCode || country.currency,
    decimals,
    menus: franchiseData.menus || [],
    filters: (filtersData || []).filter((f) => f && f.name),
    tests,
    packages,
    byCode,
    packageById,
    totalRecords: franchiseData.totalRecords || (tests.length + packages.length),
    isLiveApi: true,
  };
}
