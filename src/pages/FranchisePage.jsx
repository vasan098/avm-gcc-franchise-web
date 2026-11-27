import React from 'react';
import { Link } from 'react-router-dom';
import { CONTACT } from '../config/countries';
import { useApp } from '../context/AppContext';
import franchiseHeroImg from '../assets/franchise-hero.jpg';

export default function FranchisePage() {
  const { country } = useApp();

  return (
    <>
      <section className="ax-page-hero" id="top">
        <div className="wrap ax-page-hero__grid">
          <div className="reveal in">
            <span className="ax-eyebrow">AVMLabs Franchisee · Zero Franchise Fee</span>
            <h1>
              Start as a B2B client. <span className="ax-serif">Earn the AVMLabs</span> franchise.
            </h1>
            <p className="ax-page-hero__lead">
              At AVMLabs, partnerships are earned on Trust, Truth &amp; Transparency. Honest and loyal B2B partners in{' '}
              <b>{country.locationLabel}</b> who show consistent commitment earn the right to display the official
              AVMLabs name board at their centre — with zero franchise fee.
            </p>
            <div className="ax-page-hero__ctas">
              <a
                className="ax-btn ax-btn--wa"
                href={`https://wa.me/${CONTACT.WHATSAPP_NUMBER}?text=Interested%20in%20GCC%20Franchise`}
                target="_blank"
                rel="noopener noreferrer"
              >
                Enquire on WhatsApp
              </a>
              <a href="#compare" className="ax-btn ax-btn--outline">
                Compare Benefits ↓
              </a>
            </div>
          </div>

          <div className="ax-photo-frame reveal in">
            <img src={franchiseHeroImg} alt="AVMLabs franchisee laboratory storefront" />
            <div className="ax-photo-caption">
              <span>
                <strong>AVMLabs Wellness Laboratory</strong> · Storefront Identity
              </span>
              <span>0 Fee · GCC</span>
            </div>
          </div>
        </div>
      </section>

      <section className="ax-section" id="compare">
        <div className="wrap">
          <div className="ax-head reveal in">
            <span className="ax-eyebrow">Side-by-Side Comparison</span>
            <h2>What an AVMLabs Franchisee unlocks</h2>
            <p>
              Every advantage earned by graduating from a standard B2B account into an accredited AVMLabs GCC
              Franchisee.
            </p>
          </div>

          <div className="ax-compare-grid reveal in">
            <div className="ax-compare-card ax-compare-card--featured">
              <span className="ax-compare-card__tag">Earned Status · Zero Fee</span>
              <h3>AVMLabs Franchisee Partner</h3>
              <ul>
                <li><span>Display the official <strong>AVMLabs name board</strong> at your centre</span></li>
                <li><span>Receive <strong>company-generated leads</strong> in your city</span></li>
                <li><span>Get verified &amp; listed on <strong>Google &amp; Meta</strong></span></li>
                <li><span>Participate directly in <strong>AVMLabs’ progress &amp; growth</strong> across the GCC</span></li>
              </ul>
            </div>

            <div className="ax-compare-card ax-compare-card--muted">
              <span className="ax-compare-card__tag">Entry Tier</span>
              <h3>Regular B2B Client</h3>
              <ul>
                <li><span>Cannot display the AVMLabs name board</span></li>
                <li><span>No company-generated patient leads</span></li>
                <li><span>Not listed under AVMLabs on Google &amp; Meta</span></li>
                <li><span>Independent B2B processing account only</span></li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section className="ax-section ax-section--white" id="journey">
        <div className="wrap">
          <div className="ax-head reveal in">
            <span className="ax-eyebrow">The Path Forward</span>
            <h2>Four stages to the AVMLabs name board</h2>
            <p>Simple, merit-based progression built on operational integrity rather than upfront franchise fees.</p>
          </div>

          <div className="ax-milestone-track reveal in">
            <article className="ax-milestone">
              <span className="ax-milestone__num">STAGE 01</span>
              <h3>Register as B2B</h3>
              <p>Onboard your clinic, lab, or collection centre in the UAE, Saudi Arabia, Bahrain, or Oman.</p>
            </article>
            <article className="ax-milestone">
              <span className="ax-milestone__num">STAGE 02</span>
              <h3>Operate the Rate Card</h3>
              <p>Access unified pricing, ready-made clinical profiles, and the live GCC profile builder.</p>
            </article>
            <article className="ax-milestone">
              <span className="ax-milestone__num">STAGE 03</span>
              <h3>Build Consistent Trust</h3>
              <p>Demonstrate steady test volumes, transparent patient billing, and punctual settlements.</p>
            </article>
            <article className="ax-milestone">
              <span className="ax-milestone__num">STAGE 04</span>
              <h3>Earn the Franchise</h3>
              <p>Unlock the AVMLabs storefront signage, regional digital listings, and company leads at zero fee.</p>
            </article>
          </div>
        </div>
      </section>

      <section className="ax-section" id="pcclm">
        <div className="wrap">
          <div className="ax-head reveal in">
            <span className="ax-eyebrow">Know Your Spread</span>
            <h2>Transparent margins via PCCLM</h2>
            <p>
              Every line on the GCC rate card reflects <strong>B2B</strong> (processing cost with AVMLabs),{' '}
              <strong>B2C</strong> (patient price), and <strong>PCCLM</strong> — the spread covering your{' '}
              <strong>P</strong>romotion, <strong>C</strong>ollection, <strong>C</strong>onsumables, <strong>L</strong>
              ogistics, and <strong>M</strong>argin.
            </p>
          </div>

          <div className="ax-cta-banner reveal in">
            <div>
              <span className="ax-eyebrow ax-eyebrow--light">Your Growth · Our Infrastructure</span>
              <h2>More than a franchise — a diagnostic growth ecosystem.</h2>
              <p>Start with transparent B2B rates today and grow into a branded AVMLabs centre in your city.</p>
            </div>
            <div className="ax-cta-banner__actions">
              <Link to="/#register" className="ax-btn ax-btn--white">
                Register as Partner
              </Link>
              <Link to="/#ratelist" className="ax-btn ax-btn--ghost-light">
                Inspect Rate Card →
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
