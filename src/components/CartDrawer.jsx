import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { fetchProductDetail } from '../api/gccApi';
import { useApp } from '../context/AppContext';
import { calculateCartSummary } from '../utils/calculations';

function extractParamList(list) {
  const names = [];
  (Array.isArray(list) ? list : []).forEach((t) => {
    if (!t) return;
    if (typeof t === 'string') {
      if (t.trim()) names.push(t.trim());
      return;
    }
    const n = t.testName || t.parameterName || t.name || t.testCode || '';
    if (n) names.push(String(n).trim());
    if (Array.isArray(t.calculated)) {
      t.calculated.forEach((cp) => {
        const cn = cp?.parameterName || cp?.testName || cp?.name || cp?.parameterCode || '';
        if (cn) names.push(String(cn).trim());
      });
    }
  });
  return names;
}

function buildCartParamGroups(detail, item) {
  const groups = [];

  if (detail) {
    const profiles = Array.isArray(detail.profiles) ? detail.profiles : [];
    const directTests = Array.isArray(detail.directTests) ? detail.directTests : [];
    const testGroups = Array.isArray(detail.testGroups) ? detail.testGroups : [];

    if (profiles.length > 0) {
      profiles.forEach((p, idx) => {
        const params = extractParamList(p.tests || []);
        const count = (p.totals && p.totals.totalParameterCount) || params.length;
        if (params.length > 0) {
          groups.push({
            id: `p-${p.profileId || idx}`,
            title: String(p.profileName || p.profileCode || `Profile ${idx + 1}`).toUpperCase(),
            count,
            params,
          });
        }
      });
      if (directTests.length > 0) {
        const params = extractParamList(directTests);
        if (params.length > 0) {
          groups.push({
            id: 'additional',
            title: 'ADDITIONAL TESTS',
            count: params.length,
            params,
          });
        }
      }
      if (groups.length > 0) return groups;
    }

    if (directTests.length > 0) {
      const params = extractParamList(directTests);
      if (params.length > 0) {
        groups.push({
          id: 'direct',
          title: '',
          count: params.length,
          params,
        });
        return groups;
      }
    }

    if (testGroups.length > 0) {
      testGroups.forEach((g, idx) => {
        const raw = Array.isArray(g.tests) ? g.tests : Array.isArray(g.parameters) ? g.parameters : [];
        const params = extractParamList(raw);
        if (params.length > 0) {
          groups.push({
            id: `tg-${idx}`,
            title: testGroups.length === 1 && g.isAdditional ? '' : String(g.groupName || '').toUpperCase(),
            count: g.testCount || g.parameterCount || params.length,
            params,
          });
        }
      });
      if (groups.length > 0) return groups;
    }
  }

  if (item) {
    const compGroups = Array.isArray(item.compositionGroups) ? item.compositionGroups : [];
    const directParams = Array.isArray(item.directParameters) ? item.directParameters : [];
    compGroups.forEach((g, idx) => {
      const params = extractParamList(g.parameters || []);
      if (params.length > 0) {
        groups.push({
          id: `cg-${idx}`,
          title: String(g.groupName || g.groupCode || '').toUpperCase(),
          count: g.parameterCount || params.length,
          params,
        });
      }
    });
    if (directParams.length > 0) {
      const params = extractParamList(directParams);
      if (params.length > 0) {
        groups.push({
          id: 'cd',
          title: compGroups.length > 0 ? 'ADDITIONAL TESTS' : '',
          count: params.length,
          params,
        });
      }
    }
  }

  return groups;
}

