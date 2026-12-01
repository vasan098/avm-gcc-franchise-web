import React, { useEffect, useState } from 'react';
import { CONTACT, COUNTRIES, COUNTRY_ORDER, findAllowedGccCity } from '../config/countries';
import { useApp } from '../context/AppContext';

export default function RegistrationForm() {
  const { countryKey } = useApp();

  const [formCountry, setFormCountry] = useState(countryKey);
  const [countryTouched, setCountryTouched] = useState(false);
  const [name, setName] = useState('');
  const [city, setCity] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');

  const [errors, setErrors] = useState({});
  const [alertErr, setAlertErr] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [submittedPayload, setSubmittedPayload] = useState(null);

  useEffect(() => {
    if (!countryTouched) setFormCountry(countryKey);
  }, [countryKey, countryTouched]);

  const rc = COUNTRIES[formCountry] || COUNTRIES.AE;

  useEffect(() => {
    if (city && !findAllowedGccCity(city, formCountry)) {
      setCity('');
    }
  }, [formCountry, city]);

  const validate = () => {
    const nextErr = {};
    const nameTrim = name.trim();
    if (!nameTrim) nextErr.name = 'Please enter your name or centre/lab name.';
    else if (nameTrim.length < 2) nextErr.name = 'Name must be at least 2 characters.';

    const mobileDigits = mobile.replace(/[\s-]/g, '').replace(/^0+/, '');
    const okLens = rc.mobileDigits || [8, 9];
    if (!mobileDigits) {
      nextErr.mobile = `Please enter your ${rc.short} mobile number.`;
    } else if (!/^\d+$/.test(mobileDigits) || !okLens.includes(mobileDigits.length)) {
      nextErr.mobile = `Please enter a valid ${okLens.join(' or ')}-digit ${rc.short} mobile number (without ${rc.dialCode}).`;
    }

    const emailTrim = email.trim();
    if (emailTrim && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailTrim)) {
      nextErr.email = 'Please enter a valid email address.';
    }

    const cityTrim = city.trim();
    const matchedCity = findAllowedGccCity(cityTrim, formCountry);
    if (!cityTrim) {
      nextErr.city = 'Please select your GCC city.';
    } else if (!matchedCity) {
      nextErr.city = `Only GCC locations are allowed. Please select a city in ${rc.name}.`;
    }

    setErrors(nextErr);
    return Object.keys(nextErr).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setAlertErr(null);
    if (!validate()) return;

    const cleanMobile = `${rc.dialCode} ${mobile.replace(/[\s-]/g, '').replace(/^0+/, '')}`;
    const validCity = findAllowedGccCity(city, formCountry);
    const payload = {
      name: name.trim(),
      mobile: cleanMobile,
      email: email.trim(),
      country: rc.name,
      city: validCity,
      submittedAt: new Date().toLocaleString('en-GB', { timeZone: 'Asia/Dubai' }),
    };

    const scriptUrl = CONTACT.GOOGLE_SCRIPT_URL;
    if (!scriptUrl || scriptUrl.includes('YOUR_SCRIPT_ID')) {
      // Allow direct WhatsApp onboarding cleanly if Google Sheet URL isn't configured in .env
      setSubmittedPayload(payload);
      return;
    }

    setSubmitting(true);
    try {
      const params = new URLSearchParams({
        name: payload.name,
        mobile: payload.mobile,
        email: payload.email,
        pincode: payload.city,
        country: payload.country,
        city: payload.city,
        region: 'GCC',
        timestamp: payload.submittedAt,
      });
      const urlWithParams = scriptUrl + (scriptUrl.includes('?') ? '&' : '?') + params.toString();
      try {
        const res = await fetch(urlWithParams, { method: 'POST', body: params });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
      } catch {
        await fetch(urlWithParams, { method: 'POST', mode: 'no-cors', body: params });
      }
      setSubmittedPayload(payload);
    } catch (err) {
      setAlertErr({
        title: 'Data Not Saved to Google Sheet',
        msg: `Unable to save your registration (${err?.message || 'network error'}). Please try again.`,
      });
    } finally {
      setSubmitting(false);
    }
  };

  const waHref = submittedPayload
    ? `https://wa.me/${CONTACT.WHATSAPP_NUMBER}?text=${encodeURIComponent(
        `Hello AVMLabs GCC Desk, I just registered as a partner.\nName: ${submittedPayload.name}\nCountry: ${submittedPayload.country}\nCity: ${submittedPayload.city}\nMobile: ${submittedPayload.mobile}`
      )}`
    : '#';

  return (
    <section className="ax-register-section" id="register">
      <div className="wrap">
        <div className="ax-register-shell">
          <div className="ax-register-aside">
            <div>
              <span className="ax-eyebrow ax-eyebrow--light">Partner Onboarding · GCC</span>
              <h2>
                Register your centre with <span className="ax-serif">AVMLabs GCC</span>
              </h2>
              <p>
                Open to clinics, diagnostic laboratories, polyclinics, hospitals, and collection centres across the
                United Arab Emirates, Saudi Arabia, Bahrain, and Oman.
              </p>
              <div className="ax-register-points">
                <div className="ax-register-point">
                  <span className="ax-register-point__icon">✓</span>
                  <span>Dedicated B2B LIMS onboarding &amp; barcode workflow</span>
                </div>
                <div className="ax-register-point">
                  <span className="ax-register-point__icon">✓</span>
                  <span>Local currency billing in AED, SAR, BHD, or OMR</span>
                </div>
                <div className="ax-register-point">
                  <span className="ax-register-point__icon">✓</span>
                  <span>Direct pathway to zero-fee AVMLabs Franchise status</span>
                </div>
              </div>
            </div>
            <div className="ax-register-desk">
              <strong>Direct GCC Desk</strong>
              WhatsApp:{' '}
              <a
                href={`https://wa.me/${CONTACT.WHATSAPP_NUMBER}?text=Interested%20in%20GCC%20Partnership`}
                target="_blank"
                rel="noopener noreferrer"
              >
                {CONTACT.PHONE}
              </a>
              <br />
              Email: <a href={`mailto:${CONTACT.EMAIL}`}>{CONTACT.EMAIL}</a>
            </div>
          </div>

          <div className="ax-register-form-pane">
            {!submittedPayload ? (
              <div>
                {alertErr && (
                  <div className="reg-alert reg-alert--error is-visible" style={{ display: 'flex' }} role="alert">
                    <div className="reg-alert__content">
                      <div className="reg-alert__title">{alertErr.title}</div>
                      <div className="reg-alert__desc">{alertErr.msg}</div>
                    </div>
                  </div>
                )}

                <form className="registration-form" noValidate onSubmit={handleSubmit}>
                  <div className="ax-reg-grid">
                    <div className="ax-reg-field ax-reg-field--full">
                      <label htmlFor="regName" className="ax-reg-label">
                        Full Name or Lab / Clinic Name <span className="required-star">*</span>
                      </label>
                      <div className="reg-input-wrap">
                        <svg className="reg-input-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                          <circle cx="12" cy="7" r="4" />
                        </svg>
                        <input
                          type="text"
                          id="regName"
                          className={`reg-input${errors.name ? ' is-invalid' : ''}`}
                          placeholder="e.g. Al Noor Medical Diagnostics"
                          value={name}
                          onChange={(e) => {
                            setName(e.target.value);
                            setErrors((p) => ({ ...p, name: '' }));
                          }}
                          required
                        />
                      </div>
                      {errors.name && <span className="reg-error">{errors.name}</span>}
                    </div>

                    <div className="ax-reg-field">
                      <label htmlFor="regCountry" className="ax-reg-label">
                        GCC Hub / Country <span className="required-star">*</span>
                      </label>
                      <div className="reg-input-wrap">
                        <svg className="reg-input-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <circle cx="12" cy="12" r="10" />
                          <path d="M2 12h20" />
                          <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
                        </svg>
                        <select
                          id="regCountry"
                          className="reg-input reg-select"
                          value={formCountry}
                          onChange={(e) => {
                            setCountryTouched(true);
                            setFormCountry(e.target.value);
                            setCity('');
                            setErrors((p) => ({ ...p, city: '' }));
                          }}
                          required
                        >
                          {COUNTRY_ORDER.map((k) => {
                            const c = COUNTRIES[k];
                            return (
                              <option key={k} value={k}>
                                {c.flag} {c.short}
                              </option>
                            );
                          })}
                        </select>
                      </div>
                    </div>

                    <div className="ax-reg-field">
                      <label htmlFor="regCity" className="ax-reg-label">
                        City <span className="required-star">*</span>
                      </label>
                      <div className="reg-input-wrap">
                        <svg className="reg-input-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                          <circle cx="12" cy="10" r="3" />
                        </svg>
                        <select
                          id="regCity"
                          className={`reg-input reg-select${errors.city ? ' is-invalid' : ''}`}
                          value={city}
                          onChange={(e) => {
                            setCity(e.target.value);
                            setErrors((p) => ({ ...p, city: '' }));
                          }}
                          required
                        >
                          <option value="">Select city ({rc.short.split(' · ')[0]})</option>
                          {rc.cities.map((cName) => (
                            <option key={cName} value={cName}>
                              {cName}
                            </option>
                          ))}
                        </select>
                      </div>
                      {errors.city && <span className="reg-error">{errors.city}</span>}
                    </div>

                    <div className="ax-reg-field">
                      <label htmlFor="regMobile" className="ax-reg-label">
                        Mobile Number <span className="required-star">*</span>
                      </label>
                      <div className="reg-input-wrap">
                        <span className="g-dial">{rc.dialCode}</span>
                        <input
                          type="tel"
                          id="regMobile"
                          className={`reg-input${errors.mobile ? ' is-invalid' : ''}`}
                          placeholder={rc.mobileHint}
                          inputMode="numeric"
                          value={mobile}
                          onChange={(e) => {
                            setMobile(e.target.value.replace(/[^\d ]/g, '').slice(0, 12));
                            setErrors((p) => ({ ...p, mobile: '' }));
                          }}
                          required
                        />
                      </div>
                      {errors.mobile && <span className="reg-error">{errors.mobile}</span>}
                    </div>

                    <div className="ax-reg-field">
                      <label htmlFor="regEmail" className="ax-reg-label">
                        Email <span className="optional-tag">(Optional)</span>
                      </label>
                      <div className="reg-input-wrap">
                        <svg className="reg-input-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <rect width="20" height="16" x="2" y="4" rx="2" />
                          <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                        </svg>
                        <input
                          type="email"
                          id="regEmail"
                          className={`reg-input${errors.email ? ' is-invalid' : ''}`}
                          placeholder="lab@example.com"
                          value={email}
                          onChange={(e) => {
                            setEmail(e.target.value);
                            setErrors((p) => ({ ...p, email: '' }));
                          }}
                        />
                      </div>
                      {errors.email && <span className="reg-error">{errors.email}</span>}
                    </div>
                  </div>

                  <div className="ax-reg-actions">
                    <span className="ax-reg-note">No franchise deposit or commitment required.</span>
                    <button type="submit" className="ax-btn ax-btn--primary" disabled={submitting}>
                      <span>{submitting ? 'Saving…' : 'Submit Registration'}</span>
                      <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <line x1="5" y1="12" x2="19" y2="12" />
                        <polyline points="12 5 19 12 12 19" />
                      </svg>
                    </button>
                  </div>
                </form>
              </div>
            ) : (
              <div className="reg-success" style={{ display: 'block' }} role="status">
                <div className="reg-success__icon-wrap" aria-hidden="true">
                  <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                    <polyline points="22 4 12 14.01 9 11.01" />
                  </svg>
                </div>
                <h3 className="reg-success__title">Registration Submitted Successfully</h3>
                <p className="reg-success__msg">
                  Thank you, <strong>{submittedPayload.name}</strong>! Your details for {submittedPayload.city} (
                  {submittedPayload.country}) are ready. Connect with our GCC partner desk on WhatsApp for immediate
                  onboarding.
                </p>
                <div className="reg-success__actions">
                  <a href={waHref} className="ax-btn ax-btn--wa" target="_blank" rel="noopener noreferrer">
                    Connect on WhatsApp
                  </a>
                  <button
                    type="button"
                    className="ax-btn ax-btn--outline"
                    onClick={() => {
                      setSubmittedPayload(null);
                      setName('');
                      setCity('');
                      setMobile('');
                      setEmail('');
                      setErrors({});
                    }}
                  >
                    Submit Another Response
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
