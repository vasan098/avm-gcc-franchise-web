window.AVM = window.AVM || {};
AVM.modules = AVM.modules || {};

(function () {
  // Renders the homepage rate list's Profiles view — one common panel
  // (Kidney Profile, Liver Profile, ...) per row instead of one test per
  // row, reusing the same .fr-row/.fr-head grid shell the Tests view
  // already has loaded. Each row can expand to a "tests included" line
  // (every test, and any calculated extra, that panel bundles in) —
  // collapsed by default so a page with several panels doesn't turn into
  // one long list of test names.
  //
  // The Technology filter (state.activeFilters.technology, same chips as
  // the Tests view) applies here too — a panel matches if *any* of its
  // tests use one of the selected technologies, not only if every test
  // does, so picking a technology never hides a panel that's genuinely
  // relevant to it just because one other test inside happens to use a
  // different one.
  //
  // Each profile's price is its own flat, hand-set number (see data.js
  // `pricing` and calculations.js packagePricing()) — NOT summed from its
  // listed tests' own B2B/B2C prices the way every profile used to be
  // priced.
  //
  // Sort reuses the homepage's existing #sortSelect rather than a separate
  // dropdown just for panels — the same options (Default/Name/B2B/B2C/
  // Margin) read just as naturally against a panel's own price as they do
  // against a single test's — see the sorter map below, keyed by the exact
  // same option values #sortSelect's markup already uses.
  const expanded = new Set();

  const SORTERS = {
    name: (a, b) => a.pkg.name.localeCompare(b.pkg.name),
    "b2b-asc": (a, b) => a.pricing.b2b - b.pricing.b2b,
    "b2b-desc": (a, b) => b.pricing.b2b - a.pricing.b2b,
    "b2c-asc": (a, b) => a.pricing.b2c - b.pricing.b2c,
    "b2c-desc": (a, b) => b.pricing.b2c - a.pricing.b2c,
    "margin-desc": (a, b) => b.pricing.margin - a.pricing.margin,
    "margin-asc": (a, b) => a.pricing.margin - b.pricing.margin,
  };

  function cleanProfileName(name) {
    return (name || "").trim();
  }

  function cleanTestName(name) {
    return (name || "").trim();
  }

  // One chip per test rather than a paragraph of names strung together with bullets. A run-on
  // line of thirty-odd names gives the eye nothing to count or scan by; chips wrap into a grid
  // that reads as a list, and a derived figure is marked as such so it is not mistaken for a
  // test that gets run (and billed) on its own.
  // One chip per test. A run-on line of thirty names strung together with bullets gives the
  // eye nothing to count or scan by; chips wrap into a grid that reads as a list.
  // One chip per test. A run-on line of thirty names strung together with bullets gives the
  // eye nothing to count or scan by; chips wrap into a grid that reads as a list.
  function chipList(names, esc, derived) {
    const { highlightAsterisk } = AVM.utils.formatters;
    const cls = derived ? "fr-tests fr-tests--derived" : "fr-tests";
    return `<ul class="${cls}">${names
      .map(n => `<li class="fr-tests__item">${highlightAsterisk(esc(n))}</li>`)
      .join("")}</ul>`;
  }

  function memberChips(resolved, calculatedParams, esc, headingAlreadyNamesIt) {
    const tests = resolved.map(t => {
      const n = cleanTestName(t.name);
      return (t.paramCount || 1) > 1 ? `${n} (${t.paramCount})` : n;
    });
    const derived = calculatedParams || [];

    if (headingAlreadyNamesIt && derived.length === 0 && tests.length <= 1) return "";

    let html = tests.length ? chipList(tests, esc) : "";
    if (derived.length) html += chipList(derived, esc, true);
    return html;
  }

  function renderTestDetails(pkg, items, byCode, esc) {
    const { packageTestCount } = AVM.modules.calculations;
    if (pkg.groups && pkg.groups.length) {
      // Each group carries its own calculatedParams (the same ratios its
      // matching standalone panel already lists — see data.js), folded
      // onto that group's own line rather than pulled out into a
      // separate "Calculated Parameters" section, so e.g. eGFR reads
      // under Kidney Profile the same way it does on the Kidney Profile
      // package itself.
      //
      // A group that's just one standalone test and nothing else (the
      // Calcium/CRP/TSH-style entries split out of what used to be one
      // "Additional Tests" bucket) gets the exact same block treatment
      // as Kidney Profile or Liver Profile — same heading style, same
      // left rail — just without a body line, since a one-item line
      // would only repeat the heading's own name.
      return pkg.groups.map(g => {
        const resolved = g.codes.map(c => byCode[c]).filter(Boolean);

        // The count in the heading is the same weighted packageTestCount()
        // math the profile's own Test Count uses (a code like CBC reports
        // more than one result on its own — see data.js's paramCount) —
        // not just how many lines are listed below, which for CBC would
        // undercount it as 1 instead of the real 21. Skipped entirely for
        // a genuine single-parameter group (count === 1, e.g. Phosphorous
        // on its own) — "(1)" next to a heading that's already just one
        // test's own name only repeats what's obvious.
        const count = packageTestCount({ calculatedParams: g.calculatedParams }, resolved);
        const countLabel = count === 1 ? "" : ` (${count})`;
        const body = memberChips(resolved, g.calculatedParams, esc, true);
        return `
          <div class="fr-panel-details__group">
            <span class="fr-panel-details__group-label">${esc(g.label)}${countLabel}</span>
            ${body}
          </div>`;
      }).join("");
    }
    // Four CRL profiles describe their contents in prose in the source workbook ("35 AMINO
    // ACIDS", "215 TARGETS") rather than listing codes, so there is nothing to make chips out
    // of - the sentence itself is all there is to show.
    if (items.length === 0 && !(pkg.calculatedParams || []).length && pkg.contentsText) {
      return `<p class="fr-tests__prose">${esc(pkg.contentsText)}</p>`;
    }

    return memberChips(items, pkg.calculatedParams, esc, false);
  }

  // Plain-text version of the same "Tests included" breakdown, for the
  // Profiles Excel export's own column (see export.js's exportPanelsCSV)
  // — a spreadsheet cell can't hold renderTestDetails()'s HTML, so this
  // mirrors its group-aware logic with ", "/"; " joins instead of dots
  // and <div>s.
  function testsIncludedText(pkg, items) {
    if (pkg.groups && pkg.groups.length) {
      const { byCode } = AVM.data.getCatalog();
      return pkg.groups.map(g => {
        const resolved = g.codes.map(c => byCode[c]).filter(Boolean);

        return `${g.label}: ${names.join(", ")}`;
      }).join("; ");
    }
    const names = [...items.map(t => cleanTestName(t.name)), ...(pkg.calculatedParams || [])];
    if (names.length === 0 && pkg.contentsText) {
      return pkg.contentsText;
    }
    return names.join(", ");
  }

  // Shared by the on-page table below and the Profiles "Export Excel"
  // button (see export.js's exportPanelsCSV) — both need the exact same
  // active-technology + search filtering and Default/Name/B2B/B2C/Margin
  // sort, so the exported file always matches what's currently on screen.
  // Reads straight off AVM.state (search.js/sorting.js keep it in sync
  // with the search box and sort dropdown), same convention rate-list.js's
  // own getFiltered() uses.
  let activeSubView = "profiles";

  function getFiltered(packages, subView = activeSubView) {
    const cat = AVM.data.getCatalog();
    const { byCode } = cat;
    const isDubaiApi = Boolean(cat && cat.isDubaiApi);
    const term = (AVM.state.searchTerm || "").trim().toLowerCase();
    const activeTech = AVM.state.activeFilters.technology;
    const activeLab = AVM.state.activeFilters.lab;
    const activePrice = AVM.state.activeFilters.priceBand;
    const activeSample = AVM.state.activeFilters.sample;
    const rows = (packages || [])
      .filter(pkg => pkg.active !== false)
      .map(pkg => {
        const items = (pkg.items && pkg.items.length) ? pkg.items : (pkg.codes || []).map(c => byCode[c]).filter(Boolean);
        return { pkg, items, pricing: AVM.modules.calculations.packagePricing(pkg) };
      })
      .filter(({ pkg, items, pricing }) => {
        const activeCategory = AVM.state.activeFilters.category;
        if (isDubaiApi) {
          if (activeCategory && activeCategory.size && AVM.state.dubaiGroupProductIds) {
            if (!AVM.state.dubaiGroupProductIds.has(Number(pkg.productId))) return false;
          }
          if (activeSample && activeSample.size) {
            const wantFast = activeSample.has("fasting");
            const wantNon = activeSample.has("non-fasting");
            if (wantFast && !wantNon && !pkg.isFasting) return false;
            if (wantNon && !wantFast && pkg.isFasting) return false;
          }
          if (activePrice && activePrice.size) {
            const priceOk = [...activePrice].some(bandId => {
              const band = (AVM.CONFIG.PRICE_BANDS || []).find(b => b.id === bandId);
              if (!band) return false;
              const v = pricing.b2c || 0;
              if (band.min != null && v < band.min) return false;
              if (band.max != null && v > band.max) return false;
              return true;
            });
            if (!priceOk) return false;
          }
        } else {
          if (activeCategory && activeCategory.size) {
            const matchCat = items.some(t => activeCategory.has(t.categoryId) || activeCategory.has(t.category)) ||
                             [...activeCategory].some(catId => {
                               const cats = (AVM.data && AVM.data.getCategories) ? AVM.data.getCategories() : [];
                               const catObj = cats.find(c => c.id === catId || c.label === catId);
                               const label = (catObj ? catObj.label : catId).toLowerCase();
                               return pkg.name.toLowerCase().includes(label) || (pkg.category && pkg.category.toLowerCase().includes(label));
                             });
            if (!matchCat) return false;
          }
          if (activeTech.size && !items.some(t => activeTech.has(t.tech)) && !activeTech.has(pkg.tech)) return false;
        }
        if (activeLab && activeLab.size && !activeLab.has("ALL")) {
          const match = [...activeLab].some(lab => {
            if (pkg.categoryCode && pkg.categoryCode === lab) return true;
            if (lab === "LPL") return pkg.processedAt === "LPL";
            if (lab === "CRL") return pkg.processedAt === "CRL" || pkg.category === "Speciality" || pkg.category === "CRL";
            return pkg.processedAt === lab || pkg.category === lab;
          });
          if (!match) return false;
        }
        if (term) {
          const hay = [
            pkg.name,
            pkg.code,
            pkg.displayCode,
            pkg.productCode,
            pkg.categoryName,
            pkg.labCode,
            pkg.contentsText,
            pkg.department,
            pkg.specialty,
            ...(pkg.aliases || [])
          ];
          const matchesTerm = hay.some(v => v && String(v).toLowerCase().includes(term));
          if (!matchesTerm) return false;
        }
        return true;
      });

    if (SORTERS[AVM.state.sortMode]) {
      rows.sort(SORTERS[AVM.state.sortMode]);
    } else if (isDubaiApi) {
      rows.sort((a, b) => (a.pkg.sr || 0) - (b.pkg.sr || 0));
    } else {
      const grp = r => String(r.pkg.processedAt || "LPL").toUpperCase() === "LCT" ? 1 : 0;
      rows.sort((a, b) => (grp(a) - grp(b)) || ((b.pricing.b2c || 0) - (a.pricing.b2c || 0)));
    }
    return rows;
  }

  function renderPanelsTable({ packages, subView, elements, onChange }) {
    if (subView) activeSubView = subView;
    if (!elements || !elements.body) return;
    const { money, escapeHtml: esc } = AVM.utils.formatters;
    const { byCode } = AVM.data.getCatalog();
    const { packageTestCount } = AVM.modules.calculations;

    if (elements.head) {
      elements.head.className = "fr-head fr-panels-head";
      elements.head.innerHTML = `<div>Profile</div><div>Processed<br>At</div><div>B2B</div><div>B2C</div><div title="Includes Promotion, Collection, Consumables, Logistics & Margin">PCCLM</div><div></div>`;
    }

    const rows = getFiltered(packages, activeSubView);
    const totalItems = rows.length;
    const { currentPage, pageSize } = AVM.state;
    const start = (currentPage - 1) * pageSize;
    const shown = rows.slice(start, start + pageSize);

    if (totalItems === 0) {
      elements.body.innerHTML = `<div class="fr-empty">No profiles match that search/filter.</div>`;
      if (elements.count) elements.count.textContent = "";
      if (elements.paginationWrap) elements.paginationWrap.innerHTML = "";
      return;
    }

    const rangeText = `${start + 1}–${start + shown.length}`;
    if (elements.count) {
      elements.count.textContent = `Showing ${rangeText} of ${totalItems} matching profiles`;
    }

    const currentKey = `${AVM.state.currentPage}_${AVM.state.pageSize}_${AVM.state.sortMode}_${AVM.state.search || ""}_${Array.from(AVM.state.activeFilters.lab || []).sort().join(",")}_${activeSubView}`;
    const shouldResetScroll = (renderPanelsTable._lastFilterKey !== currentKey);
    renderPanelsTable._lastFilterKey = currentKey;

    const prevScroll = elements.body ? elements.body.scrollTop : 0;
    elements.body.innerHTML = shown.map(({ pkg, items, pricing }) => {
      const isAdded = AVM.modules.profile.isPackageActive(pkg);
      // A profile not yet added itself can still share tests with a
      // bigger one already in the cart — e.g. Total Thyroid Profile
      // shares just its TSH with AVM 1 Profile (which doesn't have
      // Total T3/T4 at all). Whether that shows as Blocked/⊘ depends on
      // which one is actually bigger (see profile.js's
      // blockingPackage/isBiggerThan, same "No of Tests" count this
      // table's own column shows): adding a genuinely bigger profile
      // over a smaller active one is a working "+" that auto-replaces
      // the smaller one (not blocked — see addPackage), while adding a
      // smaller/redundant one over a bigger active one stays Blocked, same
      // treatment as a conflicting individual test (see rate-list.js).
      // Only checked when not already added itself — an actively-added
      // profile always shows its normal "✓ Added" state, even if some
      // other bundle happens to share a test with it too.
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
      const testCount = packageTestCount(pkg, items);

      const isDubaiRow = Boolean(pkg.isDubaiApi);
      let priceCells;
      if (isDubaiRow) {
        const fastBadge = pkg.isFasting
          ? `<span class="cell-lab cell-lab--crl" title="Fasting required">Fasting</span>`
          : `<span class="cell-lab cell-lab--lpl" title="No fasting required">Non-Fasting</span>`;
        priceCells = `
          <div class="cell-price"><span class="mobile-label">Fasting</span>${fastBadge}</div>
          <div class="cell-price"><span class="mobile-label">TAT</span>${esc(pkg.tat || "—")}</div>
          <div><span class="mobile-label">Price</span><span class="cell-margin">${money(pricing.b2c)}</span></div>`;
      } else {
        const marginVal = pricing.margin ?? (pricing.b2c - pricing.b2b);
        const marginStr = (marginVal >= 0 ? "+" : "") + money(marginVal, false);
        priceCells = `
          <div class="cell-price"><span class="mobile-label">B2B</span>${money(pricing.b2b, false)}</div>
          <div class="cell-price is-b2c"><span class="mobile-label">B2C</span>${money(pricing.b2c, false)}</div>
          <div><span class="mobile-label">PCCLM</span><span class="cell-margin">${marginStr}</span></div>`;
      }

      return `
        <div class="fr-row fr-panels-row">
          <div class="cell-name">
            <button type="button" class="fr-profile-toggle" data-toggle-pkg="${esc(pkg.id)}" aria-expanded="false" title="Click to view details for ${esc(cleanProfileName(pkg.name))}">
              <span class="fr-profile-name">${esc(cleanProfileName(pkg.name))}</span>
              <span class="fr-profile-count">${testCount}</span>
            </button>
          </div>
          <div class="cell-lab-wrap"><span class="mobile-label">${isDubaiRow ? "Lab" : "Processed At"}</span><span class="cell-lab cell-lab--${esc(pkg.processedAt || "LPL").toLowerCase()}" title="${esc(pkg.labCode || "AVM Labs")}">${esc(isDubaiRow ? (pkg.labCode || "AVM Labs") : (pkg.processedAt || "LPL"))}</span></div>
          ${priceCells}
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

    elements.body.querySelectorAll(".fr-profile-toggle").forEach(btn => {
      btn.onclick = (e) => {
        e.stopPropagation();
        const id = btn.dataset.togglePkg;
        if (id && AVM.modules.testDetail) {
          AVM.modules.testDetail.openTestDetail(id, onChange);
        }
      };
    });

    elements.body.querySelectorAll(".fr-panels-row").forEach(row => {
      row.style.cursor = "pointer";
      row.onclick = (e) => {
        if (e.target.closest(".add-btn") || e.target.closest(".cell-action")) return;
        const toggleBtn = row.querySelector(".fr-profile-toggle");
        const id = toggleBtn ? toggleBtn.dataset.togglePkg : null;
        if (id && AVM.modules.testDetail) {
          AVM.modules.testDetail.openTestDetail(id, onChange);
        }
      };
    });

    elements.body.querySelectorAll(".add-btn").forEach(btn => {
      btn.onclick = () => {
        const { packageById } = AVM.data.getCatalog();
        const pkg = packageById[btn.dataset.pkg];
        if (!pkg) return;
        if (AVM.modules.profile.isPackageActive(pkg)) AVM.modules.profile.removePackage(pkg);
        else AVM.modules.profile.addPackage(pkg);
        if (onChange) onChange();
      };
    });

    if (elements.paginationWrap) {
      AVM.modules.pagination.renderPagination({ container: elements.paginationWrap, totalItems, onChange });
    }
  }

  AVM.modules.panelsTable = { renderPanelsTable, getFiltered, testsIncludedText, renderTestDetails, expanded, cleanProfileName };
})();
