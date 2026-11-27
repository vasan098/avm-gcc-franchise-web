window.AVM = window.AVM || {};
AVM.utils = AVM.utils || {};

(function () {
  const CONFIG = AVM.CONFIG;

  // Every render path (rate list, cart, print, exports) builds its whole
  // markup in one .map().join("") and calls this per row — one bad/missing
  // price field used to throw mid-render and blank the entire table, not
  // just that row. "—" signals "no price on file" instead of pretending
  // it's free (₹0) or crashing. Negative amounts (e.g. a bad-data B2C <
  // B2B margin) get a leading "-" instead of "₹-500".
  // Catalog prices are INR; every amount shown is converted to the visitor's
  // GCC currency (AED / SAR / BHD / OMR) via AVM.toLocal — see config.js.
  function money(n, opts = true) {
    if (typeof n !== "number" || !Number.isFinite(n)) return "—";
    const includeSymbol = typeof opts === "boolean" ? opts : (opts && opts.symbol !== false);
    const forceInr = typeof opts === "object" && opts && opts.fromInr === true;
    const cfg = AVM.CONFIG || {};
    const c = cfg.COUNTRY || { currency: "AED", decimals: 2, usdRate: 3.6725, roundTo: 1 };
    const sign = n < 0 ? "-" : "";
    const local = forceInr
      ? (AVM.inrToLocal ? AVM.inrToLocal(Math.abs(n), c) : Math.abs(n))
      : (AVM.toLocal ? AVM.toLocal(Math.abs(n), c) : Math.abs(n));
    const hasFraction = Math.abs(local - Math.round(local)) > 0.0005;
    const isNative = !forceInr && Boolean(cfg.IS_NATIVE_API_CURRENCY);
    const dec = typeof c.decimals === "number" ? c.decimals : 2;
    const minFrac = local === 0 ? 0 : (isNative ? (hasFraction ? Math.min(dec, 3) : 0) : Math.min(dec, 2));
    const maxFrac = isNative ? dec : Math.min(dec, 2);
    const formatted = local.toLocaleString("en-US", {
      minimumFractionDigits: minFrac,
      maximumFractionDigits: maxFrac,
    });
    return sign + (includeSymbol ? c.currency + "\u00A0" : "") + formatted;
  }

  function moneyFromInr(inr, includeSymbol = true) {
    return money(inr, { symbol: includeSymbol, fromInr: true });
  }

  // Plain number in local currency (no symbol, no grouping) — for inputs / exports
  function toLocalNumber(n) {
    if (typeof n !== "number" || !Number.isFinite(n)) return 0;
    return AVM.toLocal ? AVM.toLocal(n) : n;
  }

  function moneyNoSymbol(n) {
    return money(n, false);
  }

  function moneyUsd(usd, includeSymbol = true) {
    if (typeof usd !== "number" || !Number.isFinite(usd)) return "—";
    const sign = usd < 0 ? "-" : "";
    const absVal = Math.abs(usd);
    if (absVal === 0) return includeSymbol ? "$0" : "0";
    const formatted = absVal.toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
    return sign + (includeSymbol ? "$" : "") + formatted;
  }

  function pluralize(count, singular, plural = singular + "s") {
    return `${count} ${count === 1 ? singular : plural}`;
  }

  const ESCAPE_MAP = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
  // Every render path (rate list, cart, test detail, print) interpolates
  // catalog text — test names, categories, tech labels, aliases — straight
  // into innerHTML, including inside HTML attributes like aria-label/title
  // (e.g. `aria-label="Add ${t.name}"`). The catalog is hand-edited JSON
  // with no validation, so a stray `"` or `&` in a name/category breaks the
  // attribute (or the row markup) it lands in — this isn't primarily an
  // XSS defense (the catalog is staff-edited, not user-submitted), it's
  // making the render robust against ordinary special characters in real
  // data. Escape at the point of interpolation, not the data itself, so
  // catalog values stay natural (unescaped) everywhere else they're read.
  function escapeHtml(s) {
    if (s == null) return "";
    return String(s).replace(/[&<>"']/g, ch => ESCAPE_MAP[ch]);
  }

  // A literal "*" in a calculated parameter's own label (e.g. "eGFR (For
  // Adults*)") is a caveat marker, not decoration — colored differently
  // (see .calc-star) so it actually draws the eye instead of blending
  // into the rest of the name. Safe to run on already-escaped text: "*"
  // isn't one of escapeHtml's special characters, so it survives
  // escaping untouched either way.
  function highlightAsterisk(s) {
    return s.replace(/\*/g, '<span class="calc-star">*</span>');
  }

  AVM.utils.formatters = { money, moneyFromInr, moneyNoSymbol, toLocalNumber, moneyUsd, convertInrToUsd: AVM.convertInrToUsd, pluralize, escapeHtml, highlightAsterisk };
})();
