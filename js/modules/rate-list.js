window.AVM = window.AVM || {};
AVM.modules = AVM.modules || {};

(function () {
  const state = AVM.state;

  const SORTERS = {
    name: (a, b) => a.name.localeCompare(b.name),
    "b2b-asc": (a, b) => a.b2b - b.b2b,
    "b2b-desc": (a, b) => b.b2b - a.b2b,
    "b2c-asc": (a, b) => a.b2c - b.b2c,
    "b2c-desc": (a, b) => b.b2c - a.b2c,
    "margin-asc": (a, b) => (a.b2c - a.b2b) - (b.b2c - b.b2b),
    "margin-desc": (a, b) => (b.b2c - b.b2b) - (a.b2c - a.b2b),
    sr: defaultSort,
  };

  // Default order:
  // - Tests tab (!isAllView): UTSH test first, then LPL+CRL (high -> low) followed by LCT (high -> low).
  // - All tab (isAllView): all rows (tests and profiles) by cost: LPL+CRL (high -> low) followed by LCT (high -> low).
  function isUtsh(t) {
    return !t.isProfile && String(t.code || t.displayCode || "").toUpperCase() === "UTSH";
  }
  function profileGroup(t) {
    return String(t.processedAt || "LPL").toUpperCase() === "LCT" ? 1 : 0;
  }
  function defaultSort(a, b, pinUtsh = true) {
    if (pinUtsh) {
      const ua = isUtsh(a), ub = isUtsh(b);
      if (ua !== ub) return ua ? -1 : 1;
    }
    // (LPL+CRL) high -> low by cost, then LCT high -> low.
    const g = profileGroup(a) - profileGroup(b);
    if (g) return g;
    const diff = (b.b2c || 0) - (a.b2c || 0);
    if (diff) return diff;
    return a.sr - b.sr;
  }

  function formatSamplePreview(raw) {
    const full = (raw || "").trim();
    if (!full) return { full: "", title: "", short: "", isLong: false };
    const title = full.replace(/\s*\r?\n\s*/g, ", ");
    const firstLine = full.split(/\r?\n/)[0].trim();
    const hasMoreLines = /\r?\n/.test(full);
    if (full.length <= 24 && !hasMoreLines) {
      return { full, title, short: full, isLong: false };
    }
    const slashIdx = firstLine.indexOf("/");
    if (slashIdx > 0) {
      const head = firstLine.slice(0, slashIdx).replace(/,\s*$/, "").trim();
      return { full, title, short: head + "/...", isLong: true };
    }
    if (hasMoreLines) {
      return { full, title, short: firstLine.replace(/[,/]\s*$/, "").trim() + "/...", isLong: true };
    }
    const commaIdx = firstLine.indexOf(",");
    if (commaIdx > 0 && full.length > 28) {
      const head = firstLine.slice(0, commaIdx).trim();
      return { full, title, short: head + ", ...", isLong: true };
    }
    return { full, title, short: full, isLong: full.length > 24 };
  }

  function inPriceBand(t, bandIds) {
    return [...bandIds].some(bandId => {
      const band = AVM.CONFIG.PRICE_BANDS.find(b => b.id === bandId);
      if (!band) return false;
      if (band.min != null && t.b2c < band.min) return false;
      if (band.max != null && t.b2c > band.max) return false;
      return true;
    });
  }

  function getFiltered(items, isAllView = false) {
    const { activeFilters, searchTerm } = state;
    const cat = (AVM.data && AVM.data.getCatalog) ? AVM.data.getCatalog() : {};
    const isDubaiApi = Boolean(cat && cat.isDubaiApi);

    const list = items.filter(t => {
      if (activeFilters.lab && activeFilters.lab.size && !activeFilters.lab.has("ALL")) {
        const matchLab = activeFilters.lab.has(t.processedAt) ||
          (t.categoryCode && activeFilters.lab.has(t.categoryCode)) ||
          (t.pkg && t.pkg.categoryCode && activeFilters.lab.has(t.pkg.categoryCode));
        if (!matchLab) return false;
      }
      if (isDubaiApi) {
        if (state.dubaiGroupProductIds && state.dubaiGroupProductIds.size >= 0 && activeFilters.category && activeFilters.category.size > 0) {
          const pid = Number(t.productId || (t.raw && t.raw.productId) || (t.pkg && t.pkg.productId));
          if (!state.dubaiGroupProductIds.has(pid)) return false;
        }
        if (activeFilters.sample && activeFilters.sample.size) {
          const isFast = Boolean(t.isFasting || (t.raw && t.raw.isFasting) || (t.pkg && t.pkg.isFasting));
          const wantFast = activeFilters.sample.has("fasting");
          const wantNon = activeFilters.sample.has("non-fasting");
          if (wantFast && !wantNon && !isFast) return false;
          if (wantNon && !wantFast && isFast) return false;
        }
      } else {
        if (activeFilters.technology && activeFilters.technology.size) {
          if (t.isProfile) {
            if (!t.items || !t.items.some(it => activeFilters.technology.has(it.tech))) {
              if (!t.tech || !activeFilters.technology.has(t.tech)) return false;
            }
          } else if (!activeFilters.technology.has(t.tech)) {
            return false;
          }
        }
        if (activeFilters.category && activeFilters.category.size) {
          if (!activeFilters.category.has(t.categoryId) && !activeFilters.category.has(t.category)) return false;
        }
        if (activeFilters.sample && activeFilters.sample.size && !activeFilters.sample.has(t.sampleId)) return false;
      }
      if (activeFilters.priceBand && activeFilters.priceBand.size && !inPriceBand(t, activeFilters.priceBand)) return false;
      if (searchTerm) {
        const s = searchTerm.toLowerCase();
        const haystack = [t.name, t.code, t.displayCode, t.category, t.categoryName, t.tech, t.department, t.processedAt, t.labCode, ...(t.aliases || [])].filter(Boolean).join(" ").toLowerCase();
        if (!haystack.includes(s)) return false;
      }
      return true;
    });
    const sorter = (state.sortMode && state.sortMode !== "sr" && SORTERS[state.sortMode])
      ? SORTERS[state.sortMode]
      : (isDubaiApi
          ? (a, b) => (a.sr || 0) - (b.sr || 0)
          : (a, b) => defaultSort(a, b, !isAllView));
    return [...list].sort(sorter);
  }

  function hasActiveFilters() {
    return state.searchTerm || Object.values(state.activeFilters).some(set => set.size > 0);
  }

  function renderTable({ tests, packages, isAllView, techColors, elements, onChange }) {
    const { money, escapeHtml: esc } = AVM.utils.formatters;
    const { margin } = AVM.modules.calculations;
    const { byCode } = AVM.data.getCatalog();
    const { packageTestCount, packagePricing } = AVM.modules.calculations;
    const profileExpanded = AVM.modules.panelsTable ? AVM.modules.panelsTable.expanded : new Set();

    let itemsToFilter = [];
    const mapTestRow = t => ({
      isProfile: false,
      sr: t.sr,
      productId: t.productId,
      code: t.code,
      displayCode: t.displayCode || t.code,
      name: t.name,
      tech: t.tech,
      techId: t.techId,
      sample: t.sample,
      sampleId: t.sampleId,
      processedAt: t.processedAt,
      labCode: t.labCode,
      b2b: t.b2b,
      b2c: t.b2c,
      cra: t.cra,
      categoryId: t.categoryId,
      category: t.category,
      categoryCode: t.categoryCode,
      categoryName: t.categoryName,
      isFasting: t.isFasting,
      tat: t.tat,
      isDubaiApi: t.isDubaiApi,
      aliases: t.aliases,
      raw: t
    });

    if (isAllView && packages) {
      itemsToFilter = [
        ...tests.map(mapTestRow),
        ...(packages || []).map((pkg, idx) => {
          const pricing = packagePricing(pkg);
          const pkgItems = (pkg.items && pkg.items.length) ? pkg.items : (pkg.codes || []).map(c => byCode[c]).filter(Boolean);
          const testCount = packageTestCount(pkg, pkgItems);
          return {
            isProfile: true,
            id: pkg.id,
            productId: pkg.productId,
            sr: pkg.isDubaiApi ? (pkg.sr || idx + 1) : (100000 + (pkg.displayOrder || idx + 1)),
            code: pkg.code || "",
            displayCode: pkg.displayCode || pkg.code || "",
            name: pkg.name,
            tech: "Profile",
            sample: pkg.sample || "SERUM",
            sampleId: pkg.sampleId || (pkg.sample || "SERUM").toLowerCase().replace(/[^a-z0-9]/g, '-'),
            processedAt: pkg.processedAt || "LPL",
            labCode: pkg.labCode,
            b2b: pricing.b2b,
            b2c: pricing.b2c,
            cra: pricing.margin,
            categoryId: pkg.categoryId || "general-biochemistry",
            category: pkg.category || "Profile",
            categoryCode: pkg.categoryCode,
            categoryName: pkg.categoryName,
            isFasting: pkg.isFasting,
            tat: pkg.tat,
            isDubaiApi: pkg.isDubaiApi,
            aliases: [pkg.name, pkg.code, pkg.displayCode, pkg.contentsText, ...(pkg.aliases || [])].filter(Boolean),
            pkg,
            items: pkgItems,
            testCount
          };
        })
      ];
    } else {
      itemsToFilter = tests.map(mapTestRow);
    }

    const list = getFiltered(itemsToFilter, isAllView);
    const totalItems = list.length;
    const start = (state.currentPage - 1) * state.pageSize;
    const shown = list.slice(start, start + state.pageSize);

    if (totalItems === 0) {
      elements.count.textContent = "";
      elements.body.innerHTML = `<div class="rl-empty">No tests or profiles match that search. Try a different name, code, or filter.</div>`;
      if (elements.paginationWrap) elements.paginationWrap.innerHTML = "";
      return;
    }

    const rangeText = `${start + 1}–${start + shown.length}`;
    if (isAllView) {
      const testCountTotal = list.filter(i => !i.isProfile).length;
      const pkgCountTotal = list.filter(i => i.isProfile).length;
      elements.count.textContent = `Showing ${rangeText} of ${totalItems} items (${testCountTotal} tests, ${pkgCountTotal} profiles)`;
    } else {
      elements.count.textContent = `Showing ${rangeText} of ${totalItems} matching tests`;
    }

    const f = state.activeFilters;
    const lab = f && f.lab ? Array.from(f.lab).sort().join(",") : "";
    const tech = f && f.technology ? Array.from(f.technology).sort().join(",") : "";
    const price = f && f.priceBand ? Array.from(f.priceBand).sort().join(",") : "";
    const sample = f && f.sample ? Array.from(f.sample).sort().join(",") : "";
    const currentKey = `${state.currentPage}_${state.pageSize}_${state.sortMode}_${state.search || ""}_${lab}_${tech}_${price}_${sample}_${isAllView ? 'all' : 'tests'}`;
    const shouldResetScroll = (renderTable._lastFilterKey !== currentKey);
    renderTable._lastFilterKey = currentKey;

    const prevScroll = elements.body ? elements.body.scrollTop : 0;
    const isDubaiCatalog = Boolean(AVM.data.getCatalog && AVM.data.getCatalog().isDubaiApi);
    elements.body.innerHTML = shown.map(t => {
      if (t.isProfile) {
        const pkg = t.pkg;
        const isAdded = AVM.modules.profile.isPackageActive(pkg);
        const covering = !isAdded ? AVM.modules.profile.blockingPackage(pkg) : null;
        let btnClass = "add-btn";
        let btnLabel = "Add to Profile";
        let btnIcon = "+";
        let btnAttrs = `data-pkg="${esc(pkg.id)}" aria-label="Add ${esc(pkg.name)}"`;
        if (covering) {
          btnClass += " blocked";
          btnLabel = "Blocked";
          btnIcon = "⊘";
          btnAttrs = `data-pkg="${esc(pkg.id)}" data-conflict="1" aria-label="${esc(pkg.name)} overlaps with ${esc(covering.name)} already in your profile" title="Overlaps with ${esc(covering.name)} already in your profile"`;
        } else if (isAdded) {
          btnClass += " added";
          btnLabel = "Added";
          btnIcon = "✓";
          btnAttrs = `data-pkg="${esc(pkg.id)}" aria-label="Remove ${esc(pkg.name)}"`;
        }
        const isOpen = profileExpanded.has(pkg.id);
        const testCount = t.testCount;

        if (isDubaiCatalog || pkg.isDubaiApi) {
          const fastBadge = pkg.isFasting
            ? `<span class="cell-lab cell-lab--crl" title="Fasting required">Fasting</span>`
            : `<span class="cell-lab cell-lab--lpl" title="No fasting required">Non-Fasting</span>`;
          const tatText = pkg.tat || "—";
          return `
            <div class="rl-row ${isAdded ? "is-added" : ""}" data-pkg="${esc(pkg.id)}" style="cursor: pointer;">
              <div><span class="cell-code cell-name--clickable" data-code="${esc(pkg.id)}" title="${esc(t.displayCode || "")}">${esc(t.displayCode || "")}</span></div>
              <div class="cell-name">
                <button type="button" class="fr-profile-toggle" data-toggle-pkg="${esc(pkg.id)}" aria-expanded="false" title="Click to view details for ${esc(pkg.name)}">
                  <span class="fr-profile-name">${esc(pkg.name)}</span>
                  <span class="fr-profile-count">${testCount}</span>
                </button>
              </div>
              <div class="col-tech"><span class="cell-tech cell-tech--profile" style="color:#4338CA;border-color:#818CF8;background:#EEF2FF">${esc(pkg.categoryName || "Profile")}</span></div>
              <div class="col-sample cell-sample">${fastBadge}</div>
              <div class="cell-lab-wrap"><span class="mobile-label">Lab</span><span class="cell-lab cell-lab--lpl" title="${esc(pkg.labCode || "AVM Labs")}">${esc(pkg.processedAt || "LPL")}</span></div>
              <div class="cell-price"><span class="mobile-label">Fasting</span>${fastBadge}</div>
              <div class="cell-price"><span class="mobile-label">TAT</span>${esc(tatText)}</div>
              <div class="cell-margin-wrap"><span class="mobile-label">Price</span><span class="cell-margin">${money(t.b2c)}</span></div>
              <div class="cell-action">
                <button type="button" class="${btnClass}" ${btnAttrs}><span aria-hidden="true">${btnIcon}</span><span class="add-btn__label">${btnLabel}</span></button>
              </div>
            </div>`;
        }

        const sampleInfo = formatSamplePreview(t.sample);
        const techAndSampleCells = `
            <div class="col-tech"><span class="cell-tech cell-tech--profile" style="color:#5C1D82;border-color:#8A38B5;background:#F6EEFA">Profile</span></div>
            <div class="col-sample cell-sample ${sampleInfo.isLong ? "cell-sample--has-more" : ""}" 
                 data-has-more="${sampleInfo.isLong ? "true" : "false"}" 
                 data-pkg-sample="${esc(pkg.id)}"
                 tabindex="0"
                 role="button"
                 title="${esc(sampleInfo.title)}"
                 aria-label="Sample: ${esc(sampleInfo.title)}. Click to view tests in profile."><span class="cell-sample-text" title="${esc(sampleInfo.title)}">${esc(sampleInfo.short)}</span></div>`;

        const marginVal = t.b2c - t.b2b;
        const marginStr = (marginVal >= 0 ? "+" : "") + money(marginVal, false);

        return `
          <div class="rl-row ${isAdded ? "is-added" : ""}" data-pkg="${esc(pkg.id)}" style="cursor: pointer;">
            <div><span class="cell-code cell-name--clickable" data-code="${esc(pkg.id)}" title="${esc(t.displayCode || "")}">${esc(t.displayCode || "")}</span></div>
            <div class="cell-name">
              <button type="button" class="fr-profile-toggle" data-toggle-pkg="${esc(pkg.id)}" aria-expanded="false" title="Click to view details for ${esc(pkg.name)}">
                <span class="fr-profile-name">${esc(pkg.name)}</span>
                <span class="fr-profile-count">${testCount}</span>
              </button>
            </div>
            ${techAndSampleCells}
            <div class="cell-lab-wrap"><span class="mobile-label">Processed At</span><span class="cell-lab cell-lab--${esc(t.processedAt).toLowerCase()}">${esc(t.processedAt)}</span></div>
            <div class="cell-price"><span class="mobile-label">B2B</span>${money(t.b2b, false)}</div>
            <div class="cell-price is-b2c"><span class="mobile-label">B2C</span>${money(t.b2c, false)}</div>
            <div class="cell-margin-wrap"><span class="mobile-label">PCCLM</span><span class="cell-margin">${marginStr}</span></div>
            <div class="cell-action">
              <button type="button" class="${btnClass}" ${btnAttrs}><span aria-hidden="true">${btnIcon}</span><span class="add-btn__label">${btnLabel}</span></button>
            </div>
          </div>`;
      }

      // Standalone Test Row
      const col = (techColors && techColors[t.tech]) || { fg: "#101C27", bd: "#D2D5D9", bg: "#EFF0F2" };
      const owner = AVM.modules.profile.packageOwning(t.code);
      const isAdded = !owner && state.cart.has(t.code);
      const conflictCode = !isAdded && !owner ? AVM.modules.profile.conflictingCodeFor(t.code) : null;
      const conflictTest = conflictCode ? byCode[conflictCode] : null;

      let btnClass = "add-btn";
      let btnLabel = "Add to Profile";
      let btnIcon = "+";
      let btnAttrs = `data-code="${esc(t.code)}" aria-label="Add ${esc(t.name)}"`;
      if (owner) {
        btnClass += " blocked";
        btnLabel = "Blocked";
        btnIcon = "⊘";
        btnAttrs = `data-code="${esc(t.code)}" data-conflict="1" aria-label="${esc(t.name)} is already included in ${esc(owner.name)}" title="Already included in ${esc(owner.name)} — remove it from there to change it"`;
      } else if (isAdded) {
        btnClass += " added";
        btnLabel = "Added";
        btnIcon = "✓";
        btnAttrs = `data-code="${esc(t.code)}" aria-label="Remove ${esc(t.name)}"`;
      } else if (conflictTest) {
        btnClass += " blocked";
        btnLabel = "Blocked";
        btnIcon = "⊘";
        btnAttrs = `data-code="${esc(t.code)}" data-conflict="1" aria-label="${esc(t.name)} conflicts with ${esc(conflictTest.name)}, already in your profile" title="Already covered by ${esc(conflictTest.name)} in your profile"`;
      }

      if (isDubaiCatalog || (t.raw && t.raw.isDubaiApi)) {
        const rawT = t.raw || t;
        const fastBadge = rawT.isFasting
          ? `<span class="cell-lab cell-lab--crl" title="Fasting required">Fasting</span>`
          : `<span class="cell-lab cell-lab--lpl" title="No fasting required">Non-Fasting</span>`;
        const tatText = rawT.tat || "—";
        const pCount = rawT.paramCount > 1 ? `<span class="fr-profile-count">${rawT.paramCount}</span>` : "";
        return `
          <div class="rl-row ${isAdded ? "is-added" : ""}" data-code="${esc(t.code)}" style="cursor:pointer;">
            <div><span class="cell-code" title="${esc(t.displayCode || t.code)}">${esc(t.displayCode || t.code)}</span></div>
            <div class="cell-name cell-name--clickable" data-code="${esc(t.code)}">${esc(t.name)} ${pCount}</div>
            <div class="col-tech"><span class="cell-tech" style="color:#4338CA;border-color:#818CF8;background:#EEF2FF">${esc(rawT.productType || "TEST")}</span></div>
            <div class="col-sample cell-sample">${fastBadge}</div>
            <div class="cell-lab-wrap"><span class="mobile-label">Lab</span><span class="cell-lab cell-lab--lpl" title="${esc(rawT.labCode || "AVM Labs")}">${esc(t.processedAt || "LPL")}</span></div>
            <div class="cell-price"><span class="mobile-label">Fasting</span>${fastBadge}</div>
            <div class="cell-price"><span class="mobile-label">TAT</span>${esc(tatText)}</div>
            <div class="cell-margin-wrap"><span class="mobile-label">Price</span><span class="cell-margin">${money(t.b2c)}</span></div>
            <div class="cell-action">
              <button type="button" class="${btnClass}" ${btnAttrs}><span aria-hidden="true">${btnIcon}</span><span class="add-btn__label">${btnLabel}</span></button>
            </div>
          </div>`;
      }

      const sampleInfo = formatSamplePreview(t.sample);
      const testTechAndSample = `
          <div class="col-tech"><span class="cell-tech" style="color:${col.fg};border-color:${col.bd};background:${col.bg}">${esc(t.tech)}</span></div>
          <div class="col-sample cell-sample ${sampleInfo.isLong ? "cell-sample--has-more" : ""}" 
               data-has-more="${sampleInfo.isLong ? "true" : "false"}" 
               data-sample-code="${esc(t.code)}"
               tabindex="0"
               role="button"
               title="${esc(sampleInfo.title)}"
               aria-label="Sample: ${esc(sampleInfo.title)}. Click to view test details."><span class="cell-sample-text" title="${esc(sampleInfo.title)}">${esc(sampleInfo.short)}</span></div>`;

      const marginVal = t.b2c - t.b2b;
      const marginStr = (marginVal >= 0 ? "+" : "") + money(marginVal, false);

      return `
        <div class="rl-row ${isAdded ? "is-added" : ""}" data-code="${esc(t.code)}">
          <div><span class="cell-code" title="${esc(t.displayCode || t.code)}">${esc(t.displayCode || t.code)}</span></div>
          <div class="cell-name cell-name--clickable" data-code="${esc(t.code)}">${esc(t.name)}</div>
          ${testTechAndSample}
          <div class="cell-lab-wrap"><span class="mobile-label">Processed At</span><span class="cell-lab cell-lab--${esc(t.processedAt).toLowerCase()}">${esc(t.processedAt)}</span></div>
          <div class="cell-price"><span class="mobile-label">B2B</span>${money(t.b2b, false)}</div>
          <div class="cell-price is-b2c"><span class="mobile-label">B2C</span>${money(t.b2c, false)}</div>
          <div class="cell-margin-wrap"><span class="mobile-label">PCCLM</span><span class="cell-margin">${marginStr}</span></div>
          <div class="cell-action">
            <button type="button" class="${btnClass}" ${btnAttrs}><span aria-hidden="true">${btnIcon}</span><span class="add-btn__label">${btnLabel}</span></button>
          </div>
        </div>`;
    }).join("");

    if (elements.body) {
      if (shouldResetScroll) {
        elements.body.scrollTop = 0;
      } else {
        elements.body.scrollTop = prevScroll;
      }
    }

    if (elements.paginationWrap) {
      AVM.modules.pagination.renderPagination({ container: elements.paginationWrap, totalItems, onChange });
    }

    elements.body.querySelectorAll(".add-btn[data-code]").forEach(btn => {
      btn.onclick = (e) => {
        e.stopPropagation();
        AVM.modules.profile.toggleTest(btn.dataset.code);
        if (onChange) onChange();
      };
    });

    elements.body.querySelectorAll(".add-btn[data-pkg]").forEach(btn => {
      btn.onclick = (e) => {
        e.stopPropagation();
        const { packageById } = AVM.data.getCatalog();
        const pkg = packageById[btn.dataset.pkg];
        if (!pkg) return;
        if (AVM.modules.profile.isPackageActive(pkg)) AVM.modules.profile.removePackage(pkg);
        else AVM.modules.profile.addPackage(pkg);
        if (onChange) onChange();
      };
    });

    elements.body.querySelectorAll(".fr-profile-toggle").forEach(btn => {
      btn.onclick = (e) => {
        e.stopPropagation();
        const pkgId = btn.dataset.togglePkg;
        if (pkgId && AVM.modules.testDetail) {
          AVM.modules.testDetail.openTestDetail(pkgId, onChange);
        }
      };
    });

    elements.body.querySelectorAll(".rl-row[data-pkg]").forEach(row => {
      row.onclick = (e) => {
        if (e.target.closest(".add-btn") || e.target.closest(".cell-action")) return;
        const pkgId = row.dataset.pkg;
        if (pkgId && AVM.modules.testDetail) {
          AVM.modules.testDetail.openTestDetail(pkgId, onChange);
        }
      };
    });

    elements.body.querySelectorAll(".rl-row[data-code]").forEach(row => {
      row.onclick = (e) => {
        if (e.target.closest(".add-btn") || e.target.closest(".cell-action")) return;
        const code = row.dataset.code;
        if (code && AVM.modules.testDetail) {
          AVM.modules.testDetail.openTestDetail(code, onChange);
        }
      };
    });

    elements.body.querySelectorAll(".cell-name--clickable, .cell-sample[data-sample-code]").forEach(el => {
      el.onclick = (e) => {
        const code = el.dataset.code || el.dataset.sampleCode;
        if (code && AVM.modules.testDetail) {
          AVM.modules.testDetail.openTestDetail(code, onChange);
        }
      };
      el.onkeydown = (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          el.click();
        }
      };
    });

    elements.body.querySelectorAll(".cell-sample[data-pkg-sample]").forEach(el => {
      el.onclick = (e) => {
        const pkgId = el.dataset.pkgSample;
        const toggleBtn = elements.body.querySelector(`.fr-profile-toggle[data-toggle-pkg="${pkgId}"]`);
        if (toggleBtn) toggleBtn.click();
      };
    });
  }

  AVM.modules.rateList = { getFiltered, renderTable, hasActiveFilters };
})();
