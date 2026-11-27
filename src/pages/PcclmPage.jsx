import React from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';

export default function PcclmPage() {
  const { country, moneyFromInr } = useApp();

  return (
    <>
      <section className="ax-page-hero">
        <div className="wrap">
          <div className="ax-page-hero__single reveal in">
            <span className="ax-eyebrow">Transparent Diagnostic Pricing · Cost Breakdown</span>
            <h1>
              What is <span className="ax-serif">PCCLM?</span>
            </h1>
            <p className="ax-page-hero__lead">
              Understanding the five real-world cost components of collection centre management — the exact difference
              between B2B processing rates and indicative B2C patient pricing on every line of the AVMLabs GCC ledger.
            </p>
          </div>

          <div className="ax-pcclm-equation reveal in">
            <div className="ax-pcclm-formula">
              <span className="ax-pcclm-pill">B2C Patient Rate</span>
              <span>=</span>
              <span className="ax-pcclm-pill">B2B Lab Cost</span>
              <span>+</span>
              <span className="ax-pcclm-pill ax-pcclm-pill--accent">PCCLM Spread</span>
            </div>
            <div className="ax-pcclm-letters">
              <a href="#pillar-p" className="ax-pcclm-chip"><b>P</b> Promotion</a>
              <a href="#pillar-c1" className="ax-pcclm-chip"><b>C</b> Collection</a>
              <a href="#pillar-c2" className="ax-pcclm-chip"><b>C</b> Consumables</a>
              <a href="#pillar-l" className="ax-pcclm-chip"><b>L</b> Logistics</a>
              <a href="#pillar-m" className="ax-pcclm-chip"><b>M</b> Margins</a>
            </div>
          </div>
        </div>
      </section>

      <section className="ax-section">
        <div className="wrap">
          <div className="ax-pcclm-layout">
            <aside className="ax-pcclm-sticky reveal in">
              <span className="ax-eyebrow">Five Cost Pillars</span>
              <h2>Every dirham, riyal &amp; dinar accounted for.</h2>
              <p>
                Every reference figure below is shown in <b>{country.currency}</b> for <b>{country.locationLabel}</b>.
                Instead of hiding operational overheads inside opaque markups, PCCLM spells out each layer plainly.
              </p>
              <nav className="ax-pcclm-index" aria-label="PCCLM Components">
                <a href="#pillar-p">Promotion <span>01 · P</span></a>
                <a href="#pillar-c1">Collection <span>02 · C</span></a>
                <a href="#pillar-c2">Consumables <span>03 · C</span></a>
                <a href="#pillar-l">Logistics <span>04 · L</span></a>
                <a href="#pillar-m">Margins <span>05 · M</span></a>
              </nav>
            </aside>

            <div className="ax-pcclm-list">
              <article className="ax-pcclm-card reveal in" id="pillar-p">
                <div className="ax-pcclm-card__letter" aria-hidden="true">P</div>
                <div>
                  <span className="ax-pcclm-card__num">Component 01 · Acquisition</span>
                  <h3>Promotion</h3>
                  <p>
                    Any lab has to promote its own brand or the brand of AVMLabs which involves costs. It is like{' '}
                    <span className="hl">Customer Acquisition Cost (by Google, Meta or Handbills)</span>.
                  </p>
                </div>
              </article>

              <article className="ax-pcclm-card ax-pcclm-card--jade reveal in" id="pillar-c1">
                <div className="ax-pcclm-card__letter" aria-hidden="true">C</div>
                <div>
                  <span className="ax-pcclm-card__num">Component 02 · Operations</span>
                  <h3>Collection</h3>
                  <p>
                    A lab or collection centre has to pay <span className="hl">rent, electricity and manpower</span> —
                    all fixed front-desk and phlebotomy overheads counted inside collection charges.
                  </p>
                </div>
              </article>

              <article className="ax-pcclm-card ax-pcclm-card--crimson reveal in" id="pillar-c2">
                <div className="ax-pcclm-card__letter" aria-hidden="true">C</div>
                <div>
                  <span className="ax-pcclm-card__num">Component 03 · Specimen Materials</span>
                  <h3>Consumables</h3>
                  <p>
                    Every draw requires <span className="hl">syringe, needle, barcoded vacutainers, and gloves</span>,
                    plus regulated biomedical waste disposal for which municipalities typically charge{' '}
                    <span className="hl">
                      {moneyFromInr(20)} to {moneyFromInr(40)} per kg
                    </span>
                    .
                  </p>
                </div>
              </article>

              <article className="ax-pcclm-card reveal in" id="pillar-l">
                <div className="ax-pcclm-card__letter" aria-hidden="true">L</div>
                <div>
                  <span className="ax-pcclm-card__num">Component 04 · Cold Chain</span>
                  <h3>Logistics</h3>
                  <p>
                    The company charges{' '}
                    <span className="hl">
                      {moneyFromInr(100)} or {moneyFromInr(200)} per consignment
                    </span>{' '}
                    for dispatching a rider to transport specimens from the collection centre to the processing lab via
                    aircargo in <span className="hl">Cold Chain Logistics</span> — real transport cost that must be
                    covered.
                  </p>
                </div>
              </article>

              <article className="ax-pcclm-card ax-pcclm-card--jade reveal in" id="pillar-m">
                <div className="ax-pcclm-card__letter" aria-hidden="true">M</div>
                <div>
                  <span className="ax-pcclm-card__num">Component 05 · Sustainability</span>
                  <h3>Margins</h3>
                  <p>
                    No partner can operate a sustainable diagnostic centre without earning a clear, fair{' '}
                    <span className="hl">margin in doing that business</span>.
                  </p>
                </div>
              </article>
            </div>
          </div>

          <div className="ax-editorial-quote reveal in">
            <blockquote>
              “In the industry no one explains why it costs so much. Maybe no one felt the need for doing it. Today in
              business, consumers look for <strong>truth to trust</strong>.”
            </blockquote>
            <p className="ax-editorial-quote__sub">
              Dr AVM, being a mathematician who has built laboratory businesses for 40 years, believes in transparent
              pricing for every stakeholder — giving complete clarity on every cost component in the diagnostic
              industry.
            </p>
            <div className="ax-editorial-quote__sign">
              <span className="ax-editorial-quote__author">— Dr. AVM · Founder, AVMLabs</span>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <Link to="/sarc" className="ax-btn ax-btn--outline">
                  Explore SARC Economics
                </Link>
                <Link to="/#ratelist" className="ax-btn ax-btn--primary">
                  Open GCC Rate Card →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
