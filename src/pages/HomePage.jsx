import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { COUNTRIES, COUNTRY_ORDER } from '../config/countries';
import { useApp } from '../context/AppContext';
import RateCard from '../components/RateCard';
import RegistrationForm from '../components/RegistrationForm';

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
    if (!catalog) return { avm: '—', wellness: '—', tests: '—', totalProfiles: '—', total: '—' };
    const avm = catalog.packages.filter((p) => p.categoryCode === 'AVM').length;
    const wellness = catalog.packages.filter((p) => p.categoryCode !== 'AVM').length;
    const tests = catalog.tests.length;
    return {
      avm,
      wellness,
      tests,
      totalProfiles: catalog.packages.length,
      total: catalog.packages.length + tests,
    };
  }, [catalog]);

  const jumpToCategory = (cat) => (e) => {
    e.preventDefault();
    setLabFilter(cat);
    setCurrentPage(1);
    if (cat === 'TESTS') setViewMode('tests');
    else if (cat === 'AVM' || cat === 'WELLNESS') setViewMode('profiles');
    else setViewMode('all');
    const el = document.getElementById('ratelist');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const tierCards = [
    {
      lab: 'AVM',
      cls: 'ax-tier-tile--lpl',
      code: 'AVM · PROFILES',
      name: 'AVM Profiles',
      meta: 'Signature diabetic & comprehensive panels',
      primary: stats.avm,
      primaryLbl: 'Profiles',
    },
    {
      lab: 'WELLNESS',
      cls: 'ax-tier-tile--crl',
      code: 'WELLNESS · PROFILES',
      name: 'Wellness Profiles',
      meta: 'Preventive, organ & lifestyle packages',
      primary: stats.wellness,
      primaryLbl: 'Profiles',
    },
    {
      lab: 'TESTS',
      cls: 'ax-tier-tile--lct',
      code: 'TESTS · INDIVIDUAL',
      name: 'Individual Tests',
      meta: 'Standalone biomarkers, CBC & components',
      primary: stats.tests,
      primaryLbl: 'Tests',
    },
  ];

  return (
    <>
      <section className="ax-hero" id="top">
        <div className="wrap">
          <div className="ax-hero__top">
            <div>
              <span className="ax-eyebrow">Gulf Cooperation Council · B2B Diagnostic Network</span>
              <h1 className="ax-hero__title">
                Services at reagent cost, <span className="ax-serif">transparently priced</span> across the Gulf.
              </h1>
              <p className="ax-hero__lead">
                One unified diagnostic ledger for clinics, laboratories, and hospitals across the UAE, Saudi Arabia,
                Bahrain, and Oman — featuring live tests, ready-made clinical profiles, and instant pricing in{' '}
                <b>{country.currency}</b>.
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
                  <b>CAP / NABL</b> accredited processing
                </span>
                <span className="ax-hero__spec">
                  <span className="ax-hero__dot" />
                  <b>5 Live GCC Hubs</b> · real-time API
                </span>
                <span className="ax-hero__spec">
                  <span className="ax-hero__dot" />
                  <b>Zero</b> franchisee fee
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
                        {c.flag}
                      </span>
                      <span>
                        <span className="ax-market-row__name">{c.locationLabel}</span>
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
              <span className="ax-tiers-strip__summary">
                <strong>{catalogLoading ? '…' : stats.totalProfiles}</strong> profiles ·{' '}
                <strong>{catalogLoading ? '…' : stats.tests}</strong> tests ·{' '}
                <strong>{catalogLoading ? '…' : stats.total}</strong> total{' '}
                <a href="#ratelist" onClick={jumpToCategory('ALL')}>
                  Show full catalog →
                </a>
              </span>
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
                      <b>LPL</b>
                      <small>AVM Labs</small>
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