export default function CartDrawer() {
  const {
    country,
    cartOpen,
    setCartOpen,
    selectedTests,
    selectedPackages,
    toggleTest,
    togglePackage,
    clearCart,
    manualDiscount,
    setManualDiscount,
    customerCopy,
    setCustomerCopy,
    savePrintPayload,
    money,
    showToast,
  } = useApp();

  const navigate = useNavigate();
  const [discountOpen, setDiscountOpen] = useState(Boolean(manualDiscount));
  const [discountInput, setDiscountInput] = useState(manualDiscount ? String(manualDiscount) : '');
  const [expandedItems, setExpandedItems] = useState({});
  const [groupsByKey, setGroupsByKey] = useState({});
  const [loadingByKey, setLoadingByKey] = useState({});

  // Reset discount editor only when switching country (never while typing an invalid amount!)
  useEffect(() => {
    setDiscountInput(manualDiscount ? String(manualDiscount) : '');
    setDiscountOpen(Boolean(manualDiscount));
    setExpandedItems({});
  }, [country.code]);

  const summary = calculateCartSummary(selectedTests, selectedPackages, manualDiscount);

  // Close discount editor if cart becomes empty
  useEffect(() => {
    if (summary.itemCount === 0) {
      setDiscountOpen(false);
      setDiscountInput('');
    }
  }, [summary.itemCount]);

  useEffect(() => {
    if (!cartOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setCartOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [cartOpen, setCartOpen]);

  const toggleExpandParams = (key, item) => {
    const nextOpen = !expandedItems[key];
    setExpandedItems((prev) => ({ ...prev, [key]: nextOpen }));
    if (nextOpen && !groupsByKey[key] && !loadingByKey[key] && item?.productId) {
      setLoadingByKey((prev) => ({ ...prev, [key]: true }));
      fetchProductDetail(item.productId, country.locationId)
        .then((d) => {
          const grps = buildCartParamGroups(d, item);
          setGroupsByKey((prev) => ({ ...prev, [key]: grps }));
        })
        .catch(() => {
          const fallback = buildCartParamGroups(null, item);
          setGroupsByKey((prev) => ({ ...prev, [key]: fallback }));
        })
        .finally(() => {
          setLoadingByKey((prev) => ({ ...prev, [key]: false }));
        });
    }
  };

  const parsedInput = parseFloat(discountInput);
  const showWarn =
    discountOpen &&
    discountInput.trim() !== '' &&
    (!Number.isFinite(parsedInput) || parsedInput <= 0 || parsedInput >= summary.original - 1e-6);

  const handleDiscountChange = (val) => {
    setDiscountInput(val);
    const num = parseFloat(val);
    if (Number.isFinite(num) && num > 0 && num < summary.original - 1e-6) {
      setManualDiscount(num);
    } else {
      setManualDiscount(null);
    }
  };

  const handleCopyList = async () => {
    const lines = [
      `AVMLabs GCC — ${country.locationLabel} (${country.locationCode})`,
      '',
      ...selectedPackages.map((p, i) => `${i + 1}. ${p.name} (${p.testCount || 1} params) — ${money(p.b2c)}`),
      ...selectedTests.map(
        (t, i) => `${selectedPackages.length + i + 1}. ${t.name} [${t.displayCode}] — ${money(t.b2c)}`
      ),
      '',
      summary.isDiscounted
        ? `Original Total: ${money(summary.original)}\nDiscounted Price: ${money(summary.finalPrice)}`
        : `Total: ${money(summary.finalPrice)}`,
    ];
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      showToast('Profile copied to clipboard');
    } catch {
      showToast('Could not copy automatically — use Print/Share');
    }
  };

  const handlePrint = () => {
    savePrintPayload(summary);
    setCartOpen(false);
    navigate('/print-profile');
  };

  const renderCartItem = (item, isPkg) => {
    const key = isPkg ? item.id : `T_${item.code}`;
    const count = isPkg ? item.testCount || item.paramCount || 1 : item.paramCount || 1;
    const isExpanded = Boolean(expandedItems[key]);
    const isLoadingParams = Boolean(loadingByKey[key]);
    const paramGroups = groupsByKey[key] || [];

    return (
      <div key={key} className="cart-item cart-item--expandable">
        <div className="cart-item__top">
          <button
            type="button"
            className="cart-item__toggle-area"
            aria-expanded={isExpanded}
            onClick={() => toggleExpandParams(key, item)}
          >
            <div className="cart-item__title">
              <span className="cart-item__caret" aria-hidden="true">
                {isExpanded ? '▾' : '▸'}
              </span>
              <span>{item.name}</span>
              <span className={`fr-profile-count cart-item__count-btn${isExpanded ? ' is-open' : ''}`}>
                {count} {count === 1 ? 'test' : 'tests'}
              </span>
            </div>
            <div className="cart-item__meta">
              <span>{item.displayCode}</span> · <span>{isPkg ? item.categoryName : item.processedAt}</span> ·{' '}
              <span>{item.isFasting ? 'Fasting' : 'Non-Fasting'}</span>
            </div>
          </button>

          <div className="cart-item__right">
            <span className="cart-item__price">{money(item.b2c)}</span>
            <button
              type="button"
              className="cart-item__remove"
              aria-label={`Remove ${item.name}`}
              onClick={() => (isPkg ? togglePackage(item.id) : toggleTest(item.code))}
            >
              ✕
            </button>
          </div>
        </div>

        {isExpanded && (
          <div className="cart-item__params">
            {isLoadingParams ? (
              <span className="cart-item__params-loading">Loading included tests &amp; parameters…</span>
            ) : paramGroups.length > 0 ? (
              <div className="cart-item__param-list">
                {paramGroups.map((grp) => (
                  <div key={grp.id} className="cart-item__param-group">
                    {grp.title && (
                      <div className="cart-item__param-group-head">
                        <span>{grp.title}</span>
                        <span className="cart-item__param-group-count">
                          {grp.count} {grp.count === 1 ? 'test' : 'tests'}
                        </span>
                      </div>
                    )}
                    {grp.params.map((pName, idx) => (
                      <div key={`${grp.id}-${idx}`} className="cart-item__param-row">
                        <span className="cart-item__param-name">{pName}</span>
                        <span className="cart-item__param-sub">Included in the profile price</span>
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            ) : (
              <span className="cart-item__params-loading">
                Includes {count} {count === 1 ? 'test' : 'tests'}.
              </span>
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <>
      <div className={`cart-overlay${cartOpen ? ' open' : ''}`} onClick={() => setCartOpen(false)} />
      <aside
        className={`cart-drawer${cartOpen ? ' open' : ''}`}
        role="dialog"
        aria-label="My Profile"
        aria-hidden={!cartOpen}
      >
        <div className="cart-head">
          <div className="cart-head__left">
            <div>
              <h3>My Profile</h3>
              <p className="sub">
                {summary.totalParams} {summary.totalParams === 1 ? 'test' : 'tests'} selected
              </p>
            </div>
            <label
              className="customer-view-toggle customer-view-toggle--compact"
              title="Clean customer view for sharing"
            >
              <span className="switch">
                <input
                  type="checkbox"
                  checked={customerCopy}
                  onChange={(e) => setCustomerCopy(e.target.checked)}
                />
                <span className="track" />
              </span>
              <span className="customer-view-toggle__text">Customer copy</span>
            </label>
          </div>
          <button type="button" className="cart-close" aria-label="Close" onClick={() => setCartOpen(false)}>
            ✕
          </button>
        </div>

        <div className="cart-body">
          {summary.itemCount === 0 ? (
            <p className="cart-empty">
              Your profile is empty. Add tests or ready-made profiles from the rate card.
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {selectedPackages.map((pkg) => renderCartItem(pkg, true))}
              {selectedTests.map((t) => renderCartItem(t, false))}
            </div>
          )}
        </div>

        <div className="cart-foot">
          {summary.itemCount > 0 && (
            <>
              <div className="cart-foot__summary">
                <div className="cart-totals">
                  <div className="ct-row">
                    <span>Total Tests / Parameters</span>
                    <span>{summary.totalParams}</span>
                  </div>
                  {!customerCopy && (
                    <div className="ct-row">
                      <span>B2B</span>
                      <span>{money(summary.b2bTotal)}</span>
                    </div>
                  )}
                  <div className="ct-row">
                    <span>{summary.isDiscounted ? 'B2C (Original)' : 'Total Price (B2C)'}</span>
                    <span className={summary.isDiscounted ? 'ct-amount--struck' : undefined}>
                      {money(summary.original)}
                    </span>
                  </div>
                  {summary.isDiscounted && (
                    <div className="ct-row ct-row--customer-discount">
                      <span>Discounted Price</span>
                      <span>{money(summary.finalPrice)}</span>
                    </div>
                  )}
                  {!customerCopy && (
                    <div className="ct-row ct-row--pcclm">
                      <span>{summary.isDiscounted ? 'Your PCCLM (After Discount)' : 'Your PCCLM'}</span>
                      <span>{money(summary.pcclm)}</span>
                    </div>
                  )}
                </div>

                {!customerCopy && (
                  <div className="discount-margin-row">
                    {!discountOpen ? (
                      <div className="discount-toggle-wrap">
                        <button
                          type="button"
                          className="discount-link-btn"
                          onClick={() => setDiscountOpen(true)}
                        >
                          <svg
                            viewBox="0 0 24 24"
                            width="13"
                            height="13"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                          >
                            <line x1="12" y1="5" x2="12" y2="19" />
                            <line x1="5" y1="12" x2="19" y2="12" />
                          </svg>
                          <span>Apply Discount</span>
                        </button>
                      </div>
                    ) : (
                      <div className="discount-editor" style={{ width: '100%' }}>
                        <div className="discount-editor__header">
                          <label className="discount-editor__label" htmlFor="discountedPriceInput">
                            Discounted Price ({country.currency})
                          </label>
                          <button
                            type="button"
                            className="discount-editor__cancel"
                            aria-label="Cancel discount"
                            onClick={() => {
                              setDiscountOpen(false);
                              setDiscountInput('');
                              setManualDiscount(null);
                            }}
                          >
                            ✕
                          </button>
                        </div>
                        <div className="discount-editor__row">
                          <span className="discount-editor__currency" aria-hidden="true">
                            {country.currency}
                          </span>
                          <input
                            type="number"
                            inputMode="decimal"
                            min="0"
                            step={country.decimals >= 3 ? '0.1' : '1'}
                            id="discountedPriceInput"
                            className={`discount-editor__input${showWarn ? ' is-invalid' : ''}`}
                            value={discountInput}
                            placeholder="0"
                            onChange={(e) => handleDiscountChange(e.target.value)}
                          />
                          {discountInput !== '' && (
                            <button
                              type="button"
                              className="discount-editor__clear"
                              aria-label="Clear discounted price"
                              onClick={() => {
                                setDiscountInput('');
                                setManualDiscount(null);
                              }}
                            >
                              ✕
                            </button>
                          )}
                        </div>
                        {showWarn && (
                          <p className="discount-editor__hint" role="alert">
                            Should be lower than the discounted B2C
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                )}

                <div className="price-box">
                  {summary.isDiscounted && (
                    <div className="price-box__original-row">
                      <span className="price-box__original-label">Original</span>
                      <span className="price-box__original-amount">{money(summary.original)}</span>
                    </div>
                  )}
                  <div className="price-box__main-row">
                    <span className="price-box__label">
                      {summary.isDiscounted ? 'Patient Price' : 'Total'}
                    </span>
                    <span className="price-box__amount">{money(summary.finalPrice)}</span>
                  </div>
                </div>
              </div>

              <div className="cart-actions" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                <button type="button" className="btn btn--outline btn--sm" onClick={handleCopyList}>
                  <span>Copy List</span>
                </button>
                <button type="button" className="btn btn--navy btn--sm" onClick={handlePrint}>
                  <span>Print / Share</span>
                </button>
              </div>
              <button type="button" className="cart-clear" onClick={clearCart}>
                Clear all
              </button>
            </>
          )}
        </div>
      </aside>
    </>
  );
}
