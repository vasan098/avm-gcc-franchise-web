/* Sticky offsets, measured rather than guessed.
 *
 * The header and the rate-list controls are both sticky, and the table's own header row sticks
 * below them. Those offsets used to be written into the stylesheet as pixels - top:64px for the
 * controls, top:260px for the table head - with a comment asking whoever changed either bar to
 * re-measure both by hand. Nobody did, and the numbers drifted: the header renders at 69.67px,
 * not 64, and the controls end at 256.67 while the table head waited until 281.5, leaving a gap
 * that scrolling rows showed through.
 *
 * The two heights are measured here and published as custom properties, so the stylesheet can
 * stack the bars off real numbers and stay right when the content of either one changes.
 */
(function () {
  "use strict";

  const root = document.documentElement;

  function publish() {
    const header = document.querySelector(".site-header");
    const controls = document.querySelector(".fr-sticky-controls");

    const headerH = header ? Math.round(header.getBoundingClientRect().height) : 0;
    root.style.setProperty("--sticky-header-h", headerH + "px");

    // The controls are themselves sticky under the header, so their own height is only the part
    // the table head has to clear. Absent on pages that have no rate list, where it is simply 0.
    const controlsH = controls ? Math.round(controls.getBoundingClientRect().height) : 0;
    root.style.setProperty("--sticky-controls-h", controlsH + "px");
  }

  publish();
  window.addEventListener("load", publish);
  window.addEventListener("resize", publish);

  // The controls grow and shrink in use - the filter panel opens, chips wrap onto a second line
  // at narrow widths - and each of those changes where the table head belongs.
  if (typeof ResizeObserver === "function") {
    const observed = [".site-header", ".fr-sticky-controls"]
      .map(sel => document.querySelector(sel))
      .filter(Boolean);
    if (observed.length) {
      const ro = new ResizeObserver(publish);
      observed.forEach(el => ro.observe(el));
    }
  }
})();
