window.AVM = window.AVM || {};
AVM.api = AVM.api || {};

/* ==========================================================================
   AVMLabs Dubai (LocationId=6) Live API Client
   Integrates:
     1. POST /api/v1/auth/guest/login
     2. GET  /api/v1/price-list?LocationId=6
     3. GET  /api/v1/price-list/filters?locationId=6
     4. GET  /api/v1/price-list/{productId}?locationId=6
   ========================================================================== */
(function () {
  const TOKEN_KEY = "avm_dubai_guest_token_v1";
  const CACHE_TTL_MS = 10 * 60 * 1000; // 10 min per-location session cache
  let memToken = null;
  let memExpiresAt = 0;
  let inflightLogin = null;

  const detailCache = new Map();
  const detailInflight = new Map();
  const groupIdsCache = new Map();
  const groupInflight = new Map();

  function readSessionCache(key) {
    try {
      const raw = sessionStorage.getItem(key);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (parsed && parsed.expiresAt > Date.now()) return parsed.value;
    } catch (e) {}
    return null;
  }

  function writeSessionCache(key, value) {
    try {
      sessionStorage.setItem(key, JSON.stringify({ value, expiresAt: Date.now() + CACHE_TTL_MS }));
    } catch (e) {}
  }

  function getCfg() {
    return (AVM.CONFIG && AVM.CONFIG.DUBAI_API) || {
      ENABLED: true,
      BASE_URL: "https://b2capi.avmlabs.com",
      LOCATION_ID: 6,
      LOCATION_NAME: "Dubai",
      LOGIN_PATH: "/api/v1/auth/guest/login",
      PRICE_LIST_PATH: "/api/v1/price-list",
      FILTERS_PATH: "/api/v1/price-list/filters",
      GUEST_USER: "AVMB2CIND",
      GUEST_PASS: "@*&^RFD@34$R#$%@GV",
    };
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
    } catch (e) {}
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
    } catch (e) {}
  }

  function clearToken() {
    memToken = null;
    memExpiresAt = 0;
    try { sessionStorage.removeItem(TOKEN_KEY); } catch (e) {}
  }

  async function login(forceRefresh = false) {
    if (!forceRefresh) {
      const existing = readCachedToken();
      if (existing) return existing;
    }
    if (inflightLogin) return inflightLogin;

    const cfg = getCfg();
    inflightLogin = (async () => {
      const res = await fetch(`${cfg.BASE_URL}${cfg.LOGIN_PATH}`, {
        method: "POST",
        headers: {
          "accept": "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          userName: cfg.GUEST_USER,
          password: cfg.GUEST_PASS,
        }),
      });
      if (!res.ok) throw new Error(`Dubai guest login failed (HTTP ${res.status})`);
      const json = await res.json();
      const d = json && json.data;
      const token = (d && (d.accessToken || d.token)) || json.accessToken || json.token;
      if (!token) throw new Error("Dubai guest login returned no accessToken");
      saveToken(token, d && d.expiresInSeconds, d && d.accessTokenExpiresAtUtc);
      return token;
    })().finally(() => {
      inflightLogin = null;
    });

    return inflightLogin;
  }

  async function authedGet(pathWithQuery, retryOn401 = true, retryOn429 = true) {
    const cfg = getCfg();
    const token = await login(false);
    const res = await fetch(`${cfg.BASE_URL}${pathWithQuery}`, {
      method: "GET",
      headers: {
        "accept": "application/json",
        "Authorization": `Bearer ${token}`,
      },
    });
    if (res.status === 401 && retryOn401) {
      clearToken();
      await login(true);
      return authedGet(pathWithQuery, false, retryOn429);
    }
    if (res.status === 429 && retryOn429) {
      const ra = Number(res.headers && res.headers.get && res.headers.get("retry-after"));
      const waitMs = Number.isFinite(ra) && ra > 0 ? Math.min(ra * 1000, 5000) : 1500;
      await new Promise(r => setTimeout(r, waitMs));
      return authedGet(pathWithQuery, retryOn401, false);
    }
    if (!res.ok) throw new Error(`GCC API request failed (HTTP ${res.status})`);
    return res.json();
  }

  async function fetchPriceList({ locationId, pageSize = 500, productGroup = "", search = "" } = {}) {
    const cfg = getCfg();
    const loc = locationId != null ? locationId : cfg.LOCATION_ID;
    const isBaseCatalog = !productGroup && !search;
    const cacheKey = isBaseCatalog ? `avm_gcc_pl_v1_${loc}` : null;
    if (cacheKey) {
      const hit = readSessionCache(cacheKey);
      if (hit) return hit;
    }

    const buildUrl = (pageNumber) => {
      const params = new URLSearchParams();
      params.set("LocationId", String(loc));
      params.set("PageSize", String(pageSize));
      params.set("PageNumber", String(pageNumber));
      if (productGroup) params.set("ProductGroup", productGroup);
      if (search) params.set("Search", search);
      return `${cfg.PRICE_LIST_PATH}?${params.toString()}`;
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
      restPages.forEach(p => {
        const arr = p && p.data && p.data.items && p.data.items.items;
        if (Array.isArray(arr)) allItems.push(...arr);
      });
    }

    const result = {
      locationId: loc,
      currencyCode: data.currencyCode || "AED",
      decimalPoints: typeof data.decimalPoints === "number" ? data.decimalPoints : 2,
      categories: Array.isArray(data.categories) ? data.categories : [],
      items: allItems,
      totalRecords: Number(paged.totalRecords) || allItems.length,
    };
    if (cacheKey && allItems.length > 0) writeSessionCache(cacheKey, result);
    return result;
  }

  async function fetchFilters(locationId) {
    const cfg = getCfg();
    const loc = locationId != null ? locationId : cfg.LOCATION_ID;
    const cacheKey = `avm_gcc_fl_v1_${loc}`;
    const hit = readSessionCache(cacheKey);
    if (hit) return hit;
    const json = await authedGet(`${cfg.FILTERS_PATH}?locationId=${encodeURIComponent(loc)}`);
    const data = Array.isArray(json && json.data) ? json.data : [];
    if (data.length > 0) writeSessionCache(cacheKey, data);
    return data;
  }

  async function fetchProductDetail(productId, locationId) {
    const cfg = getCfg();
    const loc = locationId != null ? locationId : cfg.LOCATION_ID;
    const key = `${loc}:${productId}`;
    if (detailCache.has(key)) return detailCache.get(key);
    if (detailInflight.has(key)) return detailInflight.get(key);

    const p = authedGet(`${cfg.PRICE_LIST_PATH}/${encodeURIComponent(productId)}?locationId=${encodeURIComponent(loc)}`)
      .then(json => {
        const d = (json && json.data) || null;
        if (d) detailCache.set(key, d);
        return d;
      })
      .finally(() => {
        detailInflight.delete(key);
      });

    detailInflight.set(key, p);
    return p;
  }

  async function fetchProductIdsForGroup(groupName, locationId) {
    const cfg = getCfg();
    const loc = locationId != null ? locationId : cfg.LOCATION_ID;
    const key = `${loc}:${groupName}`;
    if (groupIdsCache.has(key)) return groupIdsCache.get(key);
    if (groupInflight.has(key)) return groupInflight.get(key);

    const p = fetchPriceList({ locationId: loc, pageSize: 500, productGroup: groupName })
      .then(res => {
        const idSet = new Set((res.items || []).map(it => Number(it.productId)));
        groupIdsCache.set(key, idSet);
        return idSet;
      })
      .finally(() => {
        groupInflight.delete(key);
      });

    groupInflight.set(key, p);
    return p;
  }

  AVM.api.dubai = {
    login,
    fetchPriceList,
    fetchFilters,
    fetchProductDetail,
    fetchProductIdsForGroup,
    getCachedDetail: (productId, locationId) => {
      const loc = locationId != null ? locationId : getCfg().LOCATION_ID;
      return detailCache.get(`${loc}:${productId}`) || null;
    },
    getCachedGroupIds: (groupName, locationId) => {
      const loc = locationId != null ? locationId : getCfg().LOCATION_ID;
      return groupIdsCache.get(`${loc}:${groupName}`) || null;
    },
  };
})();
