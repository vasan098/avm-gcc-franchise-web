import React, { useEffect, useMemo, useState } from 'react';
import { fetchProductDetail } from '../api/gccApi';
import { useApp } from '../context/AppContext';

function formatTat(detail, item) {
  if (detail && detail.tatValue != null && Number(detail.tatValue) > 0 && detail.tatUnit) {
    const val = Number(detail.tatValue);
    const rawUnit = String(detail.tatUnit).trim();
    const unit = val === 1 ? rawUnit.replace(/s$/i, '') : rawUnit;
    return `${val} ${unit}`;
  }
  if (detail?.tat) return detail.tat;
  if (item?.tat) return item.tat;
  const hrs =
    detail && detail.processTat != null
      ? Number(detail.processTat)
      : detail && detail.processTatHours != null
      ? Number(detail.processTatHours)
      : 0;
  if (Number.isFinite(hrs) && hrs > 0) {
    return hrs >= 48 && hrs % 24 === 0 ? `${hrs / 24} Days` : `${hrs} Hours`;
  }
  return 'Same / Next Day';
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
        isCalc: Boolean(t.isCalculated),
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
  const [includedOpen, setIncludedOpen] = useState(true);
  const [additionalOpen, setAdditionalOpen] = useState(false);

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
    setIncludedOpen(true);
    setAdditionalOpen(false);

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
    const groups = [];

    // 1. Prefer rich child tree from /api/v1/franchise/product-details/{id}?locationId=... (includes calculated params + units)
    if (detail) {
      const profiles = Array.isArray(detail.profiles) ? detail.profiles : [];
      const directTests = Array.isArray(detail.directTests) ? detail.directTests : [];
      const legacyGroups = Array.isArray(detail.testGroups) ? detail.testGroups : [];

      profiles.forEach((prof, idx) => {
        const pTests = Array.isArray(prof.tests) ? prof.tests : [];
        const items = extractTestItems(pTests);
        const count = (prof.totals && prof.totals.totalParameterCount) || items.length;
        groups.push({
          id: `profile-${prof.profileId || prof.profileCode || idx}`,
          title: String(prof.profileName || prof.profileCode || `Profile ${idx + 1}`).toUpperCase(),
          count,
          items,
          defaultOpen: false,
        });
      });

      if (profiles.length === 0 && directTests.length > 0) {
        const hasNestedCalculated = directTests.some(
          (t) => Array.isArray(t?.calculated) && t.calculated.length > 0
        );
        if (hasNestedCalculated) {
          directTests.forEach((t, idx) => {
            const testName = String(t.testName || t.parameterName || t.name || t.testCode || `Test ${idx + 1}`).trim();
            const items = extractTestItems([t]);
            groups.push({
              id: `direct-test-${t.testId || t.testCode || idx}`,
              title: testName.toUpperCase(),
              count: items.length,
              items,
              defaultOpen: true,
            });
          });
        } else {
          const items = extractTestItems(directTests);
          groups.push({
            id: 'direct-tests',
            title: String(detail.productName || item?.name || 'TESTS').toUpperCase(),
            count: items.length,
            items,
            defaultOpen: true,
            hideHeading: true,
          });
        }
      } else if (groups.length === 0 && legacyGroups.length > 0) {
        legacyGroups.forEach((grp, idx) => {
          const raw = Array.isArray(grp.parameters)
            ? grp.parameters
            : Array.isArray(grp.tests)
            ? grp.tests
            : [];
          const items = extractTestItems(raw);
          const isSingleAdditional = legacyGroups.length === 1 && grp.isAdditional;
          groups.push({
            id: `legacy-${idx}`,
            title: String(
              isSingleAdditional
                ? detail.productName || item?.name || grp.groupName
                : grp.groupName || grp.name || `Group ${idx + 1}`
            ).toUpperCase(),
            count: grp.parameterCount || grp.testCount || items.length,
            items,
            defaultOpen: true,
            hideHeading: isSingleAdditional,
          });
        });
      }

      if (groups.length > 0) return groups;
    }

    // 2. Instant fallback from IncludeComposition=true while /product-details is loading
    const compGroups = Array.isArray(item?.compositionGroups) ? item.compositionGroups : [];
    const directParams = Array.isArray(item?.directParameters) ? item.directParameters : [];

    if (compGroups.length > 0 || directParams.length > 0) {
      if (directParams.length > 0 && compGroups.length > 0) {
        const items = extractTestItems(directParams);
        groups.push({
          id: 'comp-additional',
          title: 'ADDITIONAL PARAMETERS',
          count: items.length,
          items,
          defaultOpen: true,
        });
      }

      compGroups.forEach((grp, idx) => {
        const items = extractTestItems(grp.parameters || []);
        groups.push({
          id: `comp-group-${grp.groupId || grp.groupCode || idx}`,
          title: String(grp.groupName || grp.groupCode || `Group ${idx + 1}`).toUpperCase(),
          count: grp.parameterCount || items.length,
          items,
          defaultOpen: true,
        });
      });

      if (compGroups.length === 0 && directParams.length > 0) {
        const items = extractTestItems(directParams);
        groups.push({
          id: 'comp-direct',
          title: String(item?.name || 'TESTS').toUpperCase(),
          count: items.length,
          items,
          defaultOpen: true,
          hideHeading: true,
        });
      }
    }

    return groups;
  }, [item, detail]);

  const additionalItems = useMemo(() => {
    if (detail) {
      const profiles = Array.isArray(detail.profiles) ? detail.profiles : [];
      const directTests = Array.isArray(detail.directTests) ? detail.directTests : [];
      if (profiles.length > 0 && directTests.length > 0) {
        return extractTestItems(directTests);
      }
      return [];
    }
    const compGroups = Array.isArray(item?.compositionGroups) ? item.compositionGroups : [];
    const directParams = Array.isArray(item?.directParameters) ? item.directParameters : [];
    if (compGroups.length > 0 && directParams.length > 0) {
      return extractTestItems(directParams);
    }
    return [];
  }, [item, detail]);

  const profilesIncludedCount = useMemo(() => {
    const sumFromGroups = accordionGroups.reduce((acc, g) => acc + (Number(g.count) || 0), 0);
    if (sumFromGroups > 0) return sumFromGroups;
    return item?.testCount || item?.paramCount || 1;
  }, [accordionGroups, item]);

  const totalIncludedCount = useMemo(() => {
    if (summary && typeof summary.totalParameterCount === 'number' && summary.totalParameterCount > 0) {
      return summary.totalParameterCount;
    }
    const sumFromGroups = accordionGroups.reduce((acc, g) => acc + (Number(g.count) || 0), 0);
    if (sumFromGroups > 0) return sumFromGroups;
    return item?.testCount || item?.paramCount || 1;
  }, [summary, accordionGroups, item]);

  const prep = detail?.patientPreparation || detail?.preparation || detail?.instructions || '';
  const isFasting = detail ? Boolean(detail.isFasting) : Boolean(item?.isFasting);
  const b2bVal = detail && typeof detail.b2BPrice === 'number' ? detail.b2BPrice : Number(item?.b2b) || 0;
  const b2cVal = detail && typeof detail.b2CPrice === 'number' ? detail.b2CPrice : Number(item?.b2c) || 0;
  const pcclmVal = detail && typeof detail.pcclm === 'number' ? detail.pcclm : Number(item?.pcclm) || 0;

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
                    {item.processedAt || 'LPL'}
                  </strong>
                </div>
                <div className="td-drawer__meta-item">
                  <span className="td-drawer__meta-label">TAT</span>
                  <strong className="td-drawer__meta-val">
                    {formatTat(detail, item)}
                  </strong>
                </div>
              </div>

              {accordionGroups.length > 0 && (
                <div className="td-drawer__included">
                  <button
                    type="button"
                    className="td-drawer__included-head td-drawer__included-btn"
                    aria-expanded={includedOpen}
                    onClick={() => setIncludedOpen((prev) => !prev)}
                  >
                    <span className="td-drawer__included-left">
                      <span className="td-drawer__included-title">Tests included</span>
                      <span className="td-drawer__count-badge">{profilesIncludedCount}</span>
                    </span>
                    <span className="td-drawer__group-plus" aria-hidden="true">
                      {includedOpen ? '−' : '+'}
                    </span>
                  </button>

                  {includedOpen && (
                  <div className="td-drawer__groups">
                    {accordionGroups.map((grp) => {
                      if (grp.hideHeading) {
                        return (
                          <div className="td-drawer__group-body" key={grp.id} style={{ paddingTop: 10 }}>
                            <div className="td-drawer__chips">
                              {grp.items.map((p, pi) => (
                                <span
                                  key={`${grp.id}-${pi}`}
                                  className="td-drawer__chip"
                                  title={p.unit ? `${p.name} (${p.unit})` : p.name}
                                >
                                  {p.name}
                                </span>
                              ))}
                            </div>
                          </div>
                        );
                      }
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
                                    className="td-drawer__chip"
                                    title={p.unit ? `${p.name} (${p.unit})` : p.name}
                                  >
                                    {p.name}
                                  </span>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                  )}
                </div>
              )}

              {additionalItems.length > 0 && (
                <div className="td-drawer__included">
                  <button
                    type="button"
                    className="td-drawer__included-head td-drawer__included-btn"
                    aria-expanded={additionalOpen}
                    onClick={() => setAdditionalOpen((prev) => !prev)}
                  >
                    <span className="td-drawer__included-left">
                      <span className="td-drawer__included-title">Additional Tests</span>
                      <span className="td-drawer__count-badge">{additionalItems.length}</span>
                    </span>
                    <span className="td-drawer__group-plus" aria-hidden="true">
                      {additionalOpen ? '−' : '+'}
                    </span>
                  </button>

                  {additionalOpen && (
                    <div className="td-drawer__groups">
                      <div className="td-drawer__group-body" style={{ paddingTop: 10 }}>
                        <div className="td-drawer__chips">
                          {additionalItems.map((p, pi) => (
                            <span
                              key={`additional-${pi}`}
                              className="td-drawer__chip"
                              title={p.unit ? `${p.name} (${p.unit})` : p.name}
                            >
                              {p.name}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {loading && accordionGroups.length === 0 && (
                <div className="td-drawer__loading">
                  Loading included parameters…
                </div>
              )}

              {error && accordionGroups.length === 0 && <div className="td-drawer__error">{error}</div>}

              {!loading && (
                <>
                  {prep && (
                    <div className="td-drawer__prep">
                      <strong>Preparation:</strong> {prep}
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
                {summary && (
                  <div className="td-drawer__price-row">
                    <span>Parameters</span>
                    <strong>
                      {summary.totalParameterCount ?? totalIncludedCount}
                      {summary.profileCount > 0 ? ` (${summary.profileCount} profiles)` : ''}
                    </strong>
                  </div>
                )}
                <div className="td-drawer__price-row">
                  <span>B2B ({country.currency})</span>
                  <strong>{money(b2bVal, false)}</strong>
                </div>
                <div className="td-drawer__price-row">
                  <span>B2C ({country.currency})</span>
                  <strong>{money(b2cVal, false)}</strong>
                </div>
                <div className="td-drawer__price-row td-drawer__price-row--margin">
                  <span>PCCLM ({country.currency})</span>
                  <strong>{money(pcclmVal, false)}</strong>
                </div>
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
