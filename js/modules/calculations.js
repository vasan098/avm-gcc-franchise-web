window.AVM = window.AVM || {};
AVM.modules = AVM.modules || {};

(function () {
  function margin(test) {
    if (!test) return 0;
    const b2c = typeof test.b2c === "number" ? test.b2c : 0;
    const b2b = typeof test.b2b === "number" ? test.b2b : 0;
    return Math.round(b2c - b2b);
  }

  function marginPercentage(b2b, b2c) {
    if (!b2b) return 0;
    return ((b2c - b2b) / b2b) * 100;
  }

  // Minimum Patient Billing only kicks in when a Serum sample is actually
  // being drawn: that's the tube the ₹100 floor is protecting, since a
  // visit with no serum draw at all shouldn't be bumped up on its account.
  // Once at least one Serum-sample test is in the mix, though, the floor
  // covers the patient's *whole* combined bill for that visit — every
  // sample type together, not just the serum tests' own subtotal — since
  // it's a single blood draw covering the whole order, not per sample type.
  // A visit with zero Serum-sample tests is billed at its raw total, however
  // low, with no floor at all.
  const MPB_FLOOR = 100;

  function isSerumSample(test) {
    return test.sampleId === "serum";
  }

  // Floors a raw total at MPB_FLOOR — but only once there's actually
  // something being billed; an empty cart stays ₹0, never bumped to ₹100.
  function mpbFloor(raw) {
    return raw > 0 && raw < MPB_FLOOR ? MPB_FLOOR : raw;
  }

  // The MPB-adjusted total for a set of items: the raw combined total,
  // floored at ₹100 — but only when at least one item is a Serum sample.
  // No serum test in the set at all means no floor, regardless of how low
  // the raw total is.
  function netB2bWithMpb(items) {
    if (AVM.CONFIG && AVM.CONFIG.IS_NATIVE_API_CURRENCY) {
      return items.reduce((sum, t) => sum + (Number(t.b2b) || 0), 0);
    }
    const raw = items.reduce((sum, t) => sum + (Number(t.b2b) || 0), 0);
    return items.some(isSerumSample) ? mpbFloor(raw) : raw;
  }

  // `margin`/`marginPercentage`/`b2b` stay raw (pre-MPB) so they still
  // match a straight sum of each item's own numbers — callers that render
  // per-line-item figures alongside a total (Excel columns summed by an
  // actual SUM() formula, the print table's footer row) stay internally
  // consistent with what's printed above them.
  //
  // `netB2b` is the actual billable B2B total: the raw sum, floored once at
  // ₹100 (see `netB2bWithMpb`) — but only when a Serum-sample test is in the
  // list at all; a list with none stays at its raw total. `netMargin`/
  // `netMarginPercentage` are that same post-MPB figure for callers that
  // want the partner's actual bottom line (cart drawer headline, print
  // summary cards, clipboard copy). Recompute by calling `totals` again
  // after any add/remove — nothing here is cached, so it always reflects
  // the current item list.
  function totals(items) {
    const b2b = items.reduce((sum, t) => sum + t.b2b, 0);
    const b2c = items.reduce((sum, t) => sum + t.b2c, 0);
    const netB2b = netB2bWithMpb(items);
    const marginVal = Math.round(b2c - b2b);
    const netMarginVal = Math.round(b2c - netB2b);

    return {
      b2b, b2c, netB2b,
      margin: marginVal,
      marginPercentage: b2b ? (marginVal / b2b) * 100 : 0,
      netMargin: netMarginVal,
      netMarginPercentage: netB2b ? (netMarginVal / netB2b) * 100 : 0,
    };
  }

  // A profile's real test count per the source rate card — its priced codes
  // plus whatever calculated/derived parameters ride along with them for
  // free (e.g. Kidney Profile is 4 priced codes + eGFR + BUN/Creatinine
  // Ratio = 6 "tests", even though only 4 are separately billed). A single
  // priced code can itself report more than one result (CBC's one
  // "Hemogram - 6 Part (Diff)" line is 28 reportable parameters, CUA's
  // "Complete Urine Analysis" is 22) — see each test's own paramCount
  // in data.js; tests without one count as 1.
  // Needs the resolved test objects (not just pkg.codes) to read that
  // field, so the caller passes the same `items` it already resolved for
  // totals().
  function packageTestCount(pkg, items) {
    if (typeof pkg.testCount === 'number' && pkg.testCount > 0) return pkg.testCount;
    if (pkg.groups && pkg.groups.length && (!items || items.length === 0)) {
      const cat = AVM.data && AVM.data.getCatalog ? AVM.data.getCatalog() : null;
      if (cat && cat.byCode) {
        return pkg.groups.reduce((sum, g) => {
          const resolved = (g.codes || []).map(c => cat.byCode[c]).filter(Boolean);
          return sum + packageTestCount({ calculatedParams: g.calculatedParams }, resolved);
        }, 0);
      }
    }
    const codeCount = (items || []).reduce((n, t) => n + (t.paramCount || 1), 0);
    const count = codeCount + (pkg.calculatedParams ? pkg.calculatedParams.length : 0);
    if (count > 0) return count;
    const match = pkg.name && pkg.name.match(/\((\d+)\)/);
    if (match) return parseInt(match[1], 10);
    return (pkg.codes && pkg.codes.length) ? pkg.codes.length : 1;
  }

  // A profile's own flat price (see each package's `pricing` in data.js) —
  // NOT assembled from its member tests' own B2B/B2C prices the way every
  // profile used to be priced. No MPB floor either: that's a per-profile
  // billing rule for individually-priced tests, and doesn't apply to a
  // bundle that's already one flat number.
  function packagePricing(pkg) {
    const p = pkg.pricing || { b2b: 0, b2c: 0 };
    const m = Math.round(p.b2c - p.b2b);
    return {
      b2b: p.b2b, b2c: p.b2c,
      margin: m,
      marginPercentage: p.b2b ? (m / p.b2b) * 100 : 0,
    };
  }

  // The cart's real combined total: individually-added tests plus every
  // fixed-price profile currently in the cart, each contributing its own
  // flat number — then the ₹100 Minimum Patient Billing floor is applied
  // once to the *combined* raw total of the individually-added tests (see
  // `netB2bWithMpb`), but only when at least one of those individually-added
  // tests is a Serum sample; a cart with none stays at its raw total no
  // matter how low. Bundles (already a flat number) always pass through
  // untouched, on top of that. Never double-counts with `individualItems`,
  // since a profile's own tests are never added there in the first place
  // (see profile.js's addPackage). Returns the exact same shape totals()
  // does so every caller downstream (cart drawer, print page, margin box)
  // works unchanged either way.
  function cartTotals(individualItems, bundlePkgs) {
    const rawB2b = individualItems.reduce((sum, t) => sum + t.b2b, 0);
    const rawB2c = individualItems.reduce((sum, t) => sum + t.b2c, 0);

    let bundleB2b = 0, bundleB2c = 0;
    (bundlePkgs || []).forEach(pkg => {
      const p = pkg.pricing || { b2b: 0, b2c: 0 };
      bundleB2b += p.b2b;
      bundleB2c += p.b2c;
    });

    const b2b = rawB2b + bundleB2b;
    const b2c = rawB2c + bundleB2c;
    const netB2b = netB2bWithMpb(individualItems) + bundleB2b;
    const marginVal = Math.round(b2c - b2b);
    const netMarginVal = Math.round(b2c - netB2b);

    return {
      b2b, b2c, netB2b,
      margin: marginVal,
      marginPercentage: b2b ? (marginVal / b2b) * 100 : 0,
      netMargin: netMarginVal,
      netMarginPercentage: netB2b ? (netMarginVal / netB2b) * 100 : 0,
    };
  }

  const SYSTEM_DISCOUNT_TIERS = [
    { above: 2000, pct: 20 },
    { above: 1000, pct: 10 },
  ];

  function systemDiscountPct(b2c) {
    const tier = SYSTEM_DISCOUNT_TIERS.find(t => b2c > t.above);
    return tier ? tier.pct : 0;
  }

  // What the patient actually pays for a profile whose Test/Profile Price
  // total is `b2c`: the system discount above always applies, and a
  // staff-typed `manual` price (see profile.js's discount editor) only
  // takes over when it goes *below* that — it's an extra discount on top,
  // never a way to charge more than the system price. Every place that
  // shows the patient's price (cart drawer, customer copy, Copy List,
  // Excel, print page) goes through this so they all agree.
  function patientPrice(b2c, manual) {
    const isNativeApi = Boolean(AVM.CONFIG && AVM.CONFIG.IS_NATIVE_API_CURRENCY);
    const systemPct = isNativeApi ? 0 : systemDiscountPct(b2c);
    const systemPrice = isNativeApi ? b2c : Math.round(b2c * (100 - systemPct) / 100);
    const hasManual = typeof manual === "number" && manual > 0 && manual < systemPrice;
    const price = hasManual ? manual : systemPrice;
    return {
      original: b2c, systemPct, systemPrice, systemDiscount: Math.max(0, b2c - systemPrice),
      hasManual, price, isDiscounted: price < b2c,
    };
  }

  AVM.modules.calculations = {
    margin, marginPercentage, totals, packageTestCount, packagePricing, cartTotals,
    systemDiscountPct, patientPrice,
  };
})();
