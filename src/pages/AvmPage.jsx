import React from 'react';
import { Link } from 'react-router-dom';

const DESKTOP_ROWS = [
  ['01 · Model', <><strong>Deep Disruption</strong></>, 'Just a Disruption'],
  ['02 · Pricing', <><strong>25% lower in cost</strong> than 1.0 in both B2B and B2C rates</>, 'Higher rates in both B2B and B2C'],
  ['03 · Era', <>Started in the <strong>AI era</strong></>, 'Started in the non-internet era'],
  ['04 · Clinical Focus', <>Focused on <strong>Diabetes</strong></>, 'Focused on Thyroid'],
  ['05 · Philosophy', <>About <strong>Leadership</strong></>, 'About just Ownership'],
  ['06 · Test Menu', <>Has a <strong>1,500+ test menu</strong></>, 'Had just 200 tests'],
  ['07 · Footprint', <>A <strong>Global play</strong></>, 'A National play'],
  ['08 · Entry Barrier', <>Has <strong>no franchisee fee</strong></>, 'Had a franchisee fee'],
];

const MOBILE_ROWS = [
  ['01 · Model', 'Just a disruption', 'Deep disruption'],
  ['02 · Pricing', 'Higher B2B and B2C rates', '25% lower in cost'],
  ['03 · Era', 'Non-internet era', 'Started in the AI era'],
  ['04 · Clinical Focus', 'Focused on thyroid', 'Focused on diabetes'],
  ['05 · Philosophy', 'About just ownership', 'About leadership'],
  ['06 · Test Menu', 'Just 200 tests', '1,500+ test menu'],
  ['07 · Footprint', 'A national play', 'A global play'],
  ['08 · Entry Barrier', 'Had a franchisee fee', 'No franchisee fee'],
];

export default function AvmPage() {
  return (
    <>
      {/* Desktop view (preserved original 3-column comparison) */}
      <div className="avm-desktop-view">
        <section className="ax-page-hero">
          <div className="wrap">
            <div className="ax-page-hero__single reveal in">
              <span className="ax-eyebrow">Generational Architecture · Evolution</span>
              <h1>
                The leap from AVM 1.0 to <span className="ax-serif">AVM 2.0 (AVMLabs).</span>
              </h1>
              <p className="ax-page-hero__lead">
                A side-by-side specification of how modern diagnostic scale, AI-era automation, deeper test menus, and
                zero-fee global franchising redefine clinical chemistry across the Gulf.
              </p>
            </div>
          </div>
        </section>

        <section className="ax-section" id="compare">
          <div className="wrap">
            <div className="ax-spec-table-wrap reveal in">
              <div className="ax-spec-row ax-spec-row--head">
                <div className="ax-spec-cell ax-spec-cell--dim">Dimension</div>
                <div className="ax-spec-cell ax-spec-cell--v2">AVM 2.0 (AVMLabs)</div>
                <div className="ax-spec-cell ax-spec-cell--v1">AVM 1.0 (Legacy)</div>
              </div>

              {DESKTOP_ROWS.map(([dim, v2, v1]) => (
                <div key={dim} className="ax-spec-row">
                  <div className="ax-spec-cell ax-spec-cell--dim">{dim}</div>
                  <div className="ax-spec-cell ax-spec-cell--v2">
                    <span className="ax-spec-dot ax-spec-dot--v2">2.0</span>
                    <span>{v2}</span>
                  </div>
                  <div className="ax-spec-cell ax-spec-cell--v1">
                    <span className="ax-spec-dot ax-spec-dot--v1">1.0</span>
                    <span>{v1}</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="ax-editorial-quote reveal in">
              <blockquote>
                “Let’s build the <strong>Uberisation of Clinical Chemistry</strong> together to make the world healthier.”
              </blockquote>
              <div className="ax-editorial-quote__sign">
                <span className="ax-editorial-quote__author">AVM 2.0 Global Vision · GCC Expansion</span>
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                  <Link to="/franchise" className="ax-btn ax-btn--outline">
                    Franchise Benefits
                  </Link>
                  <Link to="/#ratelist" className="ax-btn ax-btn--primary">
                    Inspect Rate Card →
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Mobile view (matches reference mockup) */}
      <div className="avm-mobile-view">
        <section className="avm-m-hero">
          <div className="avm-m-wrap">
            <span className="avm-m-eyebrow">AVM 1.0 → 2.0</span>
            <h1 className="avm-m-hero__title">
              From <span className="avm-m-hero__muted">just a disruption</span> to{' '}
              <span className="avm-m-hero__accent">deep disruption</span>
            </h1>
            <p className="avm-m-hero__lead">
              Eight ways AVM Labs moved clinical chemistry forward.
            </p>
          </div>
        </section>

        <section className="avm-m-body">
          <div className="avm-m-wrap">
            <div className="avm-m-stats">
              <div className="avm-m-stat-card">
                <div className="avm-m-stat-card__num">-25%</div>
                <div className="avm-m-stat-card__label">cost in B2B and B2C rates</div>
                <div className="avm-m-stat-card__sub">vs higher 1.0 rates</div>
              </div>
              <div className="avm-m-stat-card">
                <div className="avm-m-stat-card__num">1,500+</div>
                <div className="avm-m-stat-card__label">tests on the menu</div>
                <div className="avm-m-stat-card__sub">vs just 200 in 1.0</div>
              </div>
            </div>

            <div className="avm-m-col-headers">
              <div className="avm-m-col-pill avm-m-col-pill--v1">AVM 1.0 · LEGACY</div>
              <div className="avm-m-col-pill avm-m-col-pill--v2">AVM 2.0 · AVMLABS</div>
            </div>

            <div className="avm-m-list">
              {MOBILE_ROWS.map(([dim, v1, v2]) => (
                <article key={dim} className="avm-m-card">
                  <div className="avm-m-card__dim">{dim}</div>
                  <div className="avm-m-card__grid">
                    <div className="avm-m-tile avm-m-tile--v1">
                      <span className="avm-m-badge avm-m-badge--v1">1.0</span>
                      <span className="avm-m-tile__text">{v1}</span>
                    </div>
                    <div className="avm-m-tile avm-m-tile--v2">
                      <span className="avm-m-badge avm-m-badge--v2">2.0</span>
                      <span className="avm-m-tile__text">{v2}</span>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            <div className="avm-m-quote">
              <blockquote>
                “Let’s build the <strong>Uberisation of Clinical Chemistry</strong> together to make the world healthier.”
              </blockquote>
              <div className="avm-m-quote__author">AVM Labs · GCC Desk</div>
            </div>

            <Link to="/franchise" className="avm-m-cta">
              Become a franchise partner
            </Link>
          </div>
        </section>
      </div>
    </>
  );
}
