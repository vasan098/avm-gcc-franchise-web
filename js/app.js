window.AVM = window.AVM || {};

(function () {
  const { $ } = AVM.utils.helpers;
  const CONFIG = AVM.CONFIG;

  function isSessionValid() {
    return true;
  }

  function enforceSession() {
    // MVC gate disconnected: clean any lingering auth query from previous redirect loop
    if (window.location.search.includes('auth=required') || window.location.search.includes('return=')) {
      try {
        const cleanUrl = window.location.pathname + window.location.hash;
        window.history.replaceState(null, '', cleanUrl);
      } catch (e) {}
    }
    return true;
  }

  // Shared by index.html and every page under /pages/ — each page only contains
  // a subset of the markup, so every lookup below is guarded and simply no-ops
  // on pages that don't have that element.
  async function init() {
    if (!enforceSession()) return;

    // hero requisition-slip staggered entrance animation on page reload
    const heroSlip = $("heroSlip");
    if (heroSlip) {
      setTimeout(() => {
        heroSlip.querySelectorAll(".slip__rows li").forEach(li => li.classList.add("is-live"));
      }, 180);
    }

    const catalog = await AVM.data.loadCatalog();
    if (AVM.modules.profile) AVM.modules.profile.restoreCart();

    const lplTests = catalog.tests.filter(t => t.processedAt === "LPL");
    const crlTests = catalog.tests.filter(t => t.processedAt === "CRL");
    const lplPkgs = catalog.packages.filter(p => p.processedAt === "LPL");
    const crlPkgs = catalog.packages.filter(p => p.processedAt === "CRL" || p.category === "CRL" || p.category === "Speciality");

    if ($("statTests")) $("statTests").textContent = lplTests.length;
    if ($("statTech")) $("statTech").textContent = new Set(lplTests.map(t => t.tech)).size || 6;
    if ($("statPackages")) $("statPackages").textContent = lplPkgs.length;

    // CRL is Central Reference Laboratory: covers the complete comprehensive menu
    // 78 + 147 = 225 Tests, 6 + 4 = 10 Technologies, 13 + 55 = 68 Ready-Made Profiles
    const crlTotalTests = lplTests.length + crlTests.length;
    const crlTotalTech = (new Set(lplTests.map(t => t.tech)).size || 6) + (new Set(crlTests.map(t => t.tech)).size || 4);
    const crlTotalPkgs = lplPkgs.length + crlPkgs.length;

    if ($("statCrlTests")) $("statCrlTests").textContent = crlTotalTests;
    if ($("statCrlTech")) $("statCrlTech").textContent = crlTotalTech || 10;
    if ($("statCrlPackages")) $("statCrlPackages").textContent = crlTotalPkgs;

    // ================= HERO DETAILS ALL-AT-ONCE DIAGNOSTICS ARCHITECTURE =================
    const allTests = catalog.tests || [];
    const allPkgs = catalog.packages || [];
    const isDubaiApi = Boolean(catalog.isDubaiApi);

    if (isDubaiApi) {
      const locName = catalog.dubaiLocationName || (CONFIG.COUNTRY && CONFIG.COUNTRY.locationLabel) || "Dubai, UAE";
      const locCode = catalog.dubaiLocationCode || (CONFIG.COUNTRY && CONFIG.COUNTRY.locationCode) || "DUBL";
      const locId = catalog.dubaiLocationId || (CONFIG.COUNTRY && CONFIG.COUNTRY.locationId) || 6;
      const curCode = catalog.dubaiCurrency || (CONFIG.COUNTRY && CONFIG.COUNTRY.currency) || "AED";

      const avmCat = (catalog.dubaiCategories || []).find(c => String(c.categoryCode).toUpperCase() === "AVM");
      const wellCat = (catalog.dubaiCategories || []).find(c => String(c.categoryCode).toUpperCase() === "WELLNESS");
      const testCat = (catalog.dubaiCategories || []).find(c => String(c.categoryCode).toUpperCase() === "TESTS");

      const avmCount = avmCat ? avmCat.products : allPkgs.filter(p => p.categoryCode === "AVM").length;
      const wellCount = wellCat ? wellCat.products : allPkgs.filter(p => p.categoryCode === "WELLNESS").length;
      const testsCount = testCat ? testCat.products : allTests.length;

      if ($("heroDetailsTitle")) $("heroDetailsTitle").textContent = `${locName} Live Catalog (${locCode} · #${locId}) · AVM Labs (LPL) — Click a category to filter`;
      if ($("heroTotalBadge")) {
        $("heroTotalBadge").innerHTML = `<strong>${locCode} · AVM Labs (LPL)</strong> · <strong id="heroTotalProfiles">${allPkgs.length.toLocaleString()}</strong> profiles · <strong id="heroTotalTests">${testsCount.toLocaleString()}</strong> tests · <strong>${(allPkgs.length + testsCount).toLocaleString()}</strong> live in <strong>${curCode}</strong> <a href="#ratelist" id="heroDetailsFootLink" data-lab="ALL">Show full catalog →</a>`;
      }

      const tiers = document.querySelectorAll(".hero__lab-tier");
      const dubaiTileDefs = [
        { lab: "AVM", code: "AVM · PROFILES", name: "AVM Profiles", meta: `Signature diabetic & comprehensive panels · ${locCode} (LPL)`, primary: avmCount, primaryLbl: "Profiles", secondary: "LPL", secondaryLbl: "AVM Labs" },
        { lab: "WELLNESS", code: "WELLNESS · PROFILES", name: "Wellness Profiles", meta: `Preventive, organ & lifestyle packages · ${locCode} (LPL)`, primary: wellCount, primaryLbl: "Profiles", secondary: "LPL", secondaryLbl: "AVM Labs" },
        { lab: "TESTS", code: "TESTS · INDIVIDUAL", name: "Individual Tests", meta: `Standalone biomarkers, CBC & components · ${locCode} (LPL)`, primary: testsCount, primaryLbl: "Tests", secondary: "LPL", secondaryLbl: "AVM Labs" },
      ];
      tiers.forEach((tile, idx) => {
        const def = dubaiTileDefs[idx];
        if (!def) return;
        tile.setAttribute("data-lab", def.lab);
        tile.title = `Show ${locName} ${def.name}`;
        const codeEl = tile.querySelector(".ax-tier-tile__code");
        const nameEl = tile.querySelector(".ax-tier-tile__name");
        const metaEl = tile.querySelector(".ax-tier-tile__meta");
        const metrics = tile.querySelectorAll(".ax-tier-tile__metric");
        if (codeEl) codeEl.textContent = def.code;
        if (nameEl) nameEl.textContent = def.name;
        if (metaEl) metaEl.textContent = def.meta;
        if (metrics[0]) metrics[0].innerHTML = `<b>${Number(def.primary).toLocaleString()}</b><small>${def.primaryLbl}</small>`;
        if (metrics[1]) metrics[1].innerHTML = `<b>${def.secondary}</b><small>${def.secondaryLbl}</small>`;
      });

      const qToggle = $("quickLabToggle");
      if (qToggle) {
        qToggle.innerHTML = `
          <button type="button" class="rl-lab-toggle__btn rl-lab-toggle__btn--all active" data-lab="ALL" aria-pressed="true"><span>All (${allPkgs.length + testsCount})</span></button>
          <button type="button" class="rl-lab-toggle__btn rl-lab-toggle__btn--lpl" data-lab="AVM" aria-pressed="false"><span>AVM Profiles (${avmCount})</span></button>
          <button type="button" class="rl-lab-toggle__btn rl-lab-toggle__btn--crl" data-lab="WELLNESS" aria-pressed="false"><span>Wellness (${wellCount})</span></button>
          <button type="button" class="rl-lab-toggle__btn rl-lab-toggle__btn--lct" data-lab="TESTS" aria-pressed="false"><span>Tests (${testsCount})</span></button>
        `;
      }

      if ($("rlHeadTests")) {
        $("rlHeadTests").innerHTML = `<span>Code</span><span>Test / Profile</span><span class="col-tech">Category</span><span class="col-sample">Fasting</span><span>Lab</span><span>Fasting</span><span>TAT</span><span>Price (${curCode})</span><span></span>`;
      }
      if ($("rlHeadPanels")) {
        $("rlHeadPanels").innerHTML = `<div>Profile</div><div>Lab</div><div>Fasting</div><div>TAT</div><div>Price (${curCode})</div><div></div>`;
      }
      const pcNoteTitle = document.querySelector(".pc-note__title");
      const pcNoteDesc = document.querySelector(".pc-note__desc");
      if (pcNoteTitle) {
        pcNoteTitle.innerHTML = `<span class="pc-note__abbr"><strong class="pc-note__abbr-label">${locName} Live API:</strong> <span class="pc-note__abbr-text">${locCode} (Location #${locId}) · <strong>AVM Labs (LPL)</strong> · Official live prices in <strong>${curCode}</strong></span></span><a href="pcclm.html" class="pc-note__link">Explore PCCLM &rarr;</a>`;
      }
      if (pcNoteDesc) {
        pcNoteDesc.innerHTML = `<span class="pc-crl-inline-tag">Click any test or profile row to load full parameters, sample types &amp; TAT live from ${locCode}.</span>`;
      }
      const discNote = document.querySelector(".rl-disclaimer");
      if (discNote) {
        discNote.innerHTML = `Live catalog synced from <strong>AVMLabs ${locName} (${locCode} · Location #${locId})</strong> in <strong>${curCode}</strong>. Click any item to inspect included profiles, parameters, fasting &amp; sample requirements.`;
      }

      const sortEl = $("sortSelect");
      if (sortEl) {
        sortEl.innerHTML = `
          <option value="sr">Sort: Default</option>
          <option value="name">Name A–Z</option>
          <option value="b2c-asc">Price: Low to High</option>
          <option value="b2c-desc">Price: High to Low</option>
        `;
      }

      const filterGroups = document.querySelectorAll("#filtersDrawerBody .filter-group");
      if (filterGroups[0]) {
        const lbl = filterGroups[0].querySelector(".filter-group__label");
        if (lbl) lbl.textContent = `Product Group (${locCode} Live Filters · ${(catalog.dubaiFilters || []).length})`;
      }
      if (filterGroups[1]) filterGroups[1].style.display = "none";
      if (filterGroups[2]) {
        const lbl = filterGroups[2].querySelector(".filter-group__label");
        if (lbl) lbl.textContent = `Price Band (${curCode})`;
      }
      if (filterGroups[3]) {
        const lbl = filterGroups[3].querySelector(".filter-group__label");
        if (lbl) lbl.textContent = "Fasting Requirement";
      }
    } else {
      const lplTestsList = catalog.tests.filter(t => t.processedAt === "LPL");
      const crlTestsList = catalog.tests.filter(t => t.processedAt === "CRL");
      const lctTestsList = catalog.tests.filter(t => t.processedAt === "LCT");

      const lplPkgsList = catalog.packages.filter(p => p.processedAt === "LPL");
      const crlPkgsList = catalog.packages.filter(p => p.processedAt === "CRL" || p.category === "CRL");
      const lctPkgsList = catalog.packages.filter(p => p.processedAt === "LCT" || p.category === "LCT");

      const techCounts = { all: 16, lpl: 6, crl: 10, lct: 14 };

      if ($("heroTotalTech")) $("heroTotalTech").textContent = techCounts.all;
      if ($("heroTotalTests")) $("heroTotalTests").textContent = allTests.length.toLocaleString();
      if ($("heroTotalProfiles")) $("heroTotalProfiles").textContent = allPkgs.length.toLocaleString();

      if ($("heroLplTech")) $("heroLplTech").textContent = techCounts.lpl;
      if ($("heroLplTests")) $("heroLplTests").textContent = lplTestsList.length.toLocaleString();
      if ($("heroLplProfiles")) $("heroLplProfiles").textContent = lplPkgsList.length.toLocaleString();

      if ($("heroCrlTech")) $("heroCrlTech").textContent = techCounts.crl;
      if ($("heroCrlTests")) $("heroCrlTests").textContent = "225";
      if ($("heroCrlProfiles")) $("heroCrlProfiles").textContent = "68";

      if ($("heroLctTech")) $("heroLctTech").textContent = techCounts.lct;
      if ($("heroLctTests")) $("heroLctTests").textContent = lctTestsList.length.toLocaleString();
      if ($("heroLctProfiles")) $("heroLctProfiles").textContent = lctPkgsList.length.toLocaleString();
    }

    // Interactive filtering when clicking on a lab tier
    function triggerLabFilter(lab) {
      const labBtn = document.querySelector(`.rl-lab-toggle__btn[data-lab="${lab}"]`);
      if (labBtn) labBtn.click();
    }

    document.querySelectorAll(".hero__lab-tier").forEach(tier => {
      tier.addEventListener("click", function () {
        const lab = this.getAttribute("data-lab");
        if (lab) triggerLabFilter(lab);
      });
    });

    const heroFootLink = $("heroDetailsFootLink");
    if (heroFootLink) {
      heroFootLink.addEventListener("click", function () {
        triggerLabFilter("ALL");
      });
    }

    const hasRateList = !!$("rlBody");
    const tableElements = hasRateList ? {
      body: $("rlBody"),
      count: $("rlCount"),
      paginationWrap: $("paginationWrap"),
      searchInput: $("searchInput"),
      sortSelect: $("sortSelect"),
    } : null;

    // Individual Tests / Profiles switch above the homepage rate list —
    // reads which button carries .active straight off the DOM.
    function rateListView() {
      const toggle = $("rateListViewToggle");
      if (!toggle) return "profiles";
      const active = toggle.querySelector(".fr-view-toggle__btn.active");
      return (active && active.dataset.view) || "profiles";
    }

    const hasCart = !!$("cartBody");
    const cartElements = hasCart ? {
      body: $("cartBody"), badge: $("cartBadge"), sub: $("cartSub"), cartBtn: $("openCart"),
      b2b: $("cartB2B"), b2c: $("cartB2C"), margin: $("cartMargin"), marginPct: $("cartMarginPct"),
      b2bRow: $("cartB2BRow"), marginBox: $("marginBox"),
      b2cRow: $("cartB2CRow"), priceBox: $("priceBox"), price: $("cartPrice"),
      priceLabel: $("priceLabel"), priceOriginalRow: $("priceOriginalRow"), priceOriginal: $("priceOriginal"),
      discountMarginRow: $("discountMarginRow"), discountEditor: $("discountEditor"),
      discountToggleWrap: $("discountToggleWrap"), applyDiscountBtn: $("applyDiscountBtn"), cancelDiscountBtn: $("cancelDiscountBtn"),
      discountInput: $("discountedPriceInput"), discountClear: $("clearDiscountedPrice"), discountWarn: $("discountWarn"),
      discountedRow: $("cartDiscountedRow"), discountedAmt: $("cartDiscountedAmt"), discountedLabel: $("cartDiscountedLabel"),
      sysDiscRow: $("cartSysDiscRow"), sysDiscLabel: $("cartSysDiscLabel"), sysDiscAmt: $("cartSysDiscAmt"),
      marginLabel: $("cartMarginLabel"),
      cartActions: $("cartActions"),
      mpbRow: $("cartMpbRow"), mpbAmt: $("cartMpbAmt"), mpbHint: $("cartMpbHint"),
      onChange: refreshAll,
    } : null;

    function refreshAll() {
      if (hasRateList) {
        const view = rateListView();
        const isPackageView = view === "profiles";
        const isAllView = view === "all";

        const rlTableEl = document.querySelector(".rl-table");
        if (rlTableEl) {
          rlTableEl.classList.toggle("rl-table--no-tech-sample", isAllView || isPackageView || isDubaiApi);
        }

        if ($("rlHeadTests")) $("rlHeadTests").style.display = isPackageView ? "none" : "";
        if ($("rlHeadPanels")) $("rlHeadPanels").style.display = isPackageView ? "" : "none";
        if ($("filtersToggleBtn")) $("filtersToggleBtn").style.display = (isPackageView && !isDubaiApi) ? "none" : "";
        if (isPackageView && !isDubaiApi) {
          if ($("filtersDrawer")) $("filtersDrawer").classList.remove("open");
          if ($("filtersOverlay")) $("filtersOverlay").classList.remove("open");
        }
        const totalFilters = AVM.state.activeFilters.technology.size + AVM.state.activeFilters.priceBand.size + AVM.state.activeFilters.sample.size + (AVM.state.activeFilters.category ? AVM.state.activeFilters.category.size : 0);
        const countEl = $("filtersActiveCount");
        if (countEl) {
          countEl.textContent = totalFilters;
          countEl.hidden = totalFilters === 0;
        }
        if ($("filtersDrawerSub")) {
          $("filtersDrawerSub").textContent = totalFilters > 0 ? `${totalFilters} filter${totalFilters > 1 ? 's' : ''} applied` : "Refine by disease, technology, price & sample";
        }
        updateActiveFilterBar();
        document.querySelectorAll(".rl-controls").forEach(el => el.classList.toggle("is-profiles-view", isPackageView));
        if ($("pageSizeWrap")) $("pageSizeWrap").style.display = "";

        if (isPackageView) {
          AVM.modules.panelsTable.renderPanelsTable({ packages: catalog.packages, subView: view, elements: tableElements, onChange: refreshAll });
        } else if (isAllView) {
          AVM.modules.rateList.renderTable({
            tests: catalog.standaloneTests,
            packages: catalog.packages,
            isAllView: true,
            techColors: catalog.techColors,
            elements: tableElements,
            onChange: refreshAll
          });
        } else {
          AVM.modules.rateList.renderTable({
            tests: catalog.standaloneTests,
            isAllView: false,
            techColors: catalog.techColors,
            elements: tableElements,
            onChange: refreshAll
          });
        }
        if (AVM.modules.pagination) {
          AVM.modules.pagination.renderPagination(tableElements.paginationWrap, refreshAll);
        }
        syncHeaderScrollbar();
      }
      if (hasCart) {
        AVM.modules.profile.renderCart(cartElements);
      }
      updateQuickLabToggle();
    }

    function syncHeaderScrollbar() {
      const body = $("rlBody");
      const head = $("rlHeadTests");
      const pHead = $("rlHeadPanels");
      if (!body) return;
      const sbWidth = Math.max(0, body.offsetWidth - body.clientWidth);
      const pr = `calc(var(--space-4) + ${sbWidth}px)`;
      if (head) head.style.paddingRight = pr;
      if (pHead) pHead.style.paddingRight = pr;
    }
    window.addEventListener("resize", syncHeaderScrollbar);

    function updateQuickLabToggle() {
      const toggle = $("quickLabToggle");
      if (!toggle) return;
      const activeLab = AVM.state.activeFilters.lab;

      toggle.querySelectorAll(".rl-lab-toggle__btn").forEach(btn => {
        const lab = btn.dataset.lab;
        let isActive = false;
        if (lab === "ALL") {
          isActive = !activeLab || activeLab.size === 0 || activeLab.has("ALL");
        } else {
          isActive = !!(activeLab && activeLab.has(lab));
        }
        btn.classList.toggle("active", isActive);
        btn.setAttribute("aria-pressed", String(isActive));
      });
    }

    function setRateListView(viewName) {
      const toggle = $("rateListViewToggle");
      if (!toggle) return;
      const target = toggle.querySelector(`.fr-view-toggle__btn[data-view="${viewName}"]`);
      if (!target) return;
      toggle.querySelectorAll(".fr-view-toggle__btn").forEach(b => {
        b.classList.remove("active");
        b.setAttribute("aria-pressed", "false");
      });
      target.classList.add("active");
      target.setAttribute("aria-pressed", "true");
    }

    function wireQuickLabToggle() {
      const toggle = $("quickLabToggle");
      if (!toggle) return;
      toggle.addEventListener("click", e => {
        const btn = e.target.closest(".rl-lab-toggle__btn");
        if (!btn) return;
        const lab = btn.dataset.lab;
        if (!lab) return;
        AVM.state.activeFilters.lab.clear();
        if (lab !== "ALL") {
          AVM.state.activeFilters.lab.add(lab);
        }
        if (isDubaiApi) {
          if (lab === "TESTS") setRateListView("tests");
          else if (lab === "AVM" || lab === "WELLNESS") setRateListView("profiles");
          else if (lab === "ALL") setRateListView("all");
        }
        AVM.state.currentPage = 1;
        refreshAll();
      });
    }
    wireQuickLabToggle();

    function syncCustomSelect(select) {
      if (!select) return;
      const dropdown = $(select.id + "Dropdown");
      if (dropdown) {
        const label = dropdown.querySelector(".custom-dropdown__label");
        const selectedOption = select.options[select.selectedIndex] || select.options[0];
        if (label && selectedOption) label.textContent = selectedOption.text;
        dropdown.querySelectorAll(".custom-dropdown__item").forEach(item => {
          item.classList.toggle("is-selected", item.dataset.value === select.value);
        });
      }
    }

    async function syncDubaiGroupFilter() {
      if (!isDubaiApi || !AVM.api || !AVM.api.dubai) return;
      const selected = Array.from(AVM.state.activeFilters.category || []);
      if (selected.length === 0) {
        AVM.state.dubaiGroupProductIds = null;
        refreshAll();
        return;
      }
      if ($("rlCount")) $("rlCount").textContent = "Filtering Dubai catalog...";
      try {
        const sets = await Promise.all(
          selected.map(groupName => AVM.api.dubai.fetchProductIdsForGroup(groupName, catalog.dubaiLocationId || 6))
        );
        const union = new Set();
        sets.forEach(s => s && s.forEach(id => union.add(id)));
        AVM.state.dubaiGroupProductIds = union;
      } catch (err) {
        console.warn("Dubai ProductGroup filter failed:", err);
        AVM.state.dubaiGroupProductIds = null;
      }
      refreshAll();
    }

    function renderFilterGroups() {
      if (!AVM.modules.filters) return;
      if ($("filterCategory")) {
        let sortedCats;
        if (isDubaiApi) {
          sortedCats = (catalog.categories || []).slice();
        } else {
          const priorityOrder = [
            'liver-function', 'thyroid', 'diabetes', 'kidney-function',
            'lipid-profile', 'cardiac', 'vitamins', 'iron-studies',
            'electrolytes', 'hematology', 'bone-metabolism', 'autoimmune'
          ];
          const allCats = catalog.categories || [];
          sortedCats = allCats.slice().sort((a, b) => {
            const idxA = priorityOrder.indexOf(a.id);
            const idxB = priorityOrder.indexOf(b.id);
            if (idxA !== -1 && idxB !== -1) return idxA - idxB;
            if (idxA !== -1) return -1;
            if (idxB !== -1) return 1;
            return a.label.localeCompare(b.label);
          });
        }
        AVM.modules.filters.renderFilterGroup({
          container: $("filterCategory"),
          facetKey: "category",
          options: sortedCats,
          collapsedCount: isDubaiApi ? 10 : 6,
          onChange: () => {
            renderQuickDiseaseBar();
            if (isDubaiApi) syncDubaiGroupFilter();
            else refreshAll();
          },
        });
      }
      if ($("filterTech")) {
        AVM.modules.filters.renderFilterGroup({
          container: $("filterTech"),
          facetKey: "technology",
          options: catalog.technologies.map(t => ({ id: t.label, label: t.label })),
          onChange: refreshAll,
        });
      }
      if ($("filterPrice")) {
        AVM.modules.filters.renderFilterGroup({
          container: $("filterPrice"),
          facetKey: "priceBand",
          options: CONFIG.PRICE_BANDS.map(b => ({ id: b.id, label: b.label })),
          onChange: refreshAll,
          singleSelect: true,
        });
      }
      if ($("filterSample")) {
        AVM.modules.filters.renderFilterGroup({
          container: $("filterSample"),
          facetKey: "sample",
          options: catalog.samples,
          onChange: refreshAll,
        });
      }
    }

    function renderQuickDiseaseBar() {
      const container = $("diseaseQuickChips");
      if (!container) return;
      const QUICK_DISEASES = [
        { id: "all", label: "All Diseases / Profiles" },
        { id: "liver-function", label: "Liver" },
        { id: "thyroid", label: "Thyroid" },
        { id: "diabetes", label: "Diabetes" },
        { id: "kidney-function", label: "Kidney" },
        { id: "lipid-profile", label: "Lipid / Cholesterol" },
        { id: "cardiac", label: "Cardiac" },
        { id: "vitamins", label: "Vitamins" },
        { id: "hematology", label: "Hematology" },
      ];
      const activeCat = AVM.state.activeFilters.category;
      container.innerHTML = "";
      QUICK_DISEASES.forEach(d => {
        const btn = document.createElement("button");
        btn.type = "button";
        const isActive = (d.id === "all" && (!activeCat || activeCat.size === 0)) || (activeCat && activeCat.has(d.id));
        btn.className = "disease-chip" + (isActive ? " active" : "");
        btn.setAttribute("aria-pressed", String(isActive));
        btn.textContent = d.label;
        btn.onclick = () => {
          if (d.id === "all") {
            if (activeCat) activeCat.clear();
          } else {
            if (activeCat.has(d.id)) {
              activeCat.delete(d.id);
            } else {
              activeCat.clear();
              activeCat.add(d.id);
            }
          }
          AVM.state.currentPage = 1;
          renderQuickDiseaseBar();
          renderFilterGroups();
          refreshAll();
          AVM.utils.helpers.scrollResultsIntoView();
        };
        container.appendChild(btn);
      });
    }

    function updateActiveFilterBar() {
      const bar = $("activeFiltersBar");
      const list = $("activeFiltersChips");
      if (!bar || !list) return;

      const chips = [];

      if (AVM.state.searchTerm) {
        chips.push({
          label: `Search: "${AVM.state.searchTerm}"`,
          onRemove: () => {
            AVM.state.searchTerm = "";
            if ($("searchInput")) $("searchInput").value = "";
            if ($("searchClearBtn")) $("searchClearBtn").hidden = true;
            AVM.state.currentPage = 1;
            refreshAll();
          }
        });
      }

      if (AVM.state.activeFilters.category && AVM.state.activeFilters.category.size) {
        AVM.state.activeFilters.category.forEach(catId => {
          const cObj = (catalog.categories || []).find(c => c.id === catId);
          const cName = cObj ? cObj.label : catId;
          chips.push({
            label: isDubaiApi ? `Group: ${cName}` : `Disease: ${cName}`,
            onRemove: () => {
              AVM.state.activeFilters.category.delete(catId);
              renderFilterGroups();
              renderQuickDiseaseBar();
              AVM.state.currentPage = 1;
              if (isDubaiApi) syncDubaiGroupFilter();
              else refreshAll();
            }
          });
        });
      }

      if (AVM.state.activeFilters.technology && AVM.state.activeFilters.technology.size) {
        AVM.state.activeFilters.technology.forEach(tech => {
          chips.push({
            label: `Tech: ${tech}`,
            onRemove: () => {
              AVM.state.activeFilters.technology.delete(tech);
              renderFilterGroups();
              AVM.state.currentPage = 1;
              refreshAll();
            }
          });
        });
      }

      if (AVM.state.activeFilters.sample && AVM.state.activeFilters.sample.size) {
        AVM.state.activeFilters.sample.forEach(sampleId => {
          const sObj = catalog.samples.find(s => s.id === sampleId);
          const sName = sObj ? sObj.label : sampleId;
          chips.push({
            label: `Sample: ${sName}`,
            onRemove: () => {
              AVM.state.activeFilters.sample.delete(sampleId);
              renderFilterGroups();
              AVM.state.currentPage = 1;
              refreshAll();
            }
          });
        });
      }

      if (AVM.state.activeFilters.priceBand && AVM.state.activeFilters.priceBand.size) {
        AVM.state.activeFilters.priceBand.forEach(bandId => {
          const bObj = CONFIG.PRICE_BANDS.find(b => b.id === bandId);
          const bName = bObj ? bObj.label : bandId;
          chips.push({
            label: `Price: ${bName}`,
            onRemove: () => {
              AVM.state.activeFilters.priceBand.delete(bandId);
              renderFilterGroups();
              AVM.state.currentPage = 1;
              refreshAll();
            }
          });
        });
      }

      if (chips.length === 0) {
        bar.style.display = "none";
        list.innerHTML = "";
        return;
      }

      bar.style.display = "flex";
      list.innerHTML = "";
      chips.forEach(chip => {
        const span = document.createElement("span");
        span.className = "rl-filter-chip";
        span.innerHTML = `<span>${AVM.utils.formatters.escapeHtml(chip.label)}</span><button type="button" class="rl-filter-chip__remove" aria-label="Remove filter">&times;</button>`;
        span.querySelector(".rl-filter-chip__remove").onclick = chip.onRemove;
        list.appendChild(span);
      });
    }

    function clearEveryFilter() {
      if (AVM.state.activeFilters.category) AVM.state.activeFilters.category.clear();
      AVM.state.activeFilters.technology.clear();
      AVM.state.activeFilters.sample.clear();
      AVM.state.activeFilters.priceBand.clear();
      AVM.state.dubaiGroupProductIds = null;
      AVM.state.searchTerm = "";
      AVM.state.currentPage = 1;
      if ($("searchInput")) $("searchInput").value = "";
      if ($("searchClearBtn")) $("searchClearBtn").hidden = true;
      renderFilterGroups();
      renderQuickDiseaseBar();
      refreshAll();
    }

    if (hasRateList) {
      renderFilterGroups();
      renderQuickDiseaseBar();

      if ($("searchInput")) {
        const searchInput = $("searchInput");
        const clearBtn = $("searchClearBtn");
        if (clearBtn) clearBtn.hidden = !searchInput.value;
        searchInput.addEventListener("input", () => {
          if (clearBtn) clearBtn.hidden = !searchInput.value;
        });
        if (clearBtn) {
          clearBtn.onclick = () => {
            searchInput.value = "";
            clearBtn.hidden = true;
            searchInput.focus();
            AVM.state.searchTerm = "";
            AVM.state.currentPage = 1;
            refreshAll();
          };
        }
      }

      if (AVM.modules.search && $("searchInput")) {
        AVM.modules.search.wireSearch($("searchInput"), { onChange: refreshAll });
      }
      if (AVM.modules.sorting && $("sortSelect")) {
        AVM.modules.sorting.wireSort($("sortSelect"), { onChange: refreshAll });
      }
      if (AVM.modules.pagination && $("pageSizeSelect")) {
        AVM.modules.pagination.wirePageSize($("pageSizeSelect"), { onChange: refreshAll });
      }
      if (AVM.modules.customSelect) {
        if ($("sortSelect")) AVM.modules.customSelect.initCustomSelect($("sortSelect"));
        if ($("pageSizeSelect")) AVM.modules.customSelect.initCustomSelect($("pageSizeSelect"));
      }

      function wireViewToggle(id) {
        const toggle = $(id);
        if (!toggle) return;
        toggle.querySelectorAll(".fr-view-toggle__btn").forEach(btn => {
          btn.onclick = () => {
            toggle.querySelectorAll(".fr-view-toggle__btn").forEach(b => {
              b.classList.remove("active");
              b.setAttribute("aria-pressed", "false");
            });
            btn.classList.add("active");
            btn.setAttribute("aria-pressed", "true");
            AVM.state.currentPage = 1;
            if (isDubaiApi) {
              const curLab = AVM.state.activeFilters.lab;
              if (btn.dataset.view === "profiles" && curLab && curLab.has("TESTS")) curLab.clear();
              if (btn.dataset.view === "tests" && curLab && (curLab.has("AVM") || curLab.has("WELLNESS"))) curLab.clear();
            } else if (btn.dataset.view === "profiles") {
              AVM.state.activeFilters.technology.clear();
              AVM.state.activeFilters.sample.clear();
              AVM.state.activeFilters.priceBand.clear();
              renderFilterGroups();
              if ($("sortSelect")) {
                $("sortSelect").value = $("sortSelect").options[0] ? $("sortSelect").options[0].value : "";
                delete $("sortSelect").dataset.userSet;
                syncCustomSelect($("sortSelect"));
              }
              AVM.state.sortMode = "sr";
            }
            refreshAll();
          };
        });
      }
      wireViewToggle("rateListViewToggle");

      if (AVM.modules.testDetail) {
        AVM.modules.testDetail.wireTestDetailDrawer();
      }

      if ($("clearFilters")) $("clearFilters").onclick = clearEveryFilter;
      if ($("activeFiltersClearAll")) $("activeFiltersClearAll").onclick = clearEveryFilter;
    }

    refreshAll();
    AVM.app = AVM.app || {};
    AVM.app.refreshAll = refreshAll;

    // drawers (cart + test detail + filters) share the same open/close pattern
    wireDrawer($("cartDrawer"), $("cartOverlay"), $("openCart"), $("closeCart"));
    wireDrawer($("testDetailDrawer"), $("testDetailOverlay"), null, null);
    wireDrawer($("filtersDrawer"), $("filtersOverlay"), $("filtersToggleBtn"), $("closeFiltersDrawer"));

    if ($("filtersDrawerApply")) {
      $("filtersDrawerApply").onclick = () => {
        if ($("filtersDrawer")) $("filtersDrawer").classList.remove("open");
        if ($("filtersOverlay")) $("filtersOverlay").classList.remove("open");
        AVM.utils.helpers.scrollResultsIntoView();
      };
    }
    if ($("filtersDrawerReset")) $("filtersDrawerReset").onclick = clearEveryFilter;

    if ($("clearCart")) $("clearCart").onclick = () => { AVM.modules.profile.clearProfile(); refreshAll(); };
    if ($("customerViewToggle")) {
      $("customerViewToggle").checked = AVM.state.customerView;
      if ($("customerViewLabel")) $("customerViewLabel").classList.toggle("customer-view-toggle--active", AVM.state.customerView);
      $("customerViewToggle").onchange = (e) => {
        AVM.state.customerView = e.target.checked;
        if ($("customerViewLabel")) $("customerViewLabel").classList.toggle("customer-view-toggle--active", e.target.checked);
        refreshAll();
      };
    }
    if ($("discountedPriceInput")) {
      $("discountedPriceInput").oninput = (e) => {
        // The field is in the visitor's GCC currency; the profile engine works
        // in INR (catalog currency), so convert on the way in.
        const typed = Number(e.target.value);
        const inr = Number.isFinite(typed) && typed > 0 ? AVM.toBase(typed) : 0;
        const applied = AVM.modules.profile.setDiscountedPrice(inr > 0 ? String(inr) : "");
        // Typing past the profile's B2C total gets capped in state — snap
        // the field back to what was actually applied (in local currency).
        if (applied != null && typed > AVM.toLocal(applied)) e.target.value = AVM.toLocal(applied);
        refreshAll();
      };
      // Selecting existing text on focus makes typing immediately overwrite the default 0.
      $("discountedPriceInput").onfocus = (e) => e.target.select();
      $("discountedPriceInput").onblur = (e) => {
        if (!e.target.value || Number(e.target.value) <= 0) {
          e.target.value = 0;
        }
      };
    }
    if ($("applyDiscountBtn")) {
      $("applyDiscountBtn").onclick = (e) => {
        e.stopPropagation();
        if (AVM.modules.profile && AVM.modules.profile.openDiscountEditor) {
          AVM.modules.profile.openDiscountEditor(cartElements);
        }
      };
    }
    if ($("discountToggleWrap")) {
      $("discountToggleWrap").onclick = () => {
        if (AVM.modules.profile && AVM.modules.profile.openDiscountEditor) {
          AVM.modules.profile.openDiscountEditor(cartElements);
        }
      };
    }
    if ($("cancelDiscountBtn")) {
      $("cancelDiscountBtn").onclick = () => {
        if (AVM.modules.profile && AVM.modules.profile.closeDiscountEditor) {
          AVM.modules.profile.closeDiscountEditor(cartElements);
          refreshAll();
        }
      };
    }
    if ($("clearDiscountedPrice")) {
      $("clearDiscountedPrice").onclick = () => {
        AVM.modules.profile.clearDiscountedPrice();
        if (AVM.modules.profile && AVM.modules.profile.closeDiscountEditor) {
          AVM.modules.profile.closeDiscountEditor(cartElements);
        }
        refreshAll();
      };
    }
    const isActionLocked = (btn) => btn && (btn.disabled || btn.classList.contains("btn--locked"));
    if ($("copyList")) {
      $("copyList").onclick = (e) => {
        if (isActionLocked($("copyList"))) {
          if (e) e.preventDefault();
          AVM.utils.helpers.showToast("Rate list is view-only — copying is disabled");
          return;
        }
        AVM.modules.exportProfile.copyProfileToClipboard();
      };
    }
    if ($("printList")) {
      $("printList").onclick = (e) => {
        if (isActionLocked($("printList"))) {
          if (e) e.preventDefault();
          AVM.utils.helpers.showToast("Rate list is view-only — printing is disabled");
          return;
        }
        AVM.modules.print.openPrintProfile();
      };
    }
    if ($("exportProfileCsv")) {
      $("exportProfileCsv").onclick = (e) => {
        if (isActionLocked($("exportProfileCsv"))) {
          if (e) e.preventDefault();
          AVM.utils.helpers.showToast("Rate list is view-only — Excel export is disabled");
          return;
        }
        AVM.modules.exportProfile.exportProfileCSV();
      };
    }
    // Exports whichever table is actually showing — Tests view exported
    // one row per test same as always, but Profiles view used to fall
    // through to this same tests export regardless (silently exporting
    // the Tests data, or "Nothing to export" if the current search/filter
    // happened to match no tests) since this button was hardwired to
    // exportRateListCSV. Routes to exportPanelsCSV instead when Profiles
    // is the active tab.
    if ($("exportRateListCsv")) {
      $("exportRateListCsv").onclick = (e) => {
        if (isActionLocked($("exportRateListCsv"))) {
          if (e) e.preventDefault();
          AVM.utils.helpers.showToast("Rate list is view-only — Excel download is disabled");
          return;
        }
        const view = rateListView();
        if (view === "profiles") {
          AVM.modules.exportProfile.exportPanelsCSV(AVM.modules.panelsTable.getFiltered(catalog.packages, view));
        } else {
          AVM.modules.exportProfile.exportRateListCSV(AVM.modules.rateList.getFiltered(catalog.standaloneTests));
        }
      };
    }

    // Close the mobile hamburger dropdown after tapping one of its links
    const navToggle = $("navToggle");
    if (navToggle) {
      document.querySelectorAll(".nav__links a").forEach(a => {
        a.addEventListener("click", () => { navToggle.checked = false; });
      });
    }

    // Currency Switcher & Global Sync
    window.AVM_refreshAll = refreshAll;

    // ---- GCC country selector (UAE / KSA / Bahrain / Oman) ----
    function syncCountryUI() {
      const c = AVM.CONFIG.COUNTRY;
      document.querySelectorAll("[data-country-pick]").forEach(btn => {
        const on = btn.dataset.countryPick === c.code;
        btn.classList.toggle("active", on);
        btn.setAttribute("aria-pressed", on ? "true" : "false");
        btn.onclick = (e) => {
          e.preventDefault();
          if (btn.dataset.countryPick !== AVM.CONFIG.COUNTRY.code) AVM.setCountry(btn.dataset.countryPick);
        };
      });
      document.querySelectorAll("[data-country-select]").forEach(sel => {
        sel.value = c.code;
        sel.onchange = () => AVM.setCountry(sel.value);
      });
      document.querySelectorAll("[data-country-name]").forEach(el => { el.textContent = c.name; });
      document.querySelectorAll("[data-country-short]").forEach(el => { el.textContent = c.short; });
      document.querySelectorAll("[data-country-flag]").forEach(el => { el.textContent = c.flag; });
      document.querySelectorAll("[data-currency-code]").forEach(el => { el.textContent = c.currency; });
      document.querySelectorAll("[data-inr]").forEach(el => {
        const v = Number(el.dataset.inr);
        const fmtInr = AVM.utils.formatters.moneyFromInr || AVM.utils.formatters.money;
        if (Number.isFinite(v)) el.textContent = (el.dataset.prefix || "") + fmtInr(v);
      });
      document.querySelectorAll("[data-country-card]").forEach(el => {
        el.classList.toggle("active", el.getAttribute("data-country-card") === c.code);
      });
      const discCurr = $("discountCurrencySymbol");
      if (discCurr) discCurr.textContent = c.currency;
      const footerNote = $("footerRateNote");
      if (footerNote) footerNote.textContent = `Rates shown in ${c.currency} for ${c.locationLabel || c.name} (${c.locationCode || ""}). Indicative rate card, not a medical prescription.`;
    }
    syncCountryUI();
  }

  function wireDrawer(drawer, overlay, openBtn, closeBtn) {
    if (!drawer || !overlay) return;
    const body = drawer.querySelector(".cart-body");
    const resetScroll = () => {
      drawer.scrollTop = 0;
      if (body) {
        body.scrollTop = 0;
        body.scrollLeft = 0;
        if (typeof body.scrollTo === "function") {
          body.scrollTo({ top: 0, left: 0, behavior: "instant" });
        }
      }
    };
    const open = () => {
      resetScroll();
      drawer.classList.add("open");
      overlay.classList.add("open");
      document.documentElement.classList.add("drawer-open");
      document.body.classList.add("drawer-open");
      requestAnimationFrame(resetScroll);
    };
    const close = () => {
      drawer.classList.remove("open");
      overlay.classList.remove("open");
      const anyOpen = document.querySelector(".cart-drawer.open, .filters-drawer.open");
      if (!anyOpen) {
        document.documentElement.classList.remove("drawer-open");
        document.body.classList.remove("drawer-open");
      }
      resetScroll();
    };
    if (openBtn) openBtn.onclick = open;
    if (closeBtn) closeBtn.onclick = close;
    overlay.onclick = close;
    document.addEventListener("keydown", e => { if (e.key === "Escape") close(); });
  }

  init();
})();
