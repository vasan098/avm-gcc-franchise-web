window.AVM = window.AVM || {};
AVM.modules = AVM.modules || {};

AVM.modules.registration = (function () {
  function escapeHtml(str) {
    if (!str) return "";
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function init() {
    const form = document.getElementById("registrationForm");
    if (!form) return;

    const nameInput = document.getElementById("regName");
    const mobileInput = document.getElementById("regMobile");
    const emailInput = document.getElementById("regEmail");
    const pincodeInput = document.getElementById("regCity");
    const countryInput = document.getElementById("regCountry");
    const dialLabel = document.getElementById("regDialCode");

    const nameError = document.getElementById("regNameError");
    const mobileError = document.getElementById("regMobileError");
    const emailError = document.getElementById("regEmailError");
    const pincodeError = document.getElementById("regCityError");

    // ---- GCC: country picker drives dial code, mobile format and city list ----
    const CFG = AVM.CONFIG || {};
    function regCountry() {
      const raw = (countryInput && countryInput.value) || (CFG.COUNTRY && CFG.COUNTRY.code) || "AE";
      const code = raw === "SA" ? "SA_RIYL" : raw;
      return (CFG.COUNTRIES && CFG.COUNTRIES[code]) || CFG.COUNTRY;
    }
    function syncCountryFields() {
      const c = regCountry();
      if (!c) return;
      if (dialLabel) dialLabel.textContent = c.dialCode;
      if (mobileInput) mobileInput.placeholder = c.mobileHint;
      const list = document.getElementById("regCityList");
      if (list) list.innerHTML = c.cities.map(x => `<option value="${escapeHtml(x)}"></option>`).join("");
    }
    if (countryInput) {
      if (CFG.COUNTRY && !countryInput.dataset.touched) countryInput.value = CFG.COUNTRY.code;
      countryInput.addEventListener("change", () => { countryInput.dataset.touched = "1"; syncCountryFields(); });
    }
    syncCountryFields();

    const submitBtn = document.getElementById("regSubmitBtn");
    const submitText = document.getElementById("regSubmitText");
    const submitArrow = document.getElementById("regSubmitArrow");

    const formWrap = document.getElementById("regFormWrap");
    const alertError = document.getElementById("regAlertError");
    const alertErrorTitle = document.getElementById("regAlertErrorTitle");
    const alertErrorMsg = document.getElementById("regAlertErrorMsg");

    const successCard = document.getElementById("regSuccess");
    const successMsg = document.getElementById("regSuccessMsg");
    const waBtn = document.getElementById("regWaBtn");
    const newBtn = document.getElementById("regNewBtn");

    function hideAlert() {
      if (alertError) {
        alertError.classList.remove("is-visible");
        alertError.style.setProperty("display", "none", "important");
      }
    }

    function showAlert(title, msg) {
      if (alertError) {
        if (alertErrorTitle) alertErrorTitle.textContent = title;
        if (alertErrorMsg) alertErrorMsg.innerHTML = msg;
        alertError.classList.add("is-visible");
        alertError.style.setProperty("display", "flex", "important");
        alertError.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }

    // Auto-formatting and real-time validation cleanup
    if (mobileInput) {
      mobileInput.addEventListener("input", function () {
        this.value = this.value.replace(/[^\d ]/g, "").slice(0, 12);
        clearFieldError(mobileInput, mobileError);
        hideAlert();
      });
    }

    if (pincodeInput) {
      pincodeInput.addEventListener("input", function () {
        this.value = this.value.replace(/[^\p{L} .'-]/gu, "").slice(0, 40);
        clearFieldError(pincodeInput, pincodeError);
        hideAlert();
      });
    }

    if (nameInput) {
      nameInput.addEventListener("input", function () {
        clearFieldError(nameInput, nameError);
        hideAlert();
      });
    }

    if (emailInput) {
      emailInput.addEventListener("input", function () {
        clearFieldError(emailInput, emailError);
        hideAlert();
      });
    }

    // Submit another response
    if (newBtn) {
      newBtn.addEventListener("click", function () {
        form.reset();
        clearAllErrors();
        hideAlert();
        if (successCard) successCard.style.display = "none";
        if (formWrap) formWrap.style.display = "block";
        if (nameInput) nameInput.focus();
      });
    }

    // Navbar register button smooth scroll
    const navBtn = document.getElementById("navRegisterBtn");
    if (navBtn) {
      navBtn.addEventListener("click", function (e) {
        const regSection = document.getElementById("register");
        if (regSection) {
          e.preventDefault();
          regSection.scrollIntoView({ behavior: "smooth" });
          setTimeout(() => {
            if (nameInput) nameInput.focus();
          }, 600);
        }
      });
    }

    function clearFieldError(input, errorEl) {
      if (input) input.classList.remove("is-invalid");
      if (errorEl) errorEl.textContent = "";
    }

    function setFieldError(input, errorEl, msg) {
      if (input) {
        input.classList.add("is-invalid");
      }
      if (errorEl) {
        errorEl.textContent = msg;
      }
    }

    function clearAllErrors() {
      clearFieldError(nameInput, nameError);
      clearFieldError(mobileInput, mobileError);
      clearFieldError(emailInput, emailError);
      clearFieldError(pincodeInput, pincodeError);
    }

    // Validate inputs
    function validate() {
      clearAllErrors();
      let isValid = true;
      let firstInvalidInput = null;

      // 1. Name validation (required)
      const nameVal = (nameInput?.value || "").trim();
      if (!nameVal) {
        setFieldError(nameInput, nameError, "Please enter your name or centre/lab name.");
        isValid = false;
        if (!firstInvalidInput) firstInvalidInput = nameInput;
      } else if (nameVal.length < 2) {
        setFieldError(nameInput, nameError, "Name must be at least 2 characters.");
        isValid = false;
        if (!firstInvalidInput) firstInvalidInput = nameInput;
      }

      // 2. Mobile validation (GCC national number, digits per country)
      const rc = regCountry();
      const mobileVal = (mobileInput?.value || "").replace(/[\s-]/g, "").replace(/^0+/, "");
      const okLens = (rc && rc.mobileDigits) || [8, 9];
      if (!mobileVal) {
        setFieldError(mobileInput, mobileError, `Please enter your ${rc ? rc.short : ""} mobile number.`);
        isValid = false;
        if (!firstInvalidInput) firstInvalidInput = mobileInput;
      } else if (!/^\d+$/.test(mobileVal) || !okLens.includes(mobileVal.length)) {
        setFieldError(mobileInput, mobileError, `Please enter a valid ${okLens.join(" or ")}-digit ${rc ? rc.short : ""} mobile number (without ${rc ? rc.dialCode : "country code"}).`);
        isValid = false;
        if (!firstInvalidInput) firstInvalidInput = mobileInput;
      }

      // 3. Email validation (optional, but must be valid if given)
      const emailVal = (emailInput?.value || "").trim();
      if (emailVal) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(emailVal)) {
          setFieldError(emailInput, emailError, "Please enter a valid email address.");
          isValid = false;
          if (!firstInvalidInput) firstInvalidInput = emailInput;
        }
      }

      // 4. City validation (required, GCC locations only)
      const pincodeVal = (pincodeInput?.value || "").trim();
      const allowedCities = (rc && Array.isArray(rc.cities)) ? rc.cities : [];
      const matchedCity = allowedCities.find(c => c.toLowerCase() === pincodeVal.toLowerCase());
      if (!pincodeVal) {
        setFieldError(pincodeInput, pincodeError, "Please select your GCC city.");
        isValid = false;
        if (!firstInvalidInput) firstInvalidInput = pincodeInput;
      } else if (!matchedCity) {
        setFieldError(pincodeInput, pincodeError, `Only GCC locations are allowed. Please select a city in ${rc ? rc.name : "the GCC"}.`);
        isValid = false;
        if (!firstInvalidInput) firstInvalidInput = pincodeInput;
      }

      if (firstInvalidInput) {
        firstInvalidInput.focus();
      }

      return isValid;
    }

    function resetButtonUI(buttonText) {
      if (submitBtn) {
        submitBtn.disabled = false;
        if (submitText) submitText.textContent = buttonText || "Submit Registration";
        const spinner = document.getElementById("regSubmitArrow");
        if (spinner) {
          spinner.outerHTML =
            '<svg id="regSubmitArrow" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>';
        }
      }
    }

    // Submit handler
    form.addEventListener("submit", async function (e) {
      e.preventDefault();
      hideAlert();

      if (!validate()) return;

      const payload = {
        name: (nameInput?.value || "").trim(),
        mobile: (regCountry() ? regCountry().dialCode + " " : "") + (mobileInput?.value || "").replace(/[\s-]/g, "").replace(/^0+/, ""),
        email: (emailInput?.value || "").trim(),
        country: regCountry() ? regCountry().name : "",
        city: (pincodeInput?.value || "").trim(),
        pincode: (pincodeInput?.value || "").trim(),
        submittedAt: new Date().toLocaleString("en-GB", { timeZone: "Asia/Dubai" }),
        timestamp: new Date().toISOString()
      };

      // Set Loading UI
      if (submitBtn) {
        submitBtn.disabled = true;
        if (submitText) submitText.textContent = "Saving..";
        if (submitArrow) submitArrow.outerHTML = '<span class="reg-spinner" id="regSubmitArrow" aria-hidden="true"></span>';
      }

      // Send to Google Sheets via Apps Script Web App
      const scriptUrl = (AVM.CONFIG && AVM.CONFIG.GOOGLE_SCRIPT_URL) || "";
      const isConfigured = scriptUrl && !scriptUrl.includes("YOUR_SCRIPT_ID");

      // CASE 1: Web App URL is not set in .env
      if (!isConfigured) {
        resetButtonUI("Submit Registration");
        showAlert(
          "Not Stored in Google Sheets",
          "Google Apps Script Web App URL is not configured yet in <code>.env</code>. " +
          "Please add your Apps Script URL to <code>.env</code> and rebuild."
        );
        return;
      }

      let isSaved = false;
      let errorDetail = "";

      // CASE 2: Send data to Google Apps Script
      try {
        const params = new URLSearchParams();
        params.append("name", payload.name);
        params.append("mobile", payload.mobile);
        params.append("email", payload.email);
        params.append("pincode", payload.pincode);
        params.append("country", payload.country);
        params.append("city", payload.city);
        params.append("region", "GCC");
        params.append("timestamp", payload.submittedAt);

        const urlWithParams = scriptUrl + (scriptUrl.includes("?") ? "&" : "?") + params.toString();

        try {
          const response = await fetch(urlWithParams, {
            method: "POST",
            body: params
          });

          if (response.ok) {
            try {
              const data = await response.json();
              if (data && data.status === "error") {
                isSaved = false;
                errorDetail = data.message || "Script returned an error.";
              } else {
                isSaved = true;
              }
            } catch (jsonErr) {
              isSaved = true;
            }
          } else {
            isSaved = false;
            errorDetail = `Server response HTTP ${response.status}`;
          }
        } catch (corsErr) {
          // Fallback with mode: 'no-cors' when browser follows cross-origin redirect
          await fetch(urlWithParams, {
            method: "POST",
            mode: "no-cors",
            body: params
          });
          isSaved = true;
        }
      } catch (networkErr) {
        isSaved = false;
        errorDetail = networkErr.message || "Network error. Failed to reach Google Sheets.";
      }

      // Track Google Analytics event if available
      if (typeof window.gtag === "function") {
        try {
          window.gtag("event", "generate_lead", {
            event_category: "Registration",
            event_label: payload.name,
            value: isSaved ? 1 : 0
          });
        } catch (gaErr) {}
      }

      // CASE 3: IF DATA IS NOT STORED IN EXCEL / GOOGLE SHEET -> SHOW ERROR MESSAGE
      if (!isSaved) {
        resetButtonUI("Retry Submission");
        showAlert(
          "Data Not Stored in Google Sheets",
          `Unable to save your registration to Excel / Google Sheet (${escapeHtml(errorDetail)}). ` +
          `Your details are kept below so you don't have to retype them. Please check your internet connection or try again.`
        );
        return;
      }

      // CASE 4: IF PASS (STORED SUCCESSFULLY) -> SHOW SUCCESS MESSAGE
      resetButtonUI("Submit Registration");
      if (formWrap) formWrap.style.display = "none";
      if (successCard) {
        successCard.style.display = "block";
        if (successMsg) {
          successMsg.innerHTML =
            "Your registration details have been saved to the Google Sheet. Thank you, <strong>" +
            escapeHtml(payload.name) +
            "</strong>! Our team will contact you shortly at <strong>" +
            escapeHtml(payload.mobile) +
            "</strong>.";
        }
        if (waBtn) {
          const waText =
            `Hello AVMLabs GCC, I have registered on the website.\n` +
            `*Country:* ${payload.country}\n` +
            `*Name:* ${payload.name}\n` +
            `*Mobile:* ${payload.mobile}\n` +
            (payload.email ? `*Email:* ${payload.email}\n` : "") +
            `*City:* ${payload.city}`;
          waBtn.href = "https://wa.me/" + ((AVM.CONFIG && AVM.CONFIG.WHATSAPP_NUMBER) || "966506399959") + "?text=" + encodeURIComponent(waText);
        }
        successCard.scrollIntoView({ behavior: "smooth" });
      }
    });
  }

  return { init };
})();

// Auto-initialize when DOM is ready
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", function () {
    AVM.modules.registration.init();
  });
} else {
  AVM.modules.registration.init();
}
