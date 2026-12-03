import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { CONTACT } from '../config/countries';
import { useApp } from '../context/AppContext';

export default function MfcPage() {
  const { country, moneyFromInr } = useApp();
  const [bbcs, setBbcs] = useState(10);
  const [revPerBbc, setRevPerBbc] = useState(60000);

  const onboardingBonus = bbcs * 2500;
  const monthlyPerBbc = Math.min(revPerBbc * 0.1, 6000);
  const monthlyRevTotal = bbcs * monthlyPerBbc;
  const annualTotal = monthlyRevTotal * 12 + onboardingBonus;

  const presets = [
    { n: 5, rev: 60000, monthlyInr: 30000 },
    { n: 10, rev: 60000, monthlyInr: 60000 },
    { n: 15, rev: 60000, monthlyInr: 90000 },
  ];

  const mfcWaHref = `https://wa.me/${CONTACT.WHATSAPP_NUMBER}?text=${encodeURIComponent(
    'Hello AVMLabs GCC, I am interested in becoming a Master Franchisee Code (MFC) Partner.'
  )}`;

  return (
    <>
      <section className="ax-page-hero">
        <div className="wrap">
          <div className="ax-page-hero__single reveal in">
            <span className="ax-eyebrow">Master Franchisee Code · Growth Model</span>
            <h1>
              AVMLabs <span className="ax-serif">MFC Model</span> — Build recurring diagnostic revenue.
            </h1>
            <p className="ax-page-hero__lead">
              An additional income opportunity with zero lab capital investment. Onboard B2B clinics, hospitals, and
              collection centres across the GCC under your personal Master Franchisee Code and earn milestone rewards
              plus recurring monthly revenue share in <b>{country.currency}</b>.
            </p>
            <div className="ax-page-hero__ctas">
              <a className="ax-btn ax-btn--wa" href={mfcWaHref} target="_blank" rel="noopener noreferrer">
                Enquire for MFC Partner
              </a>
              <a href="#calculator" className="ax-btn ax-btn--outline">
                Estimate Earnings ↓
              </a>
            </div>
          </div>

          <div className="ax-kpi-strip reveal in">
            <div className="ax-kpi-card">
              <span className="ax-kpi-card__val">{moneyFromInr(2500)}</span>
              <span className="ax-kpi-card__label">Onboarding Incentive</span>
              <span className="ax-kpi-card__sub">
                Per B2B Client on completion of {moneyFromInr(25000)} realized revenue
              </span>
            </div>
            <div className="ax-kpi-card ax-kpi-card--jade">
              <span className="ax-kpi-card__val">10%</span>
              <span className="ax-kpi-card__label">Monthly Revenue Share</span>
              <span className="ax-kpi-card__sub">Up to {moneyFromInr(6000)} per B2B Client/month recurring</span>
            </div>
            <div className="ax-kpi-card ax-kpi-card--ink">
              <span className="ax-kpi-card__val">4 Years</span>
              <span className="ax-kpi-card__label">Incentive Duration</span>
              <span className="ax-kpi-card__sub">48 months of ongoing recurring benefit per client</span>
            </div>
            <div className="ax-kpi-card ax-kpi-card--crimson">
              <span className="ax-kpi-card__val">10 Min</span>
              <span className="ax-kpi-card__label">Eligibility Threshold</span>
              <span className="ax-kpi-card__sub">Minimum 10 BBC overall to be eligible for incentive</span>
            </div>
          </div>
        </div>
      </section>

      <section className="ax-section" id="concept">
        <div className="wrap">
          <div className="ax-head reveal in">
            <span className="ax-eyebrow">How It Works</span>
            <h2>Understanding the Master Franchisee &amp; B2B Model</h2>
            <p>
              A straightforward partnership linking independent marketers and healthcare connectors with clinics, labs,
              and the AVMLabs automated network. Minimum 10 BBC overall to be eligible for incentive.
            </p>
          </div>

          <div className="ax-roles-grid reveal in">
            <article className="ax-role-card ax-role-card--accent">
              <span className="ax-role-card__tag">Strategic Growth Partner</span>
              <h3>Who is a Master Franchisee?</h3>
              <p>
                <strong>MFC – Master Franchisee Code:</strong> Built for entrepreneurs, solopreneurs, startups, and
                freelance marketing teams who leverage their network to onboard new B2B Clients.
              </p>
              <ul className="ax-check-list">
                <li><span>No capital investment or lab infrastructure needed</span></li>
                <li><span>Map unlimited B2B Client accounts under your Master Code</span></li>
                <li><span>Earn recurring monthly revenue share as your network expands</span></li>
              </ul>
            </article>

            <article className="ax-role-card">
              <span className="ax-role-card__tag ax-role-card__tag--jade">Open to Everyone</span>
              <h3>Who Can Become an MFC?</h3>
              <ul className="ax-check-list">
                <li><span>Science graduates, post-graduates &amp; ambitious freshers</span></li>
                <li><span>Pharma sales representatives &amp; healthcare marketers</span></li>
                <li><span>Diagnostic technicians, clinic managers &amp; hospital staff</span></li>
                <li><span>Independent entrepreneurs, solopreneurs &amp; business builders</span></li>
              </ul>
            </article>

            <article className="ax-role-card">
              <span className="ax-role-card__tag ax-role-card__tag--crimson">Healthcare Partner</span>
              <h3>What is a B2B Client?</h3>
              <p>
                <strong>B2B Client:</strong> A healthcare partner operating an existing laboratory, clinic, or hospital
                with walk-in patients.
              </p>
              <ul className="ax-check-list">
                <li><span>Collect patient samples directly at their centre</span></li>
                <li><span>Dispatch samples to AVMLabs for high-accuracy processing</span></li>
                <li><span>Access transparent B2B rates and a 1,500+ test menu</span></li>
              </ul>
            </article>
          </div>
        </div>
      </section>

      <section className="ax-section ax-section--white" id="commercial-benefits">
        <div className="wrap">
          <div className="ax-head reveal in">
            <span className="ax-eyebrow">Incentives &amp; Live Estimator</span>
            <h2>MFC Commercial Streams</h2>
            <p>
              Two complementary earning streams — immediate onboarding milestones plus 48 months of recurring monthly
              payouts.
            </p>
          </div>

          <div className="ax-streams-grid reveal in">
            <article className="ax-stream-card">
              <div className="ax-stream-card__meta">
                <span className="ax-stream-card__idx">Stream 01</span>
                <span className="ax-role-card__tag ax-stream-card__tag">Milestone Reward</span>
              </div>
              <h3>B2B Client Onboarding Incentive</h3>
              <div className="ax-stream-card__amount">
                <b>{moneyFromInr(2500)}</b>
                <span className="ax-stream-card__unit">per B2B Client</span>
              </div>
              <div className="ax-stream-card__cond">
                Payable on completion of {moneyFromInr(25000)} realized revenue
              </div>
              <p>
                Earn a {moneyFromInr(2500)} incentive for every B2B Client you onboard on completion of{' '}
                {moneyFromInr(25000)} realized revenue with AVMLabs.
              </p>
            </article>

            <article className="ax-stream-card ax-stream-card--jade">
              <div className="ax-stream-card__meta">
                <span className="ax-stream-card__idx">Stream 02</span>
                <span className="ax-role-card__tag ax-role-card__tag--jade ax-stream-card__tag">
                  Recurring Monthly
                </span>
              </div>
              <h3>Monthly Revenue Incentive</h3>
              <div className="ax-stream-card__amount">
                <b>10%</b>
                <span className="ax-stream-card__unit">of B2B Client revenue</span>
              </div>
              <div className="ax-stream-card__cond">
                Maximum {moneyFromInr(6000)} per B2B Client per month recurring
              </div>
              <p>
                Earn 10% of the monthly testing revenue from each B2B Client — up to {moneyFromInr(6000)} per client
                every month on an ongoing recurring basis.
              </p>
            </article>
          </div>

          <div className="mcc-calculator ax-calc reveal in" id="calculator">
            <div className="ax-calc__controls">
              <div>
                <span className="ax-eyebrow ax-eyebrow--light">Interactive Estimator · Live in {country.currency}</span>
                <h3 style={{ fontSize: 24, color: '#fff', margin: '8px 0 4px' }}>Model your annual MFC earnings</h3>
                <p style={{ fontSize: 13.5, color: 'rgba(255,255,255,0.68)' }}>
                  Adjust onboarded B2B clients and average monthly testing volume per client.
                </p>
              </div>

              <div>
                <div className="ax-calc__group-head">
                  <label className="ax-calc__label" htmlFor="mccBbcsSlider">
                    Active B2B Clients Onboarded
                  </label>
                  <span className="ax-calc__val">
                    {bbcs} {bbcs === 1 ? 'B2B Client' : 'B2B Clients'}
                  </span>
                </div>
                <input
                  type="range"
                  id="mccBbcsSlider"
                  className="ax-calc__slider"
                  min="1"
                  max="50"
                  step="1"
                  value={bbcs}
                  onChange={(e) => setBbcs(Number(e.target.value))}
                />
                <div className="ax-calc__ticks">
                  <span>1 Client</span>
                  <span>{moneyFromInr(2500)} bonus / client</span>
                  <span>50 Clients</span>
                </div>
              </div>

              <div>
                <div className="ax-calc__group-head">
                  <label className="ax-calc__label" htmlFor="mccRevenueSlider">
                    Avg. Monthly Volume per Client
                  </label>
                  <span className="ax-calc__val">{moneyFromInr(revPerBbc)}/mo</span>
                </div>
                <input
                  type="range"
                  id="mccRevenueSlider"
                  className="ax-calc__slider"
                  min="20000"
                  max="150000"
                  step="20"
                  value={revPerBbc}
                  onChange={(e) => setRevPerBbc(Number(e.target.value))}
                />
                <div className="ax-calc__ticks">
                  <span>{moneyFromInr(20000)}</span>
                  <span>10% up to {moneyFromInr(6000)}/mo</span>
                  <span>{moneyFromInr(150000)}</span>
                </div>
              </div>

              <div className="ax-calc__presets">
                {presets.map((p) => {
                  const isActive = bbcs === p.n && revPerBbc === p.rev;
                  return (
                    <button
                      key={p.n}
                      type="button"
                      className={`mcc-calc-preset-btn${isActive ? ' is-active' : ''}`}
                      onClick={() => {
                        setBbcs(p.n);
                        setRevPerBbc(p.rev);
                      }}
                    >
                      {p.n} B2B Clients ({moneyFromInr(p.monthlyInr)}/mo)
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="ax-calc__outputs">
              <div className="ax-calc__out-row">
                <span>Milestone Onboarding Bonus</span>
                <b>{moneyFromInr(onboardingBonus)}</b>
              </div>
              <div className="ax-calc__out-row">
                <span>Recurring Monthly Share</span>
                <b>{moneyFromInr(monthlyRevTotal)}/mo</b>
              </div>
              <div className="ax-calc__out-row ax-calc__out-row--total">
                <span>Estimated Annual Potential</span>
                <b>{moneyFromInr(annualTotal)}</b>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="ax-section" id="benefits">
        <div className="wrap">
          <div className="ax-head reveal in">
            <span className="ax-eyebrow">Key Advantages</span>
            <h2>Six pillars of the MFC solopreneur model</h2>
            <p>Operate on your own schedule with zero capital lock-in and full operational backing.</p>
          </div>

          <div className="ax-benefits-grid reveal in">
            {[
              ['01', 'No Mandatory Working Hours', 'Work on your own schedule — build full-time, part-time, or as a structured independent venture.'],
              ['02', 'No Employment Commitment', 'Remain an independent solopreneur partner alongside your existing career, pharma role, or business.'],
              ['03', 'No Territorial Restrictions', 'Onboard B2B clinics, hospitals, and labs anywhere across the UAE, Saudi Arabia, Bahrain, and Oman.'],
              ['04', 'Performance-Based Scaling', 'Income scales directly with your active B2B network and their recurring monthly diagnostic test volumes.'],
              ['05', 'Zero Capital & Full Operations', 'No lab machines, rent, or technical staffing needed. AVMLabs handles testing, digital reports, and cold-chain logistics.'],
              ['06', 'Cumulative Uncapped Revenue', 'No ceiling on client accounts — keep onboarding B2B partners year after year to compound recurring payouts.'],
            ].map(([num, title, desc]) => (
              <article key={num} className="ax-benefit-tile">
                <span className="ax-benefit-tile__num">{num}</span>
                <h3>{title}</h3>
                <p>{desc}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="ax-section ax-section--white" id="training">
        <div className="wrap">
          <div className="ax-guidance-grid reveal in">
            <div>
              <span className="ax-eyebrow">Institutional Backing</span>
              <h2 style={{ fontSize: 'clamp(26px,3vw,38px)', margin: '12px 0 12px' }}>
                Comprehensive guidance from AVMLabs leadership
              </h2>
              <p style={{ fontSize: 15.5, color: 'var(--ax-muted)', lineHeight: 1.65 }}>
                You don’t need a medical degree to build a high-trust B2B portfolio. We equip you with pitch decks,
                operational SOPs, and direct regional desk backing.
              </p>

              <div className="ax-guidance-list">
                {[
                  ['01', 'B2B Model & Service Orientation', 'Pitch templates, 1,500+ diagnostic menu walkthroughs, competitive B2B rate cards, and quality accreditation briefs.'],
                  ['02', 'Client Registration & LIMS Code Setup', 'Streamlined onboarding paperwork, B2B portal provisioning, and permanent account mapping under your MFC code.'],
                  ['03', 'Sample Collection & Cold-Chain Protocols', 'Vacutainer color standards, barcode workflows, packaging guidelines, and transit preservation protocols.'],
                  ['04', 'Dedicated Regional Growth Desk', 'Direct guidance from leadership on clinic presentations, hospital tie-ups, and ongoing partner expansion.'],
                ].map(([num, title, desc]) => (
                  <div key={num} className="ax-guidance-item">
                    <span className="ax-guidance-item__num">{num}</span>
                    <div>
                      <h3>{title}</h3>
                      <p>{desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <aside className="ax-zero-box">
              <span className="ax-eyebrow ax-eyebrow--light">Zero Entry Barrier</span>
              <h3>Zero Investment Required</h3>
              <p>
                Launch your MFC portfolio today with no joining deposit, no franchise fee, and no laboratory hardware
                commitment.
              </p>
              <Link to="/#register" className="ax-btn ax-btn--white" style={{ width: '100%' }}>
                Register for MFC Onboarding →
              </Link>
            </aside>
          </div>
        </div>
      </section>

      <section className="ax-section" id="faq">
        <div className="wrap">
          <div className="ax-faq-layout reveal in">
            <div className="ax-faq-intro">
              <span className="ax-eyebrow">Common Questions</span>
              <h2>Frequently Asked Questions</h2>
              <p>Straightforward answers about eligibility, onboarding milestones, and monthly payouts.</p>

              <div className="ax-faq-help">
                <strong>Need a quick walkthrough?</strong>
                <p>Talk directly with our GCC Partner Desk to activate your Master Franchisee Code.</p>
                <a className="ax-btn ax-btn--wa" href={mfcWaHref} target="_blank" rel="noopener noreferrer">
                  Ask on WhatsApp
                </a>
              </div>
            </div>

            <div className="ax-faq-list">
              <details className="ax-faq-item" open>
                <summary>
                  <span className="ax-faq-q">
                    <span className="ax-faq-num">01</span>
                    <span>How do I become an MFC partner?</span>
                  </span>
                </summary>
                <div className="ax-faq-item__body">
                  Once you register your interest and complete a quick orientation with our Growth Team, you are issued
                  your official Master Franchisee Code (MFC). Every B2B Client you onboard is permanently linked to your
                  code.
                </div>
              </details>
              <details className="ax-faq-item">
                <summary>
                  <span className="ax-faq-q">
                    <span className="ax-faq-num">02</span>
                    <span>When will this {moneyFromInr(2500)} onboarding incentive be paid?</span>
                  </span>
                </summary>
                <div className="ax-faq-item__body">
                  The {moneyFromInr(2500)} milestone incentive is paid on completion of {moneyFromInr(25000)} realized
                  revenue by your onboarded B2B Client with AVMLabs.
                </div>
              </details>
              <details className="ax-faq-item">
                <summary>
                  <span className="ax-faq-q">
                    <span className="ax-faq-num">03</span>
                    <span>How does the 10% monthly revenue incentive work?</span>
                  </span>
                </summary>
                <div className="ax-faq-item__body">
                  For every B2B Client under your code, you receive 10% of their monthly diagnostic test billing with
                  AVMLabs, up to {moneyFromInr(6000)} per client per month, for 4 years on an ongoing recurring basis.
                  Minimum 10 BBC overall to be eligible for incentive.
                </div>
              </details>
              <details className="ax-faq-item">
                <summary>
                  <span className="ax-faq-q">
                    <span className="ax-faq-num">04</span>
                    <span>Can I onboard B2B Clients across multiple cities or GCC countries?</span>
                  </span>
                </summary>
                <div className="ax-faq-item__body">
                  Yes. There are no territorial restrictions in the MFC model. You can onboard clinics, polyclinics,
                  hospitals, and diagnostic centres across the UAE, Saudi Arabia, Bahrain, and Oman.
                </div>
              </details>
              <details className="ax-faq-item">
                <summary>
                  <span className="ax-faq-q">
                    <span className="ax-faq-num">05</span>
                    <span>How and when are incentives paid out?</span>
                  </span>
                </summary>
                <div className="ax-faq-item__body">
                  Incentives are credited directly to your bank account with complete transparency, regular settlement
                  cycles, and a detailed account statement. Minimum 10 BBC overall to be eligible for incentive.
                </div>
              </details>
            </div>
          </div>

          <div className="ax-cta-banner reveal in" style={{ marginTop: 48 }}>
            <div>
              <span className="ax-eyebrow ax-eyebrow--light">Start Today</span>
              <h2>Ready to launch as an AVMLabs GCC Solopreneur?</h2>
              <p>Connect with our GCC desk to activate your Master Franchisee Code and start onboarding B2B centres.</p>
            </div>
            <div className="ax-cta-banner__actions">
              <a className="ax-btn ax-btn--wa" href={mfcWaHref} target="_blank" rel="noopener noreferrer">
                Chat on WhatsApp
              </a>
              <Link to="/#register" className="ax-btn ax-btn--ghost-light">
                Register as Partner
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
