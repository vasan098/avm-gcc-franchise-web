import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { CONTACT, COUNTRIES, COUNTRY_ORDER } from '../config/countries';
import { useApp } from '../context/AppContext';
import CountryFlag from './CountryFlag';

export default function Footer() {
  const { country, countryKey, setCountryKey } = useApp();
  const location = useLocation();
  const navigate = useNavigate();

  const goToHash = (hash) => (e) => {
    e.preventDefault();
    if (location.pathname === '/') {
      const el = document.getElementById(hash.slice(1));
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      if (location.hash !== hash) navigate(`/${hash}`);
    } else {
      navigate(`/${hash}`);
    }
  };

  return (
    <footer className="ax-footer">
      <div className="wrap">
        <div className="ax-footer__grid">
          <div>
            <img className="ax-footer__logo" src="/assets/images/avm-logo.png" alt="AVMLabs" />
            <p className="ax-footer__desc">
              Automated clinical diagnostics with one transparent rate card — built for B2B laboratories, clinics, and
              franchise partners across the Gulf Cooperation Council.
            </p>
          </div>

          <div>
            <h4>Navigation</h4>
            <ul>
              <li>
                <a href="/#ratelist" onClick={goToHash('#ratelist')}>
                  Rate Card &amp; Profiles
                </a>
              </li>
              <li>
                <Link to="/pcclm">PCCLM Explained</Link>
              </li>
              <li>
                <Link to="/sarc">SARC Economics</Link>
              </li>
              <li>
                <Link to="/avm">AVM 1.0 vs 2.0</Link>
              </li>
              <li>
                <Link to="/franchise">Franchise Model</Link>
              </li>
              <li>
                <Link to="/mfc">Master Franchisee (MFC)</Link>
              </li>
              <li>
                <a href="/#register" onClick={goToHash('#register')}>
                  Partner Registration
                </a>
              </li>
            </ul>
          </div>

          <div className="ax-footer__countries">
            <h4>Switch Market</h4>
            <ul>
              {COUNTRY_ORDER.map((key) => {
                const c = COUNTRIES[key];
                const isActive = key === countryKey;
                return (
                  <li key={key}>
                    <button
                      type="button"
                      className={isActive ? 'is-active' : ''}
                      aria-pressed={isActive}
                      onClick={() => setCountryKey(key)}
                    >
                      <CountryFlag code={c.countryGroup || c.code} size={18} />{' '}
                      <span>{c.locationLabel} ({c.currency})</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="ax-footer__desk">
            <h4>GCC Desk</h4>
            <ul>
              <li>
                <a
                  href={`https://wa.me/${CONTACT.WHATSAPP_NUMBER}?text=Interested%20in%20GCC%20Partnership`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  WhatsApp: {CONTACT.PHONE}
                </a>
              </li>
              <li>
                <a href={`mailto:${CONTACT.EMAIL}`}>{CONTACT.EMAIL}</a>
              </li>
            </ul>
          </div>
        </div>

        <div className="ax-footer__bottom">
          <span>© 2026 AVMLabs · GCC Diagnostic Network</span>
          <span>Indicative rate card in {country.currency}, not a medical prescription.</span>
        </div>
      </div>
    </footer>
  );
}
