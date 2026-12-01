import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { calculateCartSummary } from '../utils/calculations';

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
  const [discountOpen, setDiscountOpen] = useState(false);
  const [discountInput, setDiscountInput] = useState(manualDiscount ? String(manualDiscount) : '');

  useEffect(() => {
    setDiscountInput(manualDiscount ? String(manualDiscount) : '');
    if (!manualDiscount) setDiscountOpen(false);
  }, [manualDiscount, country.code]);

  useEffect(() => {
    if (!cartOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setCartOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [cartOpen, setCartOpen]);

  const summary = calculateCartSummary(selectedTests, selectedPackages, manualDiscount);
  const parsedInput = parseFloat(discountInput);
  const showWarn =
    discountOpen &&
    discountInput !== '' &&
    (!Number.isFinite(parsedInput) || parsedInput <= 0 || parsedInput >= summary.original);

  const handleDiscountChange = (val) => {
    setDiscountInput(val);
    const num = parseFloat(val);
    if (Number.isFinite(num) && num > 0 && num < summary.original) {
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
                {summary.itemCount} {summary.itemCount === 1 ? 'item' : 'items'} selected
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
              {selectedPackages.map((pkg) => (
                <div key={pkg.id} className="cart-item">
                  <div className="cart-item__info">
                    <div className="cart-item__title">
                      <span>{pkg.name}</span>
                      <span className="fr-profile-count" style={{ marginLeft: 6 }}>
                        {pkg.testCount || 1}
                      </span>
                    </div>
                    <div className="cart-item__meta">
                      <span>{pkg.displayCode}</span> · <span>{pkg.categoryName}</span> ·{' '}
                      <span>{pkg.isFasting ? 'Fasting' : 'Non-Fasting'}</span>
                    </div>
                  </div>
                  <div className="cart-item__right">
                    <span className="cart-item__price">{money(pkg.b2c)}</span>
                    <button
                      type="button"
                      className="cart-item__remove"
                      aria-label={`Remove ${pkg.name}`}
                      onClick={() => togglePackage(pkg.id)}
                    >
                      ✕
                    </button>
                  </div>
                </div>
              ))}

              {selectedTests.map((t) => (
                <div key={t.code} className="cart-item">
                  <div className="cart-item__info">
                    <div className="cart-item__title">{t.name}</div>
                    <div className="cart-item__meta">
                      <span>{t.displayCode}</span> · <span>{t.processedAt}</span> ·{' '}
                      <span>{t.isFasting ? 'Fasting' : 'Non-Fasting'}</span>
                    </div>
                  </div>
                  <div className="cart-item__right">
                    <span className="cart-item__price">{money(t.b2c)}</span>
                    <button
                      type="button"
                      className="cart-item__remove"
                      aria-label={`Remove ${t.name}`}
                      onClick={() => toggleTest(t.code)}
                    >
                      ✕
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="cart-foot">
          {summary.itemCount > 0 && (
            <>
              <div className="cart-foot__summary">
                <div className="cart-totals">
                  <div className="ct-row">
                    <span>Total Parameters</span>
                    <span>{summary.totalParams}</span>
                  </div>
                  <div className="ct-row">
                    <span>{summary.isDiscounted ? 'Original Total' : 'Total Price'}</span>
                    <span>{money(summary.original)}</span>
                  </div>
                  {summary.isDiscounted && (
                    <div className="ct-row ct-row--customer-discount">
                      <span>Discounted Price</span>
                      <span>{money(summary.finalPrice)}</span>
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
                            className="discount-editor__input"
                            value={discountInput}
                            placeholder="0"
                            onChange={(e) => handleDiscountChange(e.target.value)}
                          />
                        </div>
                        {showWarn && (
                          <p className="discount-editor__hint">
                            Enter an amount lower than {money(summary.original)}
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
