/* GCC: convert the INR figures on the SARC page tables into the visitor's
   currency (same INR -> USD -> local rule as the rate list, but without the
   price rounding, since these are per-test costs). */
(function () {
  const cfg = window.AVM && AVM.CONFIG;
  if (!cfg || !cfg.COUNTRY) return;
  const c = cfg.COUNTRY;
  const dec = c.decimals ? 3 : 2;
  const fine = inr => ((inr / cfg.USD_RATE) * c.usdRate).toLocaleString("en-US", { minimumFractionDigits: dec, maximumFractionDigits: dec });

  ["chapter-qc-cost", "chapter-reagent-cost", "chapter-logistics-cost"].forEach(id => {
    const ch = document.getElementById(id);
    if (!ch) return;
    ch.querySelectorAll("th").forEach(th => { th.textContent = th.textContent.replace(/INR\//, c.currency + "/"); });
    ch.querySelectorAll(".SARC-chapter__desc").forEach(p => { p.innerHTML = p.innerHTML.replace(/In INR\//, "In " + c.currency + "/"); });
    ch.querySelectorAll("tbody tr").forEach(tr => {
      const td = tr.querySelector("td:nth-child(3)");
      if (!td) return;
      const inr = parseFloat(td.textContent.replace(/,/g, ""));
      if (Number.isFinite(inr)) { td.textContent = fine(inr); td.title = "₹" + inr + " in AVMLabs India"; }
    });
  });
})();
