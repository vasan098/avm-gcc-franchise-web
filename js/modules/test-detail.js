window.AVM = window.AVM || {};
AVM.modules = AVM.modules || {};

(function () {
  // Which tests' parameter breakdowns (see below) are expanded — starts
  // collapsed (heading + count only) so a test with a long panel like
  // CBC's 28 reportable results doesn't turn the drawer into one long
  // scroll by default; click to drop down and see them all. Keyed by
  // test code, mirrors panels-table.js's own `expanded` Set for "Tests
  // included" — not persisted, resets each session.
  const expandedParams = new Set();

  function formatDisplayTime(val) {
    if (val === null || val === undefined || val === "") return null;
    const str = String(val).trim();
    if (!str || /^(na|n\/a|-)$/i.test(str)) return null;
    if (/^\d*\.?\d+$/.test(str)) {
      const num = Number(str);
      if (!isNaN(num)) {
        let frac = num % 1;
        if (frac < 0) frac += 1;
        let totalMins = Math.round(frac * 24 * 60);
        if (totalMins >= 1440) totalMins = 0;
        let hrs = Math.floor(totalMins / 60);
        let mins = totalMins % 60;
        const ampm = hrs >= 12 ? "PM" : "AM";
        hrs = hrs % 12 || 12;
        const minsStr = mins < 10 ? "0" + mins : String(mins);
        return `${hrs}:${minsStr} ${ampm}`;
      }
    }
    return str.replace(/\s*:\s*/g, ":");
  }

  function ensureDrawerStyles() {
    let style = document.getElementById("lctDrawerStyles");
    if (!style) {
      style = document.createElement("style");
      style.id = "lctDrawerStyles";
      document.head.appendChild(style);
    }
    style.textContent = `
      .td-v3 {
        display: flex;
        flex-direction: column;
        gap: 18px;
        padding: 2px 0 20px;
        box-sizing: border-box;
      }
      .td-v3 .td-top {
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
      .td-v3 .code {
        display: inline-flex;
        align-items: center;
        align-self: flex-start;
        font-family: var(--font-mono, monospace);
        font-size: 11.5px;
        font-weight: 700;
        color: #1D4ED8;
        background: #E8F1FD;
        border: none;
        border-radius: 5px;
        padding: 3px 10px;
      }
      .td-v3 h1 {
        font-size: 18px;
        font-weight: 700;
        color: #0E2238;
        line-height: 1.35;
        margin: 0;
        letter-spacing: -0.01em;
      }
      .td-v3 section {
        background: transparent;
        border: none;
        border-radius: 0;
        padding: 0;
        box-shadow: none;
      }
      .td-v3 section h3 {
        font-size: 11.5px;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.05em;
        color: #0E2238;
        margin: 0 0 10px 0;
        padding-bottom: 6px;
        border-bottom: 1px solid #EDF2F7;
      }
      .td-v3 .grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 10px;
      }
      .td-v3 .fact {
        display: flex;
        flex-direction: column;
        gap: 4px;
        background: #FFFFFF;
        border: 1px solid #E5E9F0;
        border-radius: 8px;
        padding: 10px 14px;
      }
      .td-v3 .fact.full {
        grid-column: 1 / -1;
      }
      .td-v3 .fact small {
        font-size: 10.5px;
        text-transform: uppercase;
        letter-spacing: 0.04em;
        color: #64748B;
        font-weight: 600;
        display: block;
      }
      .td-v3 .fact b {
        font-size: 13.5px;
        color: #0E2238;
        font-weight: 600;
        line-height: 1.4;
        word-break: break-word;
        display: block;
      }
      .td-v3 .fact b.na,
      .td-v3 .na {
        color: #64748B;
        font-style: normal;
        font-weight: 500;
      }
      .td-v3 .td-badge {
        display: inline-flex;
        align-items: center;
        padding: 2px 9px;
        border-radius: 5px;
        font-size: 12px;
        font-weight: 600;
        line-height: 1.3;
      }
      .td-v3 .td-badge--no {
        background: #F1F5F9;
        border: 1px solid #E2E8F0;
        color: #475569;
      }
      .td-v3 .td-badge--yes {
        background: #E6F6EC;
        border: 1px solid #BBF7D0;
        color: #15803D;
      }
      .td-v3 .td-badge--info {
        background: #E8F1FD;
        border: 1px solid #BFDBFE;
        color: #1D4ED8;
      }
      .td-v3 .td-ext-link {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        color: #1B56A8;
        font-size: 13px;
        font-weight: 600;
        text-decoration: none;
        max-width: 100%;
      }
      .td-v3 .td-ext-link:hover {
        text-decoration: underline;
        color: #154588;
      }
      .td-v3 .td-ext-link__label {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        max-width: 240px;
      }
      .td-v3 .td-ext-link__icon {
        font-size: 13px;
        font-weight: 700;
        color: #1B56A8;
      }
      .td-v3 .note {
        background: #FFFFFF;
        border: 1px solid #E5E9F0;
        border-left: 3px solid #1B56A8;
        border-radius: 8px;
        padding: 12px 14px;
      }
      .td-v3 .note .clamp {
        font-size: 13px;
        line-height: 1.55;
        color: #334155;
        display: -webkit-box;
        -webkit-line-clamp: 3;
        -webkit-box-orient: vertical;
        overflow: hidden;
      }
      .td-v3 .note .clamp.open {
        display: block;
        -webkit-line-clamp: unset;
        overflow: visible;
      }
      .td-v3 .note .more {
        background: none;
        border: none;
        color: #1B56A8;
        font-weight: 600;
        font-size: 12.5px;
        cursor: pointer;
        padding: 6px 0 0 0;
        text-decoration: none;
        display: inline-flex;
        align-items: center;
        gap: 4px;
      }
      .td-v3 .note .more:hover {
        text-decoration: underline;
      }
      .td-v3 details {
        background: #FFFFFF;
        border: 1px solid #E5E9F0;
        border-radius: 8px;
        margin-top: 10px;
        padding: 11px 14px;
      }
      .td-v3 details summary {
        font-size: 13.5px;
        font-weight: 600;
        color: #0E2238;
        cursor: pointer;
        outline: none;
        list-style: none;
        display: flex;
        align-items: center;
        justify-content: space-between;
      }
      .td-v3 details summary::-webkit-details-marker {
        display: none;
      }
      .td-v3 details summary::after {
        content: "+";
        color: #64748B;
        font-size: 16px;
        font-weight: 500;
        line-height: 1;
      }
      .td-v3 details[open] summary::after {
        content: "−";
      }
      .td-v3 details p {
        font-size: 13px;
        color: #475569;
        line-height: 1.55;
        margin: 8px 0 0 0;
        padding: 0;
        border: none;
      }
      .td-v3 .td-tests-chips {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
      }
      .td-v3 .td-test-chip,
      .td-v3 .td-test-btn {
        display: inline-flex;
        align-items: center;
        gap: 7px;
        padding: 6px 12px;
        border-radius: 6px;
        background: #FFFFFF;
        border: 1px solid #E5E9F0;
        color: #0E2238;
        font-size: 12.5px;
        font-weight: 600;
        user-select: text;
        cursor: default;
      }
      .td-v3 .td-test-chip__num {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        min-width: 18px;
        height: 18px;
        border-radius: 4px;
        background: #E8F1FD;
        color: #1D4ED8;
        font-size: 10.5px;
        font-weight: 700;
        padding: 0 4px;
        line-height: 1;
      }
      .td-v3 .td-test-chip__text {
        line-height: 1.3;
      }
      .td-v3 .td-price-card,
      .td-v3 .price {
        background: #FFFFFF;
        border: 1px solid #E5E9F0;
        border-radius: 8px;
        padding: 2px 14px;
        display: flex;
        flex-direction: column;
        gap: 0;
      }
      .td-v3 .td-price-row,
      .td-v3 .price .row {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 10px 0;
        border-bottom: 1px solid #F1F5F9;
        font-size: 13.5px;
        color: #64748B;
      }
      .td-v3 .td-price-row:last-child,
      .td-v3 .price .row:last-child {
        border-bottom: none;
      }
      .td-v3 .td-price-row__label,
      .td-v3 .price .row span {
        font-weight: 500;
        color: #64748B;
        font-size: 13.5px;
      }
      .td-v3 .td-price-row__val,
      .td-v3 .price .row b {
        font-size: 14.5px;
        color: #0E2238;
        font-weight: 700;
        font-family: inherit;
      }
      .td-v3 .td-price-row--margin,
      .td-v3 .price .row.margin {
        border-top: none;
        padding-top: 10px;
        margin-top: 0;
      }
      .td-v3 .td-price--margin,
      .td-v3 .price .row.margin b {
        color: #15803D;
        font-size: 14.5px;
        font-weight: 700;
        background: transparent;
        border: none;
        padding: 0;
        border-radius: 0;
      }
      .td-v3 .foot {
        padding: 4px 0 0 0;
        margin-top: 2px;
        background: transparent;
        border: none;
      }
      .td-v3 .foot .add,
      .td-v3-add-btn {
        width: 100% !important;
        padding: 12px 20px !important;
        border-radius: 8px !important;
        font-weight: 700 !important;
        font-size: 14px !important;
        font-family: inherit !important;
        border: none !important;
        cursor: pointer !important;
        display: flex !important;
        align-items: center !important;
        justify-content: center !important;
        gap: 8px !important;
        transition: background 0.15s ease !important;
        text-align: center !important;
        box-sizing: border-box !important;
        box-shadow: none !important;
        transform: none !important;
      }
      .td-v3 .foot .add.btn--teal,
      .td-v3-add-btn.btn--teal {
        background: #1B56A8 !important;
        color: #FFFFFF !important;
      }
      .td-v3 .foot .add.btn--teal:hover,
      .td-v3-add-btn.btn--teal:hover {
        background: #154588 !important;
        transform: none !important;
      }
      .td-v3 .foot .add.btn--outline,
      .td-v3-add-btn.btn--outline {
        background: #EFF6FF !important;
        color: #1B56A8 !important;
        border: 1px solid #93C5FD !important;
      }
      .td-v3 .foot .add:disabled,
      .td-v3-add-btn:disabled {
        opacity: 0.6 !important;
        cursor: not-allowed !important;
      }

      /* Profile Drawer - Tests Included Accordion & Spacing Fixes */
      .cart-body .td-head {
        margin-bottom: 8px !important;
      }
      .cart-body .td-facts {
        display: grid !important;
        grid-template-columns: 1fr 1fr !important;
        gap: 8px !important;
        margin: 8px 0 12px !important;
        padding: 0 !important;
      }
      .cart-body .td-profile-breakdown,
      .td-profile-breakdown {
        display: flex !important;
        flex-direction: column !important;
        margin: 0 0 14px !important;
        padding: 0 !important;
      }
      .cart-body .td-tests-inc-header,
      .td-tests-inc-header {
        display: flex !important;
        align-items: center !important;
        gap: 8px !important;
        margin: 0 0 10px !important;
        padding: 0 !important;
      }
      .td-tests-inc-title {
        font-size: 15px;
        font-weight: 700;
        color: #0F172A;
      }
      .td-tests-inc-badge {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        min-width: 22px;
        height: 22px;
        padding: 0 6px;
        border-radius: 9999px;
        background: #E8F1FD;
        color: #1D4ED8;
        font-size: 11px;
        font-weight: 700;
      }
      .td-profile-groups {
        display: flex;
        flex-direction: column;
        border-top: 1px solid #F1F5F9;
      }
      .td-group-item {
        border-bottom: 1px solid #F1F5F9;
      }
      .td-group-header {
        width: 100%;
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 12px 2px;
        background: transparent;
        border: none;
        cursor: pointer;
        text-align: left;
        box-sizing: border-box;
        transition: background 0.15s ease;
      }
      .td-group-header:hover {
        background: #F8FAFC;
      }
      .td-group-left {
        display: flex;
        align-items: center;
        gap: 8px;
      }
      .td-group-title {
        font-size: 13px;
        font-weight: 700;
        color: #1E3A8A;
        letter-spacing: 0.02em;
      }
      .td-group-count {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        min-width: 20px;
        height: 20px;
        padding: 0 5px;
        border-radius: 9999px;
        background: #E8F1FD;
        color: #1D4ED8;
        font-size: 11px;
        font-weight: 700;
      }
      .td-group-icon {
        font-size: 18px;
        font-weight: 600;
        color: #64748B;
        width: 20px;
        text-align: right;
        line-height: 1;
      }
      .td-group-content {
        padding: 4px 2px 10px;
      }
      .td-tests-chips {
        display: flex !important;
        flex-wrap: wrap !important;
        gap: 8px !important;
      }
      .td-test-chip {
        display: inline-flex !important;
        align-items: center !important;
        padding: 5px 10px !important;
        background: #FFFFFF !important;
        border: 1px solid #E2E8F0 !important;
        border-radius: 6px !important;
        font-size: 11px !important;
        font-weight: 600 !important;
        color: #1E293B !important;
        box-shadow: 0 1px 2px rgba(0, 0, 0, 0.04) !important;
        line-height: 1.35 !important;
        text-transform: uppercase !important;
      }
      .td-test-chip--calc {
        background: #F8FAFC !important;
        border-style: dashed !important;
      }
      .cart-body .td-pricing,
      .td-pricing {
        margin-top: 10px !important;
        margin-bottom: 12px !important;
      }
    `;
  }

  function renderDubaiDetail(container, test, detail, onChange, loading, errorMsg) {
    const { money, escapeHtml: esc } = AVM.utils.formatters;
    const isPackage = Boolean(test.id && String(test.id).startsWith("dubai-")) ||
      ["PROFILE", "P8", "CUSTOM PROFILE", "OTHER PROFILE"].includes(String(test.productType || "").toUpperCase());
    const isAdded = isPackage
      ? AVM.state.cartPackages.has(test.id)
      : AVM.state.cart.has(test.code);

    const priceVal = (detail && typeof detail.price === "number")
      ? detail.price
      : (test.pricing ? test.pricing.b2c : test.b2c);
    const isFasting = detail ? Boolean(detail.isFasting) : Boolean(test.isFasting);
    const tatHrs = (detail && detail.processTat != null) ? Number(detail.processTat) : Number(test.processTat || 0);
    const tatStr = tatHrs > 0 ? (tatHrs >= 48 && tatHrs % 24 === 0 ? `${tatHrs / 24} days` : `${tatHrs} hrs`) : (test.tat || "—");
    const sampleTypes = (detail && Array.isArray(detail.sampleTypes) && detail.sampleTypes.length) ? detail.sampleTypes : [];
    const summary = (detail && detail.summary) || null;
    const profiles = (detail && Array.isArray(detail.profiles)) ? detail.profiles : [];
    const directTests = (detail && Array.isArray(detail.directTests)) ? detail.directTests : [];

    const cat = (AVM.data && AVM.data.getCatalog) ? AVM.data.getCatalog() : {};
    const cty = (AVM.CONFIG && AVM.CONFIG.COUNTRY) || {};
    const locId = cat.dubaiLocationId || cty.locationId || 6;
    const locCode = cat.dubaiLocationCode || cty.locationCode || "DUBL";
    const locName = cat.dubaiLocationName || cty.locationLabel || "Dubai, UAE";
    const curCode = (detail && detail.currencyCode) || test.currencyCode || cty.currency || "AED";

    const btnClass = isAdded ? "btn--outline" : "btn--teal";
    const btnLabel = isAdded ? "✓ Added to Profile" : "+ Add to Profile";

    let bodyHtml = "";
    if (loading) {
      bodyHtml = `
        <section>
          <h3>Included Profiles &amp; Parameters</h3>
          <div class="note"><div style="color:#524D78;font-size:13.5px;">Loading live parameters, sample types &amp; breakdown from ${esc(locName)} (${esc(locCode)} · #${locId})...</div></div>
        </section>`;
    } else if (errorMsg) {
      bodyHtml = `
        <section>
          <h3>Details</h3>
          <div class="note"><div style="color:#BE123C;font-size:13px;">${esc(errorMsg)}</div></div>
        </section>`;
    } else {
      if (summary) {
        bodyHtml += `
          <section>
            <h3>Parameter Summary</h3>
            <div class="grid">
              <div class="fact"><small>Profiles</small><b>${summary.profileCount ?? 0}</b></div>
              <div class="fact"><small>Tests</small><b>${summary.testCount ?? 0}</b></div>
              <div class="fact"><small>Calculated</small><b>${summary.calculatedCount ?? 0}</b></div>
              <div class="fact"><small>Total Parameters</small><b>${summary.totalParameterCount ?? 0}</b></div>
            </div>
          </section>`;
      }

      if (sampleTypes.length) {
        bodyHtml += `
          <section>
            <h3>Sample Types Required</h3>
            <div class="td-tests-chips">
              ${sampleTypes.map(s => `<div class="td-test-chip"><span class="td-test-chip__text">${esc(s)}</span></div>`).join("")}
            </div>
          </section>`;
      }

      if (profiles.length) {
        bodyHtml += `
          <section>
            <h3>Included Profiles (${profiles.length})</h3>
            <div class="td-profile-groups">
              ${profiles.map((prof, idx) => {
                const pTests = Array.isArray(prof.tests) ? prof.tests : [];
                const pCount = (prof.totals && prof.totals.totalParameterCount) || pTests.length;
                const openByDefault = idx === 0;
                const chips = [];
                pTests.forEach(pt => {
                  const unitStr = pt.unit && pt.unit.trim() ? ` (${pt.unit.trim()})` : "";
                  chips.push(`<div class="td-test-chip"><span class="td-test-chip__text">${esc(pt.testName || pt.testCode)}${esc(unitStr)}</span></div>`);
                  (pt.calculated || []).forEach(cp => {
                    const cUnit = cp.unit && cp.unit.trim() ? ` (${cp.unit.trim()})` : "";
                    chips.push(`<div class="td-test-chip td-test-chip--calc" title="Calculated parameter"><span class="td-test-chip__text">${esc(cp.parameterName || cp.parameterCode)}${esc(cUnit)} · Calc</span></div>`);
                  });
                });
                return `
                  <div class="td-group-item">
                    <button type="button" class="td-group-header" data-group-idx="${idx}" aria-expanded="${openByDefault}">
                      <div class="td-group-left">
                        <span class="td-group-title">${esc(prof.profileName || prof.profileCode)}</span>
                        <span class="td-group-count">${pCount}</span>
                      </div>
                      <span class="td-group-icon">${openByDefault ? "−" : "+"}</span>
                    </button>
                    <div class="td-group-content" id="tdGroupContent_${idx}" style="display:${openByDefault ? "block" : "none"};">
                      <div class="td-tests-chips">${chips.join("")}</div>
                    </div>
                  </div>`;
              }).join("")}
            </div>
          </section>`;
      }

      if (directTests.length) {
        const directChips = [];
        directTests.forEach(dt => {
          const unitStr = dt.unit && dt.unit.trim() ? ` (${dt.unit.trim()})` : "";
          directChips.push(`<div class="td-test-chip"><span class="td-test-chip__text">${esc(dt.testName || dt.testCode)}${esc(unitStr)}</span></div>`);
          (dt.calculated || []).forEach(cp => {
            const cUnit = cp.unit && cp.unit.trim() ? ` (${cp.unit.trim()})` : "";
            directChips.push(`<div class="td-test-chip td-test-chip--calc" title="Calculated parameter"><span class="td-test-chip__text">${esc(cp.parameterName || cp.parameterCode)}${esc(cUnit)} · Calc</span></div>`);
          });
        });
        bodyHtml += `
          <section>
            <h3>${profiles.length ? "Additional Direct Tests" : "Included Parameters"} (${directTests.length})</h3>
            <div class="td-tests-chips">${directChips.join("")}</div>
          </section>`;
      }
    }

    container.innerHTML = `
      <div class="td-v3">
        <div class="td-top">
          <span class="code">${esc(test.displayCode || test.code)} · ${esc(test.productType || (isPackage ? "PROFILE" : "TEST"))}</span>
          <h1>${esc((detail && detail.productName) || test.name)}</h1>
        </div>

        <section>
          <h3>${esc(locName)} Lab Specifications</h3>
          <div class="grid">
            <div class="fact"><small>Processing Lab</small><b>${esc(test.labCode || "AVM Labs")} (${esc(test.processedAt || "LPL")})</b></div>
            <div class="fact"><small>Location</small><b>${esc(locName)} · ${esc(locCode)} (#${locId})</b></div>
            <div class="fact"><small>Fasting</small><b><span class="td-badge ${isFasting ? "td-badge--info" : "td-badge--yes"}">${isFasting ? "Fasting Required" : "Non-Fasting"}</span></b></div>
            <div class="fact"><small>Process TAT</small><b>${esc(tatStr)}</b></div>
          </div>
        </section>

        ${bodyHtml}

        <section class="td-pricing-section">
          <h3>Official ${esc(locCode)} Price</h3>
          <div class="td-price-card price">
            <div class="td-price-row row margin">
              <span class="td-price-row__label">Price (${esc(curCode)})</span>
              <b class="td-price-row__val td-price--margin">${money(priceVal)}</b>
            </div>
          </div>
        </section>

        <div class="foot">
          <button type="button" class="td-v3-add-btn add ${btnClass}" id="tdAddBtn">${btnLabel}</button>
        </div>
      </div>`;

    container.querySelectorAll(".td-group-header").forEach(btn => {
      btn.onclick = () => {
        const isExp = btn.getAttribute("aria-expanded") === "true";
        btn.setAttribute("aria-expanded", String(!isExp));
        const icon = btn.querySelector(".td-group-icon");
        if (icon) icon.textContent = isExp ? "+" : "−";
        const idx = btn.dataset.groupIdx;
        const panel = container.querySelector(`#tdGroupContent_${idx}`);
        if (panel) panel.style.display = isExp ? "none" : "block";
      };
    });

    const addBtn = container.querySelector("#tdAddBtn");
    if (addBtn) {
      addBtn.onclick = () => {
        if (isPackage) {
          AVM.modules.profile.togglePackage(test);
        } else {
          AVM.modules.profile.toggleTest(test.code);
        }
        if (onChange) onChange();
        renderDubaiDetail(container, test, detail, onChange, false, null);
      };
    }
  }

  function renderTestDetail(container, test, onChange) {
    if (!container) return;
    ensureDrawerStyles();
    if (!test) {
      container.innerHTML = `<div class="td-empty">Test not found.</div>`;
      return;
    }

    // Live GCC location product detail API: GET /api/v1/price-list/{productId}?locationId={locId}
    if (test.isDubaiApi && test.productId && AVM.api && AVM.api.dubai) {
      const cat = (AVM.data && AVM.data.getCatalog) ? AVM.data.getCatalog() : {};
      const locId = cat.dubaiLocationId || (AVM.CONFIG && AVM.CONFIG.LOCATION_ID) || 6;
      const cached = AVM.api.dubai.getCachedDetail(test.productId, locId);
      if (cached) {
        renderDubaiDetail(container, test, cached, onChange, false, null);
        return;
      }
      renderDubaiDetail(container, test, null, onChange, true, null);
      const reqId = test.productId;
      container.dataset.dubaiPendingId = String(reqId);
      AVM.api.dubai.fetchProductDetail(reqId, locId)
        .then(detail => {
          if (container.dataset.dubaiPendingId !== String(reqId)) return;
          renderDubaiDetail(container, test, detail, onChange, false, null);
        })
        .catch(err => {
          if (container.dataset.dubaiPendingId !== String(reqId)) return;
          renderDubaiDetail(container, test, null, onChange, false, "Could not load detailed parameters from Dubai API. Please try again.");
          console.warn("Dubai product detail API error:", err);
        });
      return;
    }

    const { money, escapeHtml: esc } = AVM.utils.formatters;
    const { margin } = AVM.modules.calculations;
    const { byCode } = AVM.data.getCatalog();

    const isLct = Boolean(test.processedAt && /lct/i.test(String(test.processedAt))) ||
      Boolean(test.lab && /lct/i.test(String(test.lab))) ||
      Boolean(test.isLct === true) ||
      Boolean(test.lctMeta) ||
      Boolean(test.id && String(test.id).startsWith("lct-"));

    // Part of a fixed-price profile bundle already in the cart (e.g. via
    // Vitamin Profile) — same blocked treatment as a conflicting test
    // rather than a "✓ Added to Profile" that would look freely removable
    // here but actually just quietly pull it out of that profile (see
    // profile.js's packageOwning/toggleTest).
    const isPackage = Boolean(test.items && test.id) ||
      Boolean(test.codes && test.id) ||
      Boolean(test.isProfile) ||
      Boolean(test.pricing) ||
      Boolean(test.id && (String(test.id).startsWith("pkg-") || String(test.id).startsWith("crl-") || String(test.id).startsWith("lct-"))) ||
      Boolean(AVM.data.getCatalog().packageById && AVM.data.getCatalog().packageById[test.id || test.code]);

    const pkgPricing = (isPackage && AVM.modules.calculations && AVM.modules.calculations.packagePricing)
      ? AVM.modules.calculations.packagePricing(test)
      : null;
    const b2bVal = (pkgPricing && pkgPricing.b2b != null)
      ? pkgPricing.b2b
      : ((test.pricing && test.pricing.b2b != null) ? test.pricing.b2b : (test.b2b != null ? test.b2b : 0));
    const b2cVal = (pkgPricing && pkgPricing.b2c != null)
      ? pkgPricing.b2c
      : ((test.pricing && test.pricing.b2c != null) ? test.pricing.b2c : (test.b2c != null ? test.b2c : 0));
    const pcclmVal = (pkgPricing && pkgPricing.margin != null)
      ? pkgPricing.margin
      : ((test.pricing && test.pricing.margin != null)
          ? test.pricing.margin
          : (test.cra != null ? test.cra : ((b2cVal != null && b2bVal != null) ? Math.round(b2cVal - b2bVal) : 0)));

    const owner = !isPackage && test.code ? AVM.modules.profile.packageOwning(test.code) : null;
    const isAdded = isPackage
      ? AVM.state.cartPackages.has(test.id)
      : (!owner && AVM.state.cart.has(test.code));
    const conflictCode = !isPackage && !isAdded && !owner ? AVM.modules.profile.conflictingCodeFor(test.code) : null;
    const conflictTest = conflictCode ? byCode[conflictCode] : null;

    let btnClass = "btn--teal";
    let btnLabel = isAdded ? "✓ Added to Profile" : "+ Add to Profile";
    let btnDisabled = "";
    let btnNote = "";
    if (owner) {
      btnClass = "btn--outline";
      btnLabel = "Blocked — already in " + esc(owner.name);
      btnDisabled = "disabled";
      btnNote = `<p class="td-note">Already included in ${esc(owner.name)}. Remove it from there to change it.</p>`;
    } else if (isAdded) {
      btnClass = "btn--outline";
      btnLabel = "✓ Added to Profile";
    } else if (conflictTest) {
      btnClass = "btn--outline";
      btnLabel = "Blocked — conflicts with " + esc(conflictTest.name);
      btnDisabled = "disabled";
      btnNote = `<p class="td-note">Already covered by ${esc(conflictTest.name)} in your profile. Remove it first to add this instead.</p>`;
    }

    // Parameters / included tests breakdown
    let params = [];
    if (test.parameters && Array.isArray(test.parameters) && test.parameters.length > 0) {
      params = test.parameters.map(p => typeof p === "string" ? { name: p } : p);
    } else if (test.items && Array.isArray(test.items) && test.items.length > 0) {
      params = test.items.map(p => typeof p === "string" ? { name: p } : (p && p.name ? p : { name: String(p) }));
    } else if (isPackage && test.codes && Array.isArray(test.codes) && test.codes.length > 0) {
      params = test.codes.map(c => {
        const t = byCode[c] || byCode[String(c).toUpperCase()];
        return t ? { name: t.name, code: t.code, id: t.code } : { name: String(c) };
      });
      if (test.calculatedParams && Array.isArray(test.calculatedParams)) {
        params.push(...test.calculatedParams.map(cp => ({ name: typeof cp === "string" ? cp : (cp.name || String(cp)) })));
      }
    } else if (test.code) {
      params = AVM.data.getParametersForTest(test.code);
    }
    const hasBreakdown = params.length > 1 || (params[0] && params[0].id) || isPackage;
    const paramsOpen = expandedParams.has(test.code || test.id);
    const paramsSection = hasBreakdown && !isPackage ? `
      <div class="td-params">
        <button type="button" class="td-params__toggle" id="tdParamsToggle" aria-expanded="${paramsOpen}">
          ${paramsOpen ? "▴" : "▾"} ${params.length} parameter${params.length !== 1 ? "s" : ""} included
        </button>
        ${paramsOpen ? `
        <div class="td-tests-chips" style="margin-top: 8px;">
          ${params.map(p => `
            <div class="td-test-chip td-test-btn">
              <span class="td-test-chip__text">${esc(p.name)}${p.unit ? ` <span class="td-params__unit">(${esc(p.unit)})</span>` : ""}</span>
            </div>
          `).join(" ")}
        </div>` : ""}
      </div>` : "";

    function resolveDocLink(item, fallbackLabel) {
      if (!item) return null;
      let url = null;
      let text = null;
      if (typeof item === "string") {
        const str = item.trim();
        if (str.startsWith("http://") || str.startsWith("https://")) {
          url = str;
        } else if (str.includes("drive.google.com")) {
          const match = str.match(/https?:\/\/[^\s]+|drive\.google\.com\/[^\s]+/i);
          if (match) url = match[0].startsWith("http") ? match[0] : ("https://" + match[0]);
        } else if (str && str !== "NA" && str !== "-" && str !== "null" && str !== "undefined") {
          text = str;
        }
      } else if (typeof item === "object") {
        url = item.url || item.href || item.hyperlink || null;
        text = item.text || null;
        if (!url && typeof text === "string") {
          if (text.startsWith("http://") || text.startsWith("https://")) {
            url = text;
          } else if (text.includes("drive.google.com")) {
            const match = text.match(/https?:\/\/[^\s]+|drive\.google\.com\/[^\s]+/i);
            if (match) url = match[0].startsWith("http") ? match[0] : ("https://" + match[0]);
          }
        }
      }
      if (url) {
        url = url.replace(/&amp;/g, "&");
      }
      if (!url && !text) return null;
      const label = text && text.length < 60 ? text : (fallbackLabel || "Download Document");
      return { url, text, label };
    }

    function formatDocLinkHtml(docObj, fallbackLabel) {
      if (!docObj) return `<span class="na">—</span>`;
      if (docObj.url) {
        return `
          <a href="${esc(docObj.url)}" target="_blank" rel="noopener noreferrer" class="td-ext-link" title="${esc(docObj.label || docObj.url)}">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line></svg>
            <span class="td-ext-link__label">${esc(docObj.label)}</span>
            <span class="td-ext-link__icon">↗</span>
          </a>
        `;
      }
      if (docObj.text) {
        return `<span class="td-doc-name">${esc(docObj.text)}</span>`;
      }
      return `<span class="na">—</span>`;
    }

    const reportLink = resolveDocLink(test.reportTemplate || (test.lctMeta && test.lctMeta.reportTemplate), "Sample Report Template");
    const reportHtml = formatDocLinkHtml(reportLink, "Sample Report Template");

    const consentLink = resolveDocLink(test.consentUrl || (test.lctMeta && test.lctMeta.consentUrl), "Consent Form");
    const consentHtml = formatDocLinkHtml(consentLink, "Consent Form");

    if (isLct) {
      // Requested clinical and operational specification fields for LCT Menu
      const cleanTitle = (test.name || "").replace(/\*$/, "").trim();
      const techVal = test.tech || test.technology || "Specialised / Bio-Functional";
      const sampleVal = test.sample || test.sampleType || "Not specified";
      const containerVal = test.container || "Not specified";
      const volumeVal = test.sampleVolume || "Not specified";
      const tempVal = test.storageTemp || "Ambient / 2–8°C";
      const specimenPrepVal = test.specimenPrep || null;
      const patientPrepVal = test.patientPrep || null;
      const deptVal = test.department || "Specialised Diagnostics";
      const utilityVal = test.clinicalUtility || null;
      const pkgInfoVal = test.pkgInfo && test.pkgInfo !== "NA" && test.pkgInfo !== "Individual Test" ? test.pkgInfo : null;
      const classVal = test.serviceClassification || test.category || "LCT Specialised";
      const specialtyVal = test.specialty || "General Specialised";
      const schedDaysVal = test.testScheduleDays || "Daily";
      const rawSchedTime = formatDisplayTime(test.testScheduleTime);
      const schedTimeVal = (rawSchedTime && rawSchedTime.toLowerCase() !== schedDaysVal.toLowerCase()) ? rawSchedTime : null;
      const reportedVal = test.reportedOn || "As per TAT";
      const tatVal = test.tat || "As scheduled";

      const marginAmt = margin(test);

      const isNabl = test.nablSymbol && /yes|y/i.test(String(test.nablSymbol).trim());
      const nablDisplay = isNabl ? "Yes" : "No";

      const isConsentReq = test.consentRequired && /yes|y/i.test(String(test.consentRequired).trim());
      const consentDisplay = isConsentReq ? "Yes" : "No";
      const showConsentUrl = isConsentReq || Boolean(consentLink && consentLink.url);

      const hasFasting = patientPrepVal && /fasting/i.test(patientPrepVal) && !/not required/i.test(patientPrepVal);

      container.innerHTML = `
        <div class="td-v3">
          <div class="td-top">
            <span class="code">${esc(test.displayCode || test.code || (isPackage ? "PROFILE" : "TEST"))}</span>
            <h1>${esc(cleanTitle)}</h1>
          </div>

          <!-- 1. ABOUT THIS TEST / PROFILE -->
          <section>
            <h3>${isPackage ? "About this profile" : "About this test"}</h3>
            <div class="grid">
              <div class="fact"><small>Technology</small><b>${esc(techVal)}</b></div>
              <div class="fact"><small>Sample type</small><b>${esc(sampleVal)}</b></div>
              <div class="fact"><small>Department</small><b>${esc(deptVal)}</b></div>
              <div class="fact"><small>Specialty</small><b>${esc(specialtyVal)}</b></div>
              <div class="fact full"><small>NABL</small><b><span class="${isNabl ? "td-badge td-badge--yes" : "td-badge td-badge--no"}">${nablDisplay}</span></b></div>
            </div>
          </section>

          <!-- 2. CLINICAL UTILITY -->
          ${utilityVal ? `
          <section>
            <h3>Clinical utility</h3>
            <div class="note">
              <div class="clamp" id="tdUtility">${esc(utilityVal)}</div>
              <button type="button" class="more" id="tdMoreBtn" hidden>Read more</button>
            </div>
          </section>` : ""}

          <!-- 3. SCHEDULE & TURNAROUND -->
          <section>
            <h3>Schedule &amp; turnaround</h3>
            <div class="grid">
              <div class="fact full"><small>Test schedule</small><b>${esc(schedDaysVal)}${schedTimeVal ? ` (${esc(schedTimeVal)})` : ""}</b></div>
              <div class="fact"><small>Reported on</small><b>${esc(reportedVal)}</b></div>
              <div class="fact"><small>TAT</small><b>${esc(tatVal)}</b></div>
            </div>
          </section>

          <!-- 4. SAMPLE COLLECTION -->
          <section>
            <h3>Sample collection</h3>
            <div class="grid">
              <div class="fact"><small>Sample container</small><b>${esc(containerVal)}</b></div>
              <div class="fact"><small>Specimen volume</small><b class="${volumeVal === "Not specified" || volumeVal === "NA" ? "na" : ""}">${esc(volumeVal)}</b></div>
              <div class="fact full"><small>Shipping / storage temperature</small><b>${esc(tempVal)}</b></div>
            </div>
            <details ${specimenPrepVal ? "open" : ""}>
              <summary>Specimen preparation</summary>
              <p>${esc(specimenPrepVal || "Standard specimen preparation as per laboratory protocol.")}</p>
            </details>
            <details ${hasFasting ? "open" : ""}>
              <summary>Patient preparation</summary>
              <p>${esc(patientPrepVal || "No special preparation required.")}</p>
            </details>
          </section>

          <!-- 5. CONSENT & DOCUMENTATION -->
          <section>
            <h3>Consent &amp; documentation</h3>
            <div class="grid">
              <div class="fact full">
                <small>Consent form required</small>
                <b><span class="${isConsentReq ? "td-badge td-badge--info" : "td-badge td-badge--no"}">${consentDisplay}</span></b>
              </div>
              ${showConsentUrl && consentLink && consentLink.url ? `
              <div class="fact full">
                <small>Consent form URL</small>
                <b>${consentHtml}</b>
              </div>` : ""}
              <div class="fact full">
                <small>Test report (Dummy report)</small>
                <b>${reportHtml}</b>
              </div>
            </div>
          </section>

          <!-- 6. PACKAGE INFORMATION (only if not a package itself and has info) -->
          ${!isPackage && pkgInfoVal ? `
          <section>
            <h3>Package information</h3>
            <div class="note"><div>${esc(pkgInfoVal)}</div></div>
          </section>` : ""}

          <!-- 6B. TESTS INCLUDED (For Profiles) -->
          ${isPackage && params.length ? `
          <section>
            <h3>Tests included (${params.length})</h3>
            <div class="td-tests-chips" role="list">
              ${params.map(p => `
                <div class="td-test-chip td-test-btn" role="listitem">
                  <span class="td-test-chip__text">${esc(p.name || p)}</span>
                </div>
              `).join(" ")}
            </div>
          </section>` : paramsSection}

          <!-- 7. PRICING -->
          <section class="td-pricing-section">
            <h3>Pricing</h3>
            <div class="td-price-card price">
              <div class="td-price-row row">
                <span class="td-price-row__label">B2B price</span>
                <b class="td-price-row__val td-price--b2b">${money(b2bVal)}</b>
              </div>
              <div class="td-price-row row">
                <span class="td-price-row__label">B2C price</span>
                <b class="td-price-row__val td-price--b2c">${money(b2cVal)}</b>
              </div>
              <div class="td-price-row td-price-row--margin row margin">
                <span class="td-price-row__label">PCCLM</span>
                <b class="td-price-row__val td-price--margin">+${money(pcclmVal)}</b>
              </div>
            </div>
          </section>

          <!-- 8. FOOTER ACTION -->
          ${btnNote}
          <div class="foot">
            <button type="button" class="td-v3-add-btn add ${btnClass}" id="tdAddBtn" ${btnDisabled}>${btnLabel}</button>
          </div>
        </div>
      `;
    } else if (isPackage) {
      const cat = AVM.data.getCatalog ? AVM.data.getCatalog() : {};
      const packageById = cat.packageById || {};
      const byCodeMap = cat.byCode || {};
      const rawPkg = test.pkg || packageById[test.id || test.code] || test;
      const groups = (rawPkg.groups && rawPkg.groups.length) ? rawPkg.groups : (test.groups && test.groups.length ? test.groups : []);
      const testCount = (AVM.modules.calculations && AVM.modules.calculations.packageTestCount)
        ? AVM.modules.calculations.packageTestCount(rawPkg, rawPkg.items || [])
        : (test.testCount || params.length || 1);

      let groupsHtml = "";
      if (groups && groups.length > 0) {
        const sortedGroups = groups.slice().sort((a, b) => {
          const nameA = String(a.label || a.name || "").trim();
          const nameB = String(b.label || b.name || "").trim();
          return nameA.localeCompare(nameB);
        });

        groupsHtml = `
          <div class="td-profile-groups">
            ${sortedGroups.map((g, gIdx) => {
              const resolved = (g.codes || []).map(c => byCodeMap[c] || byCodeMap[String(c).toUpperCase()]).filter(Boolean);
              const calcParams = g.calculatedParams || [];
              const gCount = (AVM.modules.calculations && AVM.modules.calculations.packageTestCount)
                ? AVM.modules.calculations.packageTestCount({ calculatedParams: calcParams }, resolved)
                : (resolved.length + calcParams.length || 1);

              const rawTitle = g.label || (resolved[0] && resolved[0].name) || (g.codes && g.codes[0]) || "";
              const groupTitle = esc(rawTitle).toUpperCase();

              let chipsHtml = "";
              if (resolved.length || calcParams.length) {
                chipsHtml = `
                  <div class="td-tests-chips">
                    ${resolved.map(m => `
                      <div class="td-test-chip">
                        <span class="td-test-chip__text">${esc(m.name)}</span>
                      </div>
                    `).join("")}
                    ${calcParams.map(cp => `
                      <div class="td-test-chip td-test-chip--calc">
                        <span class="td-test-chip__text">${esc(cp)}</span>
                      </div>
                    `).join("")}
                  </div>`;
              } else {
                chipsHtml = `
                  <div class="td-tests-chips">
                    <div class="td-test-chip">
                      <span class="td-test-chip__text">${groupTitle}</span>
                    </div>
                  </div>`;
              }

              return `
                <div class="td-group-item">
                  <button type="button" class="td-group-header" data-group-idx="${gIdx}" aria-expanded="false">
                    <div class="td-group-left">
                      <span class="td-group-title">${groupTitle}</span>
                      <span class="td-group-count">${gCount}</span>
                    </div>
                    <span class="td-group-icon">+</span>
                  </button>
                  <div class="td-group-content" id="tdGroupContent_${gIdx}" style="display: none;">
                    ${chipsHtml}
                  </div>
                </div>`;
            }).join("")}
          </div>`;
      } else if (params.length > 0) {
        groupsHtml = `
          <div class="td-profile-groups">
            <div class="td-group-content" style="padding-top: 6px; display: block;">
              <div class="td-tests-chips">
                ${params.map(p => `
                  <div class="td-test-chip">
                    <span class="td-test-chip__text">${esc(p.name || p)}</span>
                  </div>
                `).join("")}
              </div>
            </div>
          </div>`;
      }

      container.innerHTML = `
        <div class="td-head">
          <span class="cell-code">${esc(test.displayCode || test.code || "PROFILE")}</span>
          <h2>${esc(test.name)}</h2>
          <div class="td-tags">
            <span class="tech-pill">${esc(test.tech || "Specialised / Bio-Functional")}</span>
          </div>
        </div>
        <dl class="td-facts">
          <div><dt>SAMPLE</dt><dd>${esc(test.sample || "SERUM")}</dd></div>
          <div><dt>PROCESSED AT</dt><dd>${esc(test.processedAt || "LPL")}</dd></div>
        </dl>
        <div class="td-profile-breakdown">
          <div class="td-tests-inc-header">
            <span class="td-tests-inc-title">Tests included</span>
            <span class="td-tests-inc-badge">${testCount}</span>
          </div>
          ${groupsHtml}
        </div>
        <div class="td-pricing td-price-card">
          <div class="td-price-row"><span>B2B</span><b>${money(b2bVal)}</b></div>
          <div class="td-price-row"><span>B2C</span><b>${money(b2cVal)}</b></div>
          <div class="td-price-row td-price-row--margin is-profit"><span title="Includes Promotion, Collection, Consumables, Logistics & Margin">PCCLM</span><b>+${money(pcclmVal)}</b></div>
        </div>
        ${btnNote}
        <button type="button" class="td-v3-add-btn btn ${btnClass} td-add-btn" id="tdAddBtn" ${btnDisabled}>${btnLabel}</button>
      `;

      container.querySelectorAll(".td-group-header").forEach(btn => {
        btn.onclick = () => {
          const isExp = btn.getAttribute("aria-expanded") === "true";
          btn.setAttribute("aria-expanded", String(!isExp));
          const icon = btn.querySelector(".td-group-icon");
          if (icon) icon.textContent = isExp ? "+" : "−";
          const idx = btn.dataset.groupIdx;
          const panel = container.querySelector(`#tdGroupContent_${idx}`);
          if (panel) {
            panel.style.display = isExp ? "none" : "block";
          }
        };
      });
    } else {
      // Default view for standard tests (LPL, CRL)
      container.innerHTML = `
        <div class="td-head">
          <span class="cell-code">${esc(test.displayCode || test.code || (isPackage ? "PROFILE" : "TEST"))}</span>
          <h2>${esc(test.name)}</h2>
          ${test.aliases && test.aliases.length ? `<p class="td-aliases">(also known as ${esc(test.aliases.join(", "))})</p>` : ""}
          <div class="td-tags">
            <span class="tech-pill">${esc(test.tech || (isPackage ? "Profile" : "General"))}</span>
          </div>
        </div>
        <dl class="td-facts">
          <div class="${(test.sample && test.sample.length > 30) ? "td-facts--full" : ""}"><dt>Sample</dt><dd>${esc(test.sample || "Serum")}</dd></div>
          <div><dt>Processed At</dt><dd>${esc(test.processedAt || "LPL")}</dd></div>
          ${test.tat ? `<div><dt>TAT</dt><dd>${esc(test.tat)}</dd></div>` : ""}
          ${test.container ? `<div><dt>Container</dt><dd>${esc(test.container)}</dd></div>` : ""}
          ${test.analyzer ? `<div><dt>Analyzer</dt><dd>${esc(test.analyzer)}</dd></div>` : ""}
          ${reportLink && reportLink.url ? `<div class="td-facts--full"><dt>Test Report</dt><dd><a href="${esc(reportLink.url)}" target="_blank" rel="noopener noreferrer" class="td-ext-link">${esc(reportLink.label)} ↗</a></dd></div>` : ""}
          ${consentLink && consentLink.url ? `<div class="td-facts--full"><dt>Consent Form</dt><dd><a href="${esc(consentLink.url)}" target="_blank" rel="noopener noreferrer" class="td-ext-link">${esc(consentLink.label)} ↗</a></dd></div>` : ""}
        </dl>
        <div class="td-pricing td-price-card">
          <div class="td-price-row"><span>B2B</span><b>${money(b2bVal)}</b></div>
          <div class="td-price-row"><span>B2C</span><b>${money(b2cVal)}</b></div>
          <div class="td-price-row td-price-row--margin is-profit"><span title="Includes Promotion, Collection, Consumables, Logistics & Margin">PCCLM</span><b>+${money(pcclmVal)}</b></div>
        </div>
        ${isPackage && params.length ? `
        <div class="td-tests-chips" style="padding:0 var(--space-2); margin-top: 10px;">
          ${params.map(p => `
            <div class="td-test-chip td-test-btn">
              <span class="td-test-chip__text">${esc(p.name || p)}</span>
            </div>
          `).join(" ")}
        </div>` : paramsSection}
        ${btnNote}
        <button type="button" class="td-v3-add-btn btn ${btnClass} td-add-btn" id="tdAddBtn" ${btnDisabled}>${btnLabel}</button>
      `;
    }

    const moreBtn = container.querySelector("#tdMoreBtn");
    const utilityBox = container.querySelector("#tdUtility");
    if (moreBtn && utilityBox) {
      requestAnimationFrame(() => {
        const overflows = utilityBox.scrollHeight > utilityBox.clientHeight + 2 || (utilityBox.textContent || "").length > 150;
        moreBtn.hidden = !overflows;
      });
      moreBtn.onclick = () => {
        const isOpen = utilityBox.classList.toggle("open");
        moreBtn.textContent = isOpen ? "Show less" : "Read more";
      };
    }

    const paramsToggle = container.querySelector("#tdParamsToggle");
    if (paramsToggle) {
      paramsToggle.onclick = () => {
        const key = test.code || test.id;
        if (expandedParams.has(key)) expandedParams.delete(key);
        else expandedParams.add(key);
        renderTestDetail(container, test, onChange);
      };
    }

    const addBtn = container.querySelector("#tdAddBtn");
    if (addBtn) {
      addBtn.onclick = () => {
        if (conflictTest || owner) return;
        if (isPackage) {
          const cat = AVM.data.getCatalog ? AVM.data.getCatalog() : {};
          const packageById = cat.packageById || {};
          const pkgObj = test.pkg || packageById[test.id || test.code] || test;
          if (AVM.modules.profile && AVM.modules.profile.togglePackage) {
            AVM.modules.profile.togglePackage(pkgObj);
          } else if (AVM.modules.profile) {
            const isAct = AVM.modules.profile.isPackageActive ? AVM.modules.profile.isPackageActive(pkgObj) : AVM.state.cartPackages.has(pkgObj.id || test.id);
            if (isAct) AVM.modules.profile.removePackage(pkgObj);
            else AVM.modules.profile.addPackage(pkgObj);
          }
        } else {
          AVM.modules.profile.toggleTest(test.code);
        }
        if (onChange) onChange();
        let updated = null;
        if (isPackage) {
          const cat = AVM.data.getCatalog ? AVM.data.getCatalog() : {};
          updated = (cat.packageById && cat.packageById[test.id || test.code]) || test.pkg || test;
        } else {
          updated = AVM.data.getTestByCode(test.code);
        }
        renderTestDetail(container, updated, onChange);
      };
    }
  }

  function openTestDetail(codeOrObj, onChange) {
    let test = null;
    if (typeof codeOrObj === "object" && codeOrObj !== null) {
      test = codeOrObj.pkg || codeOrObj;
    } else {
      const code = String(codeOrObj || "");
      const cat = AVM.data.getCatalog ? AVM.data.getCatalog() : {};
      if (cat.packageById && cat.packageById[code]) {
        test = cat.packageById[code];
      } else if (cat.packages) {
        test = cat.packages.find(p => p.code === code || p.id === code || p.displayCode === code || p.name === code);
        if (!test) {
          const lower = code.toLowerCase();
          test = cat.packages.find(p =>
            (p.id && p.id.toLowerCase() === lower) ||
            (p.code && p.code.toLowerCase() === lower) ||
            (p.name && p.name.toLowerCase() === lower) ||
            (p.name && p.name.replace(/\*$/, '').trim().toLowerCase() === lower.replace(/\*$/, '').trim())
          );
        }
      }
      if (!test) {
        test = AVM.data.getTestByCode(code);
      }
    }
    const drawer = document.getElementById("testDetailDrawer");
    const overlay = document.getElementById("testDetailOverlay");
    const body = document.getElementById("testDetailBody");
    if (!drawer || !overlay || !body) return;

    // Reset scroll position before rendering so drawer always opens from start
    body.scrollTop = 0;
    body.scrollLeft = 0;
    drawer.scrollTop = 0;
    if (typeof body.scrollTo === "function") {
      body.scrollTo({ top: 0, left: 0, behavior: "instant" });
    }

    renderTestDetail(body, test, onChange);

    // Reset scroll again immediately after innerHTML is populated
    body.scrollTop = 0;
    body.scrollLeft = 0;
    drawer.scrollTop = 0;
    if (typeof body.scrollTo === "function") {
      body.scrollTo({ top: 0, left: 0, behavior: "instant" });
    }

    if (AVM.track && test) {
      const trackVal = Number(test.b2c != null ? test.b2c : (test.pricing ? test.pricing.b2c : 0)) || 0;
      AVM.track("view_item", {
        currency: "INR",
        value: trackVal,
        items: [{ item_id: test.code || test.id, item_name: test.name, price: trackVal }],
      });
    }

    drawer.classList.add("open");
    overlay.classList.add("open");

    // Lock page background scroll and hide total website scrollbar
    document.documentElement.classList.add("drawer-open");
    document.body.classList.add("drawer-open");

    // Re-verify scroll on next paint frames to guarantee it starts at top regardless of browser reflow
    requestAnimationFrame(() => {
      body.scrollTop = 0;
      body.scrollLeft = 0;
      drawer.scrollTop = 0;
      if (typeof body.scrollTo === "function") {
        body.scrollTo({ top: 0, left: 0, behavior: "instant" });
      }
      setTimeout(() => {
        body.scrollTop = 0;
        drawer.scrollTop = 0;
        if (typeof body.scrollTo === "function") {
          body.scrollTo({ top: 0, left: 0, behavior: "instant" });
        }
      }, 30);
    });
  }

  function closeTestDetail() {
    const drawer = document.getElementById("testDetailDrawer");
    const overlay = document.getElementById("testDetailOverlay");
    const body = document.getElementById("testDetailBody");
    if (drawer) {
      drawer.classList.remove("open");
      drawer.scrollTop = 0;
    }
    if (overlay) overlay.classList.remove("open");
    if (body) {
      body.scrollTop = 0;
      body.scrollLeft = 0;
      if (typeof body.scrollTo === "function") {
        body.scrollTo({ top: 0, left: 0, behavior: "instant" });
      }
    }

    // Unlock page background scroll if no other drawer is open
    const anyOpen = document.querySelector(".cart-drawer.open:not(#testDetailDrawer), .filters-drawer.open");
    if (!anyOpen) {
      document.documentElement.classList.remove("drawer-open");
      document.body.classList.remove("drawer-open");
    }
  }

  let escHandlerWired = false;
  function wireTestDetailDrawer() {
    const closeBtn = document.getElementById("closeTestDetail");
    const overlay = document.getElementById("testDetailOverlay");
    if (closeBtn) closeBtn.onclick = closeTestDetail;
    if (overlay) overlay.onclick = closeTestDetail;
    // Unlike the two `.onclick =` assignments above (idempotent by nature —
    // reassigning just replaces the handler), addEventListener stacks a new
    // listener on every call. Guard so a defensive/duplicate call to this
    // function can't make Escape close the drawer more than once per press.
    if (!escHandlerWired) {
      document.addEventListener("keydown", e => { if (e.key === "Escape") closeTestDetail(); });
      escHandlerWired = true;
    }
  }

  AVM.modules.testDetail = { renderTestDetail, openTestDetail, closeTestDetail, wireTestDetailDrawer };
})();
