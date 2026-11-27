import React from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { formatSarcFine } from '../utils/formatters';

const QC_ROWS = [
  ['01', '2', 400],
  ['02', '4', 200],
  ['03', '8', 100],
  ['04', '16', 50],
  ['05', '32', 25],
  ['06', '64', 13],
  ['07', '128', 6],
  ['08', '256', 3],
];

const REAGENT_ROWS = [
  ['01', '100', 80],
  ['02', '200', 72],
  ['03', '400', 65],
  ['04', '800', 58],
  ['05', '1,600', 52],
  ['06', '3,200', 47],
  ['07', '6,400', 43],
  ['08', '12,800', 38],
  ['09', '25,600', 34],
  ['10', '51,200', 31],
];

const LOGISTICS_ROWS = [
  ['01', '5', 800],
  ['02', '10', 400],
  ['03', '20', 200],
  ['04', '40', 100],
  ['05', '80', 50],
  ['06', '160', 25],
  ['07', '320', 13],
  ['08', '640', 6],
];

const UTILIZATION_ROWS = [
  ['1 hr', 100, 100, 50, '-50%', 'neg'],
  ['2 hrs', 94, 100, 48, '-42%', 'neg'],
  ['4 hrs', 83, 100, 43, '-26%', 'neg'],
  ['6 hrs', 73, 100, 39, '-12%', 'neg'],
  ['8 hrs', 65, 100, 35, '0%', 'zero'],
  ['10 hrs', 57, 100, 32, '+11%', 'pos'],
  ['12 hrs', 51, 100, 28, '+21%', 'pos'],
  ['14 hrs', 45, 100, 26, '+30%', 'pos'],
  ['16 hrs', 40, 100, 23, '+37%', 'pos'],
];

export default function SarcPage() {
  const { country } = useApp();

  return (
    <>
      <section className="ax-page-hero">
        <div className="wrap">
          <div className="ax-page-hero__single reveal in">
            <span className="ax-eyebrow">The Mathematics of Scale · Services At Reagent Cost</span>
            <h1>
              Cost per test falls <span className="ax-serif">as volume rises.</span>
            </h1>
            <p className="ax-page-hero__lead">
              The same mathematical curve governs Quality Control, reagent procurement, and cold-chain air logistics —
              pooling higher specimen volume through one centralized automated base compresses fixed overhead per test.
              All tables below are dynamically converted to <b>{country.currency}</b>.
            </p>
          </div>
        </div>
      </section>

      <section className="ax-section" id="cost-tables">
        <div className="wrap">
          <div className="ax-sarc-trio">
            <article className="ax-sarc-card reveal in">
              <div className="ax-sarc-card__head">
                <span className="ax-sarc-card__tag">#Velunomics 01 · #ScaleHiKhelHai</span>
                <h2 className="ax-sarc-card__title">QC Cost per Test</h2>
                <p className="SARC-chapter__desc">At $10 fixed QC cost per day</p>
              </div>
              <div className="ax-sarc-table-wrap">
                <table className="ax-sarc-table">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Tests / Day</th>
                      <th>{country.currency}/ TEST</th>
                    </tr>
                  </thead>
                  <tbody>
                    {QC_ROWS.map(([idx, vol, inr]) => (
                      <tr key={idx}>
                        <td>{idx}</td>
                        <td>{vol}</td>
                        <td title={`₹${inr} in AVMLabs India`}>{formatSarcFine(inr, country)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="ax-sarc-card__foot">3-Level IQC &amp; EQC (Accreditations)</div>
            </article>

            <article className="ax-sarc-card ax-sarc-card--jade reveal in">
              <div className="ax-sarc-card__head">
                <span className="ax-sarc-card__tag">#Velunomics 02 · #ScaleHiKhelHai</span>
                <h2 className="ax-sarc-card__title">Reagent Cost per Test</h2>
                <p className="SARC-chapter__desc">In {country.currency}/ Test volume slab</p>
              </div>
              <div className="ax-sarc-table-wrap">
                <table className="ax-sarc-table">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Tests / Month</th>
                      <th>{country.currency}/ REAGENT</th>
                    </tr>
                  </thead>
                  <tbody>
                    {REAGENT_ROWS.map(([idx, vol, inr]) => (
                      <tr key={idx}>
                        <td>{idx}</td>
                        <td>{vol}</td>
                        <td title={`₹${inr} in AVMLabs India`}>{formatSarcFine(inr, country)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="ax-sarc-card__foot">Benchmark for IA / HbA1c / CBC</div>
            </article>

            <article className="ax-sarc-card ax-sarc-card--crimson reveal in">
              <div className="ax-sarc-card__head">
                <span className="ax-sarc-card__tag">#Velunomics 03 · #ScaleHiKhelHai</span>
                <h2 className="ax-sarc-card__title">Logistics Cost per Tube</h2>
                <p className="SARC-chapter__desc">Scale in Aircargo at $50 per day</p>
              </div>
              <div className="ax-sarc-table-wrap">
                <table className="ax-sarc-table">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Tubes</th>
                      <th>{country.currency}/ TUBE</th>
                    </tr>
                  </thead>
                  <tbody>
                    {LOGISTICS_ROWS.map(([idx, vol, inr]) => (
                      <tr key={idx}>
                        <td>{idx}</td>
                        <td>{vol}</td>
                        <td title={`₹${inr} in AVMLabs India`}>{formatSarcFine(inr, country)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="ax-sarc-card__foot">For 10 kgs with Cold Chain</div>
            </article>
          </div>

          <div className="ax-sarc-wide reveal in">
            <div className="ax-sarc-wide__head">
              <div>
                <span className="ax-eyebrow">Analyzer Utilization Synthesis · #ScaleHiKhelHai</span>
                <h2>Services At Reagent Cost (SARC) — Simplified</h2>
                <p>
                  How increasing daily analyzer runtime (HPD) lowers both reagent cost and Per Specimen Overhead (PSO).
                </p>
              </div>
              <span className="ax-currency-chip">
                HPD = <b>Hours / Day</b> Analyzer Running
              </span>
            </div>
            <div className="ax-sarc-table-wrap">
              <table className="ax-sarc-table ax-sarc-table--wide">
                <thead>
                  <tr>
                    <th>HPD</th>
                    <th>Reagent Cost</th>
                    <th>Service Cost</th>
                    <th>PSO (Overhead)</th>
                    <th>% Margin</th>
                  </tr>
                </thead>
                <tbody>
                  {UTILIZATION_ROWS.map(([hpd, reagent, service, pso, pct, tone]) => (
                    <tr key={hpd}>
                      <td>{hpd}</td>
                      <td>{reagent}</td>
                      <td>{service}</td>
                      <td>{pso}</td>
                      <td>
                        <span className={`ax-margin-badge ax-margin-badge--${tone}`}>{pct}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="ax-cta-banner reveal in" style={{ marginTop: 32 }}>
            <div>
              <span className="ax-eyebrow ax-eyebrow--light">SARC In Practice</span>
              <h2>See SARC pricing live on the GCC Rate Card</h2>
              <p>
                Every test on our rate list already reflects centralized automated scale — browse the catalog or
                assemble a custom profile.
              </p>
              <p className="ax-cta-banner__note">TAT — 90% of tests reported next morning across 90% of cities</p>
            </div>
            <div className="ax-cta-banner__actions">
              <Link to="/#ratelist" className="ax-btn ax-btn--white">
                Browse Rate Card →
              </Link>
              <Link to="/pcclm" className="ax-btn ax-btn--ghost-light">
                What is PCCLM?
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
