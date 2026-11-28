import React, { useEffect, useMemo, useState } from 'react';
import { fetchProductDetail } from '../api/gccApi';
import { useApp } from '../context/AppContext';

function formatTat(detail, item) {
  const hrs = detail && detail.processTat != null ? Number(detail.processTat) : 0;
  if (Number.isFinite(hrs) && hrs > 0) {
    return hrs >= 48 && hrs % 24 === 0 ? `${hrs / 24} days` : `${hrs} hrs`;
  }
  return detail?.tat || item?.tat || 'Same / Next Day';
}

function extractTestItems(list) {
  const out = [];
  (Array.isArray(list) ? list : []).forEach((t) => {
    if (!t) return;
    if (typeof t === 'string') {
      out.push({ name: t, unit: '', code: '', isCalc: false });
      return;
    }
    const name = t.testName || t.parameterName || t.name || t.testCode || '';
    if (name) {
      out.push({
        name,
        unit: typeof t.unit === 'string' ? t.unit.trim() : '',
        code: t.testCode || t.parameterCode || '',
        isCalc: false,
      });
    }
    if (Array.isArray(t.calculated)) {
      t.calculated.forEach((cp) => {
        if (!cp) return;
        const cpName = cp.parameterName || cp.testName || cp.name || cp.parameterCode || '';
        if (cpName) {
          out.push({
            name: cpName,
            unit: typeof cp.unit === 'string' ? cp.unit.trim() : '',
            code: cp.parameterCode || '',
            isCalc: true,
          });
        }
      });
    }
  });
  return out;
}

