import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { COUNTRIES, COUNTRY_ORDER } from '../config/countries';
import { useApp } from '../context/AppContext';
import RateCard from '../components/RateCard';
import RegistrationForm from '../components/RegistrationForm';
import CountryFlag from '../components/CountryFlag';

export default function HomePage() {
  const {
    countryKey,
    country,
    setCountryKey,
    catalog,
    catalogLoading,
    setLabFilter,
    setViewMode,
    setCurrentPage,
  } = useApp();

  const stats = useMemo(() => {
    if (!catalog) return { lpl: '—', crl: '—', ost: '—', tests: '—', totalProfiles: '—', total: '—' };
    const allItems = [...catalog.packages, ...catalog.tests];
    let lpl = 0;
    let crlOnly = 0;
    let ost = 0;
    allItems.forEach((it) => {
      if (it.processedAt === 'CRL') crlOnly += 1;
      else if (it.processedAt === 'OST') ost += 1;
      else lpl += 1;
    });
    return {
      lpl,
      crl: lpl + crlOnly,
      ost,
      tests: catalog.tests.length,
      totalProfiles: catalog.packages.length,
      total: allItems.length,
    };
  }, [catalog]);

  const jumpToCategory = (lab) => (e) => {
    e.preventDefault();
    setLabFilter(lab);
    setViewMode('all');
    setCurrentPage(1);
    const el = document.getElementById('ratelist');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const tierCards = [
    {
      lab: 'LPL',
      cls: 'ax-tier-tile--lpl',
      code: 'LPL · LOCAL LAB',
      name: 'Local Processing Lab',
      meta: 'Routine chemistry, hematology & same-day panels',
      primary: stats.lpl,
      primaryLbl: 'Tests & Profiles',
    },
    {
      lab: 'CRL',
      cls: 'ax-tier-tile--crl',
      code: 'CRL · REFERENCE LAB',
      name: 'Central Reference Lab',
      meta: 'Specialised immunoassays, molecular & wellness panels',
      primary: stats.crl,
      primaryLbl: 'Tests & Profiles',
    },
    {
      lab: 'OST',
      cls: 'ax-tier-tile--lct',
      code: 'OST · OUTSOURCED LAB',
      name: 'Outsourced Specialty Lab',
      meta: 'Super-specialty, esoteric & partner reference tests',
      primary: stats.ost,
      primaryLbl: 'Tests & Profiles',
    },
  ];

  return (
    <>
      <section className="ax-hero" id="top">
        <div className="wrap">
          <div className="ax-hero__top">
            <div>
              <span className="ax-eyebrow">Gulf Countries · B2B Diagnostic Network</span>
              <h1 className="ax-hero__title">
                Services at reagent cost, <span className="ax-serif">transparently priced</span> across the Gulf.
              </h1>
              <p className="ax-hero__lead">
                One unified diagnostic ledger for clinics, laboratories, and hospitals across the{' '}
                <span className={country.code === 'AE' ? 'ax-hero-country-active' : undefined}>UAE</span>,{' '}
                <span className={country.countryGroup === 'SA' ? 'ax-hero-country-active' : undefined}>Saudi Arabia</span>,{' '}
                <span className={country.code === 'BH' ? 'ax-hero-country-active' : undefined}>Bahrain</span>, and{' '}
                <span className={country.code === 'OM' ? 'ax-hero-country-active' : undefined}>Oman</span>, featuring
                live tests, ready-made clinical profiles, and instant pricing in <b>{country.currency}</b>.
              </p>
              <div className="ax-hero__ctas">
                <a href="#ratelist" className="ax-btn ax-btn--primary">
                  Open Rate Card ↓
                </a>
                <a href="#register" className="ax-btn ax-btn--outline">
                  Partner Registration
                </a>
              </div>
              <div className="ax-hero__specs">
                <span className="ax-hero__spec">
                  <span className="ax-hero__dot" />
                  <b>CAP / NABL</b> Accredited Processing
                </span>
                <span className="ax-hero__spec">
                  <span className="ax-hero__dot" />
                  <b>5 Live GCC Hubs</b> · Real-Time API
                </span>
                <span className="ax-hero__spec">
                  <span className="ax-hero__dot" />
                  <b>Zero</b> Franchisee Fee
                </span>
              </div>
            </div>

            <div className="ax-market-panel" id="countries">
              <div className="ax-market-panel__head">
                <span className="ax-market-panel__title">
                  <span className="ax-market-panel__live" />
                  Select Live GCC Location
                </span>
                <span className="ax-market-panel__active">
                  {country.short} · {country.currency}
                </span>
              </div>

              <div className="ax-market-list">
                {COUNTRY_ORDER.map((key) => {
                  const c = COUNTRIES[key];
                  const isActive = key === countryKey;
                  return (
                    <button
                      key={key}
                      type="button"
                      className={`ax-market-row${isActive ? ' is-active' : ''}`}
                      data-country-card={key}
                      aria-pressed={isActive}
                      onClick={() => setCountryKey(key)}
                    >
                      <span className="ax-market-row__flag" aria-hidden="true">
                        <CountryFlag code={c.countryGroup || c.code} size={28} />
                      </span>
                      <span>
                        <span className="ax-market-row__name">{c.locationLabel} · {c.locationCode}</span>
                        <span className="ax-market-row__cities">{c.subtitle}</span>
                      </span>
                      <span className="ax-market-row__cur">{c.currency}</span>
                    </button>
                  );
                })}
              </div>

              <div className="ax-market-panel__foot">
                <span>Tests, profiles &amp; pricing per hub.</span>
                <strong>5 GCC Hubs</strong>
              </div>
            </div>
          </div>

          <div className="ax-tiers-strip">
            <div className="ax-tiers-strip__head">
              <span className="ax-tiers-strip__label">
                Diagnostic Catalog — Click a category to filter
              </span>
              <div className="ax-tiers-strip__summary">
                <div className="ax-tiers-stats">
                  <span className="ax-tiers-stat">
                    <strong>{catalogLoading ? '…' : stats.totalProfiles}</strong>
                    <small>Profiles</small>
                  </span>
                  <span className="ax-tiers-stat">
                    <strong>{catalogLoading ? '…' : stats.tests}</strong>
                    <small>Tests</small>
                  </span>
                  <span className="ax-tiers-stat ax-tiers-stat--total">
                    <strong>{catalogLoading ? '…' : stats.total}</strong>
                    <small>Total</small>
                  </span>
                </div>
                <a className="ax-tiers-catalog-link" href="#ratelist" onClick={jumpToCategory('ALL')}>
                  Show full catalog →
                </a>
              </div>
            </div>

            <div className="ax-tiers-grid">
              {tierCards.map((card) => (
                <a
                  key={card.lab}
                  href="#ratelist"
                  className={`ax-tier-tile ${card.cls} hero__lab-tier`}
                  onClick={jumpToCategory(card.lab)}
                >
                  <div>
                    <div className="ax-tier-tile__top">
                      <span className="ax-tier-tile__code">{card.code}</span>
                    </div>
                    <span className="ax-tier-tile__name">{card.name}</span>
                    <span className="ax-tier-tile__meta">{card.meta}</span>
                  </div>
                  <div className="ax-tier-tile__metrics">
                    <span className="ax-tier-tile__metric">
                      <b>{catalogLoading ? '…' : card.primary}</b>
                      <small>{card.primaryLbl}</small>
                    </span>
                    <span className="ax-tier-tile__metric">
                      <b>{card.lab}</b>
                      <small>{card.lab === 'OST' ? 'Partner Labs' : card.lab === 'CRL' ? 'LPL + CRL' : 'AVM Labs'}</small>
                    </span>
                    <span className="ax-tier-tile__arrow" aria-hidden="true">
                      →
                    </span>
                  </div>
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>

      <RateCard />

      <section className="ax-section ax-section--white">
        <div className="wrap">
          <div className="ax-bento">
            <div className="ax-bento-spotlight">
              <div>
                <span className="ax-eyebrow ax-eyebrow--light">Franchise Ecosystem · Zero Fee</span>
                <h2>
                  Start as a B2B partner. <span className="ax-serif">Earn the AVMLabs</span> name board.
                </h2>
                <p>
                  Honest, consistent diagnostic partners in the UAE, Saudi Arabia, Bahrain, and Oman can graduate from
                  B2B accounts into full AVMLabs Franchisees — unlocking company-generated leads and Google &amp; Meta
                  visibility with zero franchisee fee.
                </p>
              </div>
              <div className="ax-bento-kpis">
                <div className="ax-bento-kpi">
                  <strong>0 Fee</strong>
                  <span>Franchise joining cost</span>
                </div>
                <div className="ax-bento-kpi">
                  <strong>1,500+</strong>
                  <span>Diagnostic test menu</span>
                </div>
                <div className="ax-bento-kpi">
                  <strong>5 Hubs</strong>
                  <span>Live GCC API desks</span>
                </div>
              </div>
              <div className="ax-bento-actions">
                <Link to="/franchise" className="ax-btn ax-btn--white">
                  Explore Franchise Model
                </Link>
                <Link to="/mfc" className="ax-btn ax-btn--ghost-light">
                  Master Franchisee (MFC) →
                </Link>
              </div>
            </div>

            <div className="ax-steps-stack">
              <div className="ax-step-card">
                <span className="ax-step-card__num">01</span>
                <div>
                  <h3>Inspect live GCC rate cards by city hub</h3>
                  <p>
                    Switch instantaneously between Dubai (DUBL), Riyadh (RIYL), Al Khobar (KHOL), Bahrain (BAHL), and
                    Muscat (MUSL) to inspect official test &amp; profile prices, parameters, and TAT in local currency.
                  </p>
                </div>
              </div>
              <div className="ax-step-card">
                <span className="ax-step-card__num">02</span>
                <div>
                  <h3>Compose custom patient profiles in seconds</h3>
                  <p>
                    Combine standalone tests or ready-made panels in <b>My Profile</b>, enter custom discounted pricing
                    in <b>{country.currency}</b>, and print a branded customer copy with one click.
                  </p>
                </div>
              </div>
              <div className="ax-step-card">
                <span className="ax-step-card__num">03</span>
                <div>
                  <h3>Scale into an accredited GCC franchise</h3>
                  <p>
                    Register your laboratory, clinic, or collection centre below. Build steady volumes and on-time
                    settlements to earn the AVMLabs storefront brand and regional marketing support.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <RegistrationForm />
    </>
  );
}
