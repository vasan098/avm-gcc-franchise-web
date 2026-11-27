import React from 'react';
import { Link } from 'react-router-dom';

const ROWS = [
  ['01 · Model', <><strong>Deep Disruption</strong></>, 'Just a Disruption'],
  ['02 · Pricing', <><strong>25% lower in cost</strong> than 1.0 in both B2B and B2C rates</>, 'Higher rates in both B2B and B2C'],
  ['03 · Era', <>Started in the <strong>AI era</strong></>, 'Started in the non-internet era'],
  ['04 · Clinical Focus', <>Focused on <strong>Diabetes</strong></>, 'Focused on Thyroid'],
  ['05 · Philosophy', <>About <strong>Leadership</strong></>, 'About just Ownership'],
  ['06 · Test Menu', <>Has a <strong>1,500+ test menu</strong></>, 'Had just 200 tests'],
  ['07 · Footprint', <>A <strong>Global play</strong></>, 'A National play'],
  ['08 · Entry Barrier', <>Has <strong>no franchisee fee</strong></>, 'Had a franchisee fee'],
];

export default function AvmPage() {
  return (
    <>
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

            {ROWS.map(([dim, v2, v1]) => (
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
    </>
  );
}