export default function TestDetailDrawer() {
  const {
    country,
    detailTarget,
    closeDetail,
    cartTestCodes,
    cartPkgIds,
    toggleTest,
    togglePackage,
    money,
  } = useApp();

  const [detail, setDetail] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [openGroups, setOpenGroups] = useState({});

  const isOpen = Boolean(detailTarget);
  const item = detailTarget?.item || null;
  const isProfile = Boolean(detailTarget?.isProfile);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') closeDetail();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, closeDetail]);

  useEffect(() => {
    if (!item?.productId) {
      setDetail(null);
      setError(null);
      return;
    }
    let cancelled = false;
    setLoading(true);
    setError(null);
    setDetail(null);
    setOpenGroups({});

    fetchProductDetail(item.productId, country.locationId)
      .then((d) => {
        if (!cancelled) {
          setDetail(d);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err?.message || 'Unable to load live product details.');
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [item?.productId, country.locationId]);

  const isAdded = item
    ? isProfile
      ? cartPkgIds.includes(item.id)
      : cartTestCodes.includes(item.code)
    : false;

  const summary = detail?.summary || null;
  const sampleTypes = useMemo(() => {
    if (!Array.isArray(detail?.sampleTypes)) return [];
    return detail.sampleTypes
      .map((st) => (typeof st === 'string' ? st.trim() : st?.name || st?.sampleType || ''))
      .filter(Boolean);
  }, [detail]);

  const accordionGroups = useMemo(() => {
    if (!detail) return [];
    const profiles = Array.isArray(detail.profiles) ? detail.profiles : [];
    const directTests = Array.isArray(detail.directTests) ? detail.directTests : [];
    const legacyGroups = Array.isArray(detail.testGroups) ? detail.testGroups : [];

    const groups = [];

    if (directTests.length > 0 && profiles.length > 0) {
      const items = extractTestItems(directTests);
      groups.push({
        id: 'additional-tests',
        title: 'ADDITIONAL TESTS',
        count: items.length,
        items,
      });
    }

    profiles.forEach((prof, idx) => {
      const pTests = Array.isArray(prof.tests) ? prof.tests : [];
      const items = extractTestItems(pTests);
      const count = (prof.totals && prof.totals.totalParameterCount) || items.length;
      groups.push({
        id: `profile-${prof.profileId || prof.profileCode || idx}`,
        title: String(prof.profileName || prof.profileCode || `Profile ${idx + 1}`).toUpperCase(),
        count,
        items,
      });
    });

    if (profiles.length === 0 && directTests.length > 0) {
      const items = extractTestItems(directTests);
      groups.push({
        id: 'direct-tests',
        title: 'INCLUDED PARAMETERS',
        count: items.length,
        items,
        defaultOpen: true,
      });
    } else if (groups.length === 0 && legacyGroups.length > 0) {
      legacyGroups.forEach((grp, idx) => {
        const raw = Array.isArray(grp.parameters)
          ? grp.parameters
          : Array.isArray(grp.tests)
          ? grp.tests
          : [];
        const items = extractTestItems(raw);
        groups.push({
          id: `legacy-${idx}`,
          title: String(grp.groupName || grp.name || `Group ${idx + 1}`).toUpperCase(),
          count: grp.parameterCount || items.length,
          items,
        });
      });
    }

    return groups;
  }, [detail]);

  const totalIncludedCount = useMemo(() => {
    if (summary && typeof summary.totalParameterCount === 'number' && summary.totalParameterCount > 0) {
      return summary.totalParameterCount;
    }
    const sumFromGroups = accordionGroups.reduce((acc, g) => acc + (Number(g.count) || 0), 0);
    if (sumFromGroups > 0) return sumFromGroups;
    return item?.testCount || item?.paramCount || 1;
  }, [summary, accordionGroups, item]);

  const prep = detail?.preparation || detail?.instructions || '';
  const isFasting = detail ? Boolean(detail.isFasting) : Boolean(item?.isFasting);
  const hasB2b = item?.b2b != null;
  const b2bVal = hasB2b ? Number(item.b2b) || 0 : null;
  const b2cVal = Number(item?.b2c) || (detail && typeof detail.price === 'number' ? detail.price : 0);
  const pcclmVal = hasB2b ? Math.max(0, b2cVal - b2bVal) : null;

  const toggleGroup = (id, currentlyOpen) => {
    setOpenGroups((prev) => ({ ...prev, [id]: !currentlyOpen }));
  };

  return (
    <>
      <div className={`cart-overlay${isOpen ? ' open' : ''}`} onClick={closeDetail} />
      <aside
        className={`cart-drawer${isOpen ? ' open' : ''}`}
        role="dialog"
        aria-label="Test and profile details"
        aria-hidden={!isOpen}
      >
        <div className="cart-head">
          <div>
            <h3>{isProfile ? 'Profile Details' : 'Test Details'}</h3>
          </div>
          <button type="button" className="cart-close" aria-label="Close" onClick={closeDetail}>
            ✕
          </button>
        </div>

        <div className="cart-body">
          {item && (
            <div className="td-drawer">
              <div className="td-drawer__top">
                <span className="td-drawer__code">{item.displayCode || item.code}</span>
                <h4 className="td-drawer__title">{detail?.productName || item.name}</h4>
                <div className="td-drawer__tags">
                  <span className="td-drawer__cat-pill">
                    {item.categoryName || (isProfile ? 'Profile' : item.productType || 'Test')}
                  </span>
                  <span className={`td-drawer__fast-pill ${isFasting ? 'is-fasting' : 'is-nonfasting'}`}>
                    {isFasting ? 'Fasting Required' : 'Non-Fasting'}
                  </span>
                </div>
              </div>

              <div className="td-drawer__meta">
                <div className="td-drawer__meta-item">
                  <span className="td-drawer__meta-label">SAMPLE</span>
                  <strong className="td-drawer__meta-val">
                    {sampleTypes.length > 0 ? sampleTypes.join(', ') : isFasting ? 'Fasting Sample' : 'Standard Sample'}
                  </strong>
                </div>
                <div className="td-drawer__meta-item">
                  <span className="td-drawer__meta-label">PROCESSED AT</span>
                  <strong className="td-drawer__meta-val">
                    {item.processedAt || 'LPL'} · TAT {formatTat(detail, item)}
                  </strong>
                </div>
              </div>

              {loading && (
                <div className="td-drawer__loading">
                  Loading included profiles &amp; parameters…
                </div>
              )}

              {error && <div className="td-drawer__error">{error}</div>}

              {!loading && detail && (
                <>
                  {prep && (
                    <div className="td-drawer__prep">
                      <strong>Preparation:</strong> {prep}
                    </div>
                  )}

                  {accordionGroups.length > 0 && (
                    <div className="td-drawer__included">
                      <div className="td-drawer__included-head">
                        <span className="td-drawer__included-title">Tests included</span>
                        <span className="td-drawer__count-badge">{totalIncludedCount}</span>
                      </div>

                      <div className="td-drawer__groups">
                        {accordionGroups.map((grp) => {
                          const expanded =
                            openGroups[grp.id] !== undefined
                              ? Boolean(openGroups[grp.id])
                              : Boolean(grp.defaultOpen);
                          return (
                            <div className="td-drawer__group" key={grp.id}>
                              <button
                                type="button"
                                className="td-drawer__group-btn"
                                aria-expanded={expanded}
                                onClick={() => toggleGroup(grp.id, expanded)}
                              >
                                <span className="td-drawer__group-left">
                                  <span className="td-drawer__group-name">{grp.title}</span>
                                  <span className="td-drawer__group-count">{grp.count}</span>
                                </span>
                                <span className="td-drawer__group-plus" aria-hidden="true">
                                  {expanded ? '−' : '+'}
                                </span>
                              </button>

                              {expanded && grp.items.length > 0 && (
                                <div className="td-drawer__group-body">
                                  <div className="td-drawer__chips">
                                    {grp.items.map((p, pi) => (
                                      <span
                                        key={`${grp.id}-${pi}`}
                                        className={`td-drawer__chip${p.isCalc ? ' td-drawer__chip--calc' : ''}`}
                                        title={p.isCalc ? 'Calculated parameter' : p.code || p.name}
                                      >
                                        {p.name}
                                        {p.unit ? ` (${p.unit})` : ''}
                                        {p.isCalc ? ' · Calc' : ''}
                                      </span>
                                    ))}
                                  </div>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {accordionGroups.length === 0 && (
                    <div className="td-drawer__empty-params">
                      Includes <strong>{totalIncludedCount}</strong> diagnostic parameter
                      {totalIncludedCount === 1 ? '' : 's'}.
                    </div>
                  )}
                </>
              )}

              <div className="td-drawer__pricing">
                {hasB2b && (
                  <div className="td-drawer__price-row">
                    <span>B2B</span>
                    <strong>{money(b2bVal)}</strong>
                  </div>
                )}
                <div className="td-drawer__price-row">
                  <span>{hasB2b ? 'B2C' : `Price (${country.currency})`}</span>
                  <strong>{money(b2cVal)}</strong>
                </div>
                {hasB2b && (
                  <div className="td-drawer__price-row td-drawer__price-row--margin">
                    <span>PCCLM</span>
                    <strong>+{money(pcclmVal)}</strong>
                  </div>
                )}
              </div>

              <button
                type="button"
                className={`td-drawer__cta ${isAdded ? 'is-added' : ''}`}
                onClick={() => (isProfile ? togglePackage(item.id) : toggleTest(item.code))}
              >
                {isAdded ? '✓ Added to Profile (Remove)' : '+ Add to Profile'}
              </button>
            </div>
          )}
        </div>
      </aside>
    </>
  );
}
