import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { COUNTRIES, STORAGE_KEYS } from '../config/countries';
import { formatMoney } from '../utils/formatters';
import { useApp } from '../context/AppContext';
import '../styles/print-scoped.css';

function readBranding() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.PARTNER_BRANDING);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function readPrintPayload() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.PRINT_PAYLOAD);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function initialsFor(name) {
  return String(name || '')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0] || '')
    .join('')
    .toUpperCase();
}

export default function PrintProfilePage() {
  const { country, selectedTests, selectedPackages, manualDiscount } = useApp();
  const navigate = useNavigate();

  const payload = useMemo(() => {
    const saved = readPrintPayload();
    if (saved && Array.isArray(saved.items) && saved.items.length > 0) return saved;
    const liveItems = [
      ...selectedPackages.map((p) => ({
        code: p.displayCode || p.code,
        name: p.name,
        isProfile: true,
        paramCount: p.testCount || 1,
        isFasting: p.isFasting,
        price: p.b2c,
      })),
      ...selectedTests.map((t) => ({
        code: t.displayCode || t.code,
        name: t.name,
        isProfile: false,
        paramCount: t.paramCount || 1,
        isFasting: t.isFasting,
        price: t.b2c,
      })),
    ];
    const originalTotal = liveItems.reduce((s, x) => s + (Number(x.price) || 0), 0);
    const hasDisc = typeof manualDiscount === 'number' && manualDiscount > 0 && manualDiscount < originalTotal;
    return {
      countryCode: country.code,
      locationCode: country.locationCode,
      locationLabel: country.locationLabel,
      currency: country.currency,
      decimals: country.decimals,
      generatedAt: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
      items: liveItems,
      originalTotal,
      finalPrice: hasDisc ? manualDiscount : originalTotal,
      isDiscounted: hasDisc,
      hasFasting: liveItems.some((i) => i.isFasting),
    };
  }, [country, selectedPackages, selectedTests, manualDiscount]);

  const targetCountry = COUNTRIES[payload.countryCode] || country;
  const fmt = (val) => formatMoney(val, targetCountry, true);

  const [branding, setBranding] = useState(() => readBranding());
  const [modalOpen, setModalOpen] = useState(false);
  const [draftName, setDraftName] = useState('');
  const [draftPhone, setDraftPhone] = useState('');
  const [draftAddress, setDraftAddress] = useState('');
  const [draftLogo, setDraftLogo] = useState(null);

  const openModal = () => {
    setDraftName(branding?.name || '');
    setDraftPhone(branding?.phone || '');
    setDraftAddress(branding?.address || '');
    setDraftLogo(branding?.logo || null);
    setModalOpen(true);
  };

  const handleLogoFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setDraftLogo(reader.result);
    reader.readAsDataURL(file);
  };

  const saveBranding = () => {
    const next = {
      logo: draftLogo,
      name: draftName.trim(),
      phone: draftPhone.trim(),
      address: draftAddress.trim(),
    };
    if (!next.logo && !next.name && !next.phone && !next.address) {
      localStorage.removeItem(STORAGE_KEYS.PARTNER_BRANDING);
      setBranding(null);
    } else {
      localStorage.setItem(STORAGE_KEYS.PARTNER_BRANDING, JSON.stringify(next));
      setBranding(next);
    }
    setModalOpen(false);
  };

  const removeBranding = () => {
    localStorage.removeItem(STORAGE_KEYS.PARTNER_BRANDING);
    setBranding(null);
    setModalOpen(false);
  };

  const hasBranding = Boolean(branding && (branding.name || branding.logo));
  const footBrandText = [branding?.name, branding?.phone, branding?.address].filter(Boolean).join(' · ');

  return (
    <div className="print-page-root">
      <div className="sheet" id="sheet">
        <header className="letterhead">
          {hasBranding ? (
            <div className="letterhead__brand">
              {branding.logo ? (
                <img className="letterhead__logo" src={branding.logo} alt={branding.name || 'Logo'} />
              ) : (
                <div className="letterhead__logo-fallback">{initialsFor(branding.name) || '—'}</div>
              )}
              <div>
                <p className="letterhead__name">{branding.name}</p>
                <p className="letterhead__tag">
                  {branding.phone && <span className="letterhead__tag-line">📞 {branding.phone}</span>}
                  {branding.address && <span className="letterhead__tag-line">📍 {branding.address}</span>}
                </p>
              </div>
            </div>
          ) : (
            <div className="letterhead__brand">
              <img className="letterhead__logo" src="/assets/images/avm-logo.png" alt="AVMLabs" />
              <div>
                <p className="letterhead__name">AVMLabs GCC</p>
                <p className="letterhead__tag">
                  <span className="letterhead__tag-line">
                    {payload.locationLabel} ({payload.locationCode})
                  </span>
                </p>
              </div>
            </div>
          )}

          <div className="letterhead__doc">
            <p className="letterhead__title">Health Profile</p>
            <p className="letterhead__meta">
              Generated <b>{payload.generatedAt}</b>
            </p>
          </div>
        </header>

        {payload.items.length > 0 ? (
          <div>
            <table>
              <colgroup>
                <col className="c-sr" />
                <col className="c-name" />
                <col className="c-price" />
              </colgroup>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Test / Profile</th>
                  <th className="num">Price ({targetCountry.currency})</th>
                </tr>
              </thead>
              <tbody>
                {payload.items.map((it, i) => (
                  <tr key={`${it.code}-${i}`}>
                    <td>{i + 1}</td>
                    <td>
                      <strong>{it.name}</strong>
                      <div style={{ fontSize: 11, color: '#64748B', marginTop: 2 }}>
                        {it.code} · {it.paramCount || 1} {it.paramCount === 1 ? 'parameter' : 'parameters'} ·{' '}
                        {it.isFasting ? 'Fasting required' : 'Non-fasting'}
                      </div>
                    </td>
                    <td className="num">{fmt(it.price)}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="total-card">
              <div className="total-card__line">
                <span>{payload.isDiscounted ? 'Original Total' : 'Total'}</span>
                <b>{fmt(payload.originalTotal)}</b>
              </div>
              {payload.isDiscounted && (
                <div className="total-card__line total-card__line--highlight">
                  <span>Discounted Price</span>
                  <b>{fmt(payload.finalPrice)}</b>
                </div>
              )}
            </div>

            {payload.hasFasting && (
              <div className="fasting-note">
                <span className="fasting-note__icon" aria-hidden="true">⏱</span>
                <span className="fasting-note__text">
                  One or more selected tests require 8–12 hours of overnight fasting (plain water is permitted).
                </span>
              </div>
            )}
          </div>
        ) : (
          <div className="empty">
            <h2>No tests in this profile</h2>
            <p>Add tests or profiles from the rate card first, then open Print/Share again.</p>
          </div>
        )}

        <footer className="foot">
          <p>
            <span className="foot__icon" aria-hidden="true">ℹ</span> Rates in {targetCountry.currency} (
            {payload.locationLabel}). Indicative rate card, not a medical prescription — please confirm fasting and
            sample requirements at the time of collection.
          </p>
          {footBrandText && <p className="foot__brand">{footBrandText}</p>}
        </footer>
      </div>

      <div className="toolbar no-print">
        <span className="toolbar__note">Customer copy — test name &amp; price only</span>
        <div className="toolbar__actions">
          <button type="button" onClick={openModal}>
            🏷 Branding
          </button>
          <button type="button" onClick={() => navigate('/')}>
            ← Back
          </button>
          <button type="button" className="primary" onClick={() => window.print()}>
            🖨 Print / Save PDF
          </button>
        </div>
      </div>

      {modalOpen && (
        <>
          <div className="branding-overlay open no-print" onClick={() => setModalOpen(false)} />
          <div className="branding-modal no-print" role="dialog" aria-label="Your branding">
            <div className="branding-modal__head">
              <h3>Your branding</h3>
              <p>
                Shown on this printed profile instead of AVMLabs — saved on this device so it is ready every time you
                print one for a customer.
              </p>
            </div>
            <div className="branding-modal__body">
              <label className="branding-field">
                <span>Logo</span>
                <div className="branding-logo-row">
                  <div
                    className="branding-logo-preview"
                    style={draftLogo ? { backgroundImage: `url(${draftLogo})` } : undefined}
                  >
                    {!draftLogo && 'No logo'}
                  </div>
                  <div>
                    <input type="file" accept="image/*" onChange={handleLogoFile} />
                    {draftLogo && (
                      <button
                        type="button"
                        className="branding-logo-clear"
                        onClick={() => setDraftLogo(null)}
                      >
                        Remove logo
                      </button>
                    )}
                  </div>
                </div>
              </label>

              <label className="branding-field">
                <span>Clinic / Business Name</span>
                <input
                  type="text"
                  value={draftName}
                  onChange={(e) => setDraftName(e.target.value)}
                  placeholder="e.g. Sunrise Diagnostics"
                />
              </label>
              <label className="branding-field">
                <span>Phone Number</span>
                <input
                  type="text"
                  value={draftPhone}
                  onChange={(e) => setDraftPhone(e.target.value)}
                  placeholder="e.g. +971 50 123 4567"
                />
              </label>
              <label className="branding-field">
                <span>Address</span>
                <textarea
                  rows={2}
                  value={draftAddress}
                  onChange={(e) => setDraftAddress(e.target.value)}
                  placeholder="e.g. Office 204, Al Barsha, Dubai"
                />
              </label>
            </div>
            <div className="branding-modal__actions">
              <button type="button" className="branding-btn-text" onClick={removeBranding}>
                Remove branding
              </button>
              <div className="branding-modal__actions-right">
                <button type="button" onClick={() => setModalOpen(false)}>
                  Cancel
                </button>
                <button type="button" className="primary" onClick={saveBranding}>
                  Save branding
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
