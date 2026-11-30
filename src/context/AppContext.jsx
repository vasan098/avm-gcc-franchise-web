import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  COUNTRIES,
  CONFLICT_GROUPS,
  STORAGE_KEYS,
  detectInitialCountry,
  resolveCountryKey,
} from '../config/countries';
import { fetchProductIdsForGroup, loadGccCatalog } from '../api/gccApi';
import { formatMoney, formatMoneyFromInr } from '../utils/formatters';

const AppContext = createContext(null);

function loadSavedCart(locCode) {
  try {
    const raw = localStorage.getItem(`${STORAGE_KEYS.PROFILE}_${locCode}`);
    if (!raw) return { testCodes: [], pkgIds: [], manualDiscount: null };
    const parsed = JSON.parse(raw);
    return {
      testCodes: Array.isArray(parsed.testCodes) ? parsed.testCodes : [],
      pkgIds: Array.isArray(parsed.pkgIds) ? parsed.pkgIds : [],
      manualDiscount: typeof parsed.manualDiscount === 'number' ? parsed.manualDiscount : null,
    };
  } catch {
    return { testCodes: [], pkgIds: [], manualDiscount: null };
  }
}

export function AppProvider({ children }) {
  const [countryKey, setCountryKeyState] = useState(() => detectInitialCountry());
  const country = COUNTRIES[countryKey] || COUNTRIES.AE;

  const [catalog, setCatalog] = useState(null);
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [catalogError, setCatalogError] = useState(null);
  const [reloadNonce, setReloadNonce] = useState(0);

  // Rate Card filter & view state
  const [labFilter, setLabFilter] = useState('ALL'); // 'ALL' | 'LPL' | 'CRL' | 'OST'
  const [viewMode, setViewMode] = useState('all'); // 'all' | 'tests' | 'profiles'
  const [searchTerm, setSearchTerm] = useState('');
  const [sortMode, setSortMode] = useState('sr');
  const [pageSize, setPageSize] = useState(25);
  const [currentPage, setCurrentPage] = useState(1);

  // Drawer filters
  const [selectedGroups, setSelectedGroups] = useState([]);
  const [selectedSampleTypes, setSelectedSampleTypes] = useState([]);
  const [selectedTechnologies, setSelectedTechnologies] = useState([]);
  const [selectedPriceBands, setSelectedPriceBands] = useState([]);
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [selectedFasting, setSelectedFasting] = useState([]);
  const [groupProductIds, setGroupProductIds] = useState(null); // Set<number> | null
  const [groupLoading, setGroupLoading] = useState(false);

  // Drawers visibility
  const [cartOpen, setCartOpen] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [detailTarget, setDetailTarget] = useState(null); // { type: 'test'|'pkg', id, item }

  // Cart / My Profile state (scoped per location so currencies never mix)
  const [cartState, setCartState] = useState(() => loadSavedCart(country.locationCode));
  const [customerCopy, setCustomerCopy] = useState(false);

  // Toast
  const [toast, setToast] = useState({ visible: false, text: '' });
  const toastTimerRef = useRef(null);

  const showToast = useCallback((text) => {
    setToast({ visible: true, text });
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => {
      setToast((prev) => ({ ...prev, visible: false }));
    }, 2600);
  }, []);

  // Sync HTML attributes & localStorage whenever country changes
  useEffect(() => {
    try {
      document.documentElement.setAttribute('data-country', country.code);
      document.documentElement.setAttribute('data-location-id', String(country.locationId));
      document.documentElement.setAttribute('data-location-code', country.locationCode);
      localStorage.setItem(STORAGE_KEYS.COUNTRY, country.code);
    } catch {}
    setCartState(loadSavedCart(country.locationCode));
    setSelectedGroups([]);
    setSelectedSampleTypes([]);
    setSelectedTechnologies([]);
    setSelectedPriceBands([]);
    setMinPrice('');
    setMaxPrice('');
    setSelectedFasting([]);
    setGroupProductIds(null);
    setLabFilter('ALL');
    setCurrentPage(1);
    setDetailTarget(null);
  }, [country.code, country.locationId, country.locationCode]);

  // Persist cart per location
  useEffect(() => {
    try {
      localStorage.setItem(`${STORAGE_KEYS.PROFILE}_${country.locationCode}`, JSON.stringify(cartState));
    } catch {}
  }, [cartState, country.locationCode]);

  // Load live API catalog for active GCC hub
  useEffect(() => {
    let cancelled = false;
    setCatalogLoading(true);
    setCatalogError(null);

    loadGccCatalog(country)
      .then((data) => {
        if (!cancelled) {
          setCatalog(data);
          setCatalogLoading(false);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setCatalogError(err?.message || 'Unable to load live catalog');
          setCatalogLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [country, reloadNonce]);

  // Fetch product IDs for selected ProductGroup filters live from API
  useEffect(() => {
    if (!selectedGroups.length) {
      setGroupProductIds(null);
      setGroupLoading(false);
      return;
    }
    let cancelled = false;
    setGroupLoading(true);

    Promise.all(selectedGroups.map((g) => fetchProductIdsForGroup(g, country.locationId)))
      .then((sets) => {
        if (cancelled) return;
        const union = new Set();
        sets.forEach((s) => s.forEach((id) => union.add(id)));
        setGroupProductIds(union);
        setGroupLoading(false);
      })
      .catch(() => {
        if (!cancelled) {
          setGroupProductIds(new Set());
          setGroupLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [selectedGroups, country.locationId]);

  const setCountryKey = useCallback(
    (raw) => {
      const resolved = resolveCountryKey(raw);
      if (!resolved || resolved === countryKey) return;
      setCountryKeyState(resolved);
      const next = COUNTRIES[resolved];
      showToast(`Switched to ${next.locationLabel} (${next.currency})`);
    },
    [countryKey, showToast]
  );

  const retryLoadCatalog = useCallback(() => setReloadNonce((n) => n + 1), []);

  // Conflict check for standalone tests (FBS / PPBS / RBS etc.)
  const conflictingCodeFor = useCallback(
    (code) => {
      const upper = String(code || '').toUpperCase();
      for (const grp of CONFLICT_GROUPS) {
        if (grp.codes.includes(upper)) {
          const hit = cartState.testCodes.find(
            (c) => c.toUpperCase() !== upper && grp.codes.includes(c.toUpperCase())
          );
          if (hit) return hit;
        }
      }
      return null;
    },
    [cartState.testCodes]
  );

  const toggleTest = useCallback(
    (code) => {
      const testObj = catalog?.byCode?.[code];
      setCartState((prev) => {
        const exists = prev.testCodes.includes(code);
        if (exists) {
          showToast(`Removed ${testObj?.name || code}`);
          return { ...prev, testCodes: prev.testCodes.filter((c) => c !== code) };
        }
        const conflict = conflictingCodeFor(code);
        if (conflict) {
          showToast(`${testObj?.name || code} conflicts with ${catalog?.byCode?.[conflict]?.name || conflict}`);
          return prev;
        }
        showToast(`Added ${testObj?.name || code} to My Profile`);
        return { ...prev, testCodes: [...prev.testCodes, code] };
      });
    },
    [catalog, conflictingCodeFor, showToast]
  );

  const togglePackage = useCallback(
    (pkgId) => {
      const pkgObj = catalog?.packageById?.[pkgId];
      setCartState((prev) => {
        const exists = prev.pkgIds.includes(pkgId);
        if (exists) {
          showToast(`Removed ${pkgObj?.name || 'profile'}`);
          return { ...prev, pkgIds: prev.pkgIds.filter((id) => id !== pkgId) };
        }
        showToast(`Added ${pkgObj?.name || 'profile'} to My Profile`);
        return { ...prev, pkgIds: [...prev.pkgIds, pkgId] };
      });
    },
    [catalog, showToast]
  );

  const clearCart = useCallback(() => {
    setCartState({ testCodes: [], pkgIds: [], manualDiscount: null });
    showToast('Cleared My Profile');
  }, [showToast]);

  const setManualDiscount = useCallback((val) => {
    setCartState((prev) => ({ ...prev, manualDiscount: val }));
  }, []);

  const selectedTests = useMemo(() => {
    if (!catalog) return [];
    return cartState.testCodes.map((c) => catalog.byCode[c]).filter(Boolean);
  }, [catalog, cartState.testCodes]);

  const selectedPackages = useMemo(() => {
    if (!catalog) return [];
    return cartState.pkgIds.map((id) => catalog.packageById[id]).filter(Boolean);
  }, [catalog, cartState.pkgIds]);

  const openDetail = useCallback((item, isProfile) => {
    setDetailTarget({ item, isProfile });
  }, []);

  const closeDetail = useCallback(() => setDetailTarget(null), []);

  const resetAllFilters = useCallback(() => {
    setSelectedGroups([]);
    setSelectedSampleTypes([]);
    setSelectedTechnologies([]);
    setSelectedPriceBands([]);
    setMinPrice('');
    setMaxPrice('');
    setSelectedFasting([]);
    setSearchTerm('');
    setLabFilter('ALL');
    setCurrentPage(1);
  }, []);

  const money = useCallback(
    (val, withSymbol = true) => formatMoney(val, country, withSymbol),
    [country]
  );

  const moneyFromInr = useCallback(
    (inr, withSymbol = true) => formatMoneyFromInr(inr, country, withSymbol),
    [country]
  );

  const savePrintPayload = useCallback(
    (summary) => {
      const payload = {
        countryCode: country.code,
        locationCode: country.locationCode,
        locationLabel: country.locationLabel,
        currency: country.currency,
        decimals: country.decimals,
        generatedAt: new Date().toLocaleDateString('en-GB', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        }),
        items: [
          ...selectedPackages.map((p) => ({
            code: p.displayCode || p.code,
            name: p.name,
            isProfile: true,
            paramCount: p.testCount || p.paramCount || 1,
            isFasting: p.isFasting,
            tat: p.tat,
            price: p.b2c,
          })),
          ...selectedTests.map((t) => ({
            code: t.displayCode || t.code,
            name: t.name,
            isProfile: false,
            paramCount: t.paramCount || 1,
            isFasting: t.isFasting,
            tat: t.tat,
            price: t.b2c,
          })),
        ],
        originalTotal: summary.original,
        finalPrice: summary.finalPrice,
        isDiscounted: summary.isDiscounted,
        hasFasting: summary.hasFasting,
      };
      try {
        localStorage.setItem(STORAGE_KEYS.PRINT_PAYLOAD, JSON.stringify(payload));
      } catch {}
      return payload;
    },
    [country, selectedPackages, selectedTests]
  );

  const value = {
    countryKey,
    country,
    setCountryKey,
    catalog,
    catalogLoading,
    catalogError,
    retryLoadCatalog,
    labFilter,
    setLabFilter,
    viewMode,
    setViewMode,
    searchTerm,
    setSearchTerm,
    sortMode,
    setSortMode,
    pageSize,
    setPageSize,
    currentPage,
    setCurrentPage,
    selectedGroups,
    setSelectedGroups,
    selectedSampleTypes,
    setSelectedSampleTypes,
    selectedTechnologies,
    setSelectedTechnologies,
    selectedPriceBands,
    setSelectedPriceBands,
    minPrice,
    setMinPrice,
    maxPrice,
    setMaxPrice,
    selectedFasting,
    setSelectedFasting,
    groupProductIds,
    groupLoading,
    resetAllFilters,
    cartOpen,
    setCartOpen,
    filtersOpen,
    setFiltersOpen,
    detailTarget,
    openDetail,
    closeDetail,
    cartTestCodes: cartState.testCodes,
    cartPkgIds: cartState.pkgIds,
    manualDiscount: cartState.manualDiscount,
    setManualDiscount,
    selectedTests,
    selectedPackages,
    conflictingCodeFor,
    toggleTest,
    togglePackage,
    clearCart,
    customerCopy,
    setCustomerCopy,
    savePrintPayload,
    toast,
    showToast,
    money,
    moneyFromInr,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
