import React, { useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { COUNTRIES, COUNTRY_ORDER } from '../config/countries';
import { useApp } from '../context/AppContext';
import CountryFlag from './CountryFlag';

export default function Navbar() {
  const { countryKey, country, setCountryKey, selectedTests, selectedPackages, setCartOpen } = useApp();
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const totalCount = selectedTests.length + selectedPackages.length;
  const isRateCardActive = location.pathname === '/' && location.hash === '#ratelist';
  const isHomeActive = location.pathname === '/' && !isRateCardActive;

  const goHome = (e) => {
    e.preventDefault();
    setMenuOpen(false);
    if (location.pathname !== '/' || location.hash) {
      navigate('/');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goToHash = (hash) => (e) => {
    e.preventDefault();
    setMenuOpen(false);
    if (location.pathname === '/') {
      const el = document.getElementById(hash.slice(1));
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      if (location.hash !== hash) navigate(`/${hash}`);
    } else {
      navigate(`/${hash}`);
    }
  };

  return (
    <header className="site-header ax-header">
        <nav className="wrap ax-nav">
          <Link to="/" className="ax-brand" aria-label="AVMLabs GCC Home" onClick={() => setMenuOpen(false)}>
            <img src="/assets/images/avm-logo.png" alt="AVMLabs" height="40" />
            <span className="ax-brand__divider" aria-hidden="true" />
            <span className="ax-brand__region">
              <strong>GCC Desk</strong>
              <span>Diagnostic Network</span>
            </span>
          </Link>

          <input
            type="checkbox"
            className="nav-toggle"
            id="navToggle"
            checked={menuOpen}
            onChange={(e) => setMenuOpen(e.target.checked)}
            hidden
          />

          <div className="ax-links nav__links">
            <a
              href="/"
              className={isHomeActive ? 'active' : ''}
              aria-current={isHomeActive ? 'page' : undefined}
              onClick={goHome}
            >
              Home
            </a>
            <a
              href="/#ratelist"
              className={isRateCardActive ? 'active' : ''}
              aria-current={isRateCardActive ? 'page' : undefined}
              onClick={goToHash('#ratelist')}
            >
              Rate Card
            </a>
            <NavLink to="/pcclm" onClick={() => setMenuOpen(false)}>
              PCCLM
            </NavLink>
            <NavLink to="/sarc" onClick={() => setMenuOpen(false)}>
              SARC
            </NavLink>
            <NavLink to="/avm" onClick={() => setMenuOpen(false)}>
              AVM 1.0 vs 2.0
            </NavLink>
            <NavLink to="/franchise" onClick={() => setMenuOpen(false)}>
              Franchise
            </NavLink>
            <NavLink to="/mfc" onClick={() => setMenuOpen(false)}>
              MFC
            </NavLink>
          </div>

          <div className="ax-actions">
            <label className="ax-country-select" title="Switch GCC location and currency">
              <span className="ax-country-select__flag" aria-hidden="true">
                <CountryFlag code={country.countryGroup || country.code} size={18} />
              </span>
              <select
                aria-label="Country and currency"
                value={countryKey}
                onChange={(e) => setCountryKey(e.target.value)}
              >
                {COUNTRY_ORDER.map((key) => {
                  const c = COUNTRIES[key];
                  return (
                    <option key={key} value={key}>
                      {c.short.split(' · ')[0]} ({c.currency})
                    </option>
                  );
                })}
              </select>
            </label>

            <a href="/#register" className="ax-btn-partner" onClick={goToHash('#register')}>
              Become a Partner
            </a>

            <button
              type="button"
              className="cart-btn ax-cart"
              aria-haspopup="dialog"
              onClick={() => setCartOpen(true)}
            >
              <span className="cart-btn__text-full">My Profile</span>
              <span className="cart-btn__text-short">Profile</span>
              <span className="cart-btn__badge">{totalCount}</span>
            </button>

            <label htmlFor="navToggle" className="ax-burger" aria-label="Toggle menu">
              <span />
            </label>
          </div>
        </nav>
      </header>
  );
}
