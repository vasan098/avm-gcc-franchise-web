window.AVM = window.AVM || {};
AVM.modules = AVM.modules || {};

(function () {
  // GCC: every amount on the MFC page is defined in INR (same programme as
  // AVMLabs India) and shown in the visitor's currency via M().
  function M(inr) {
    return AVM.utils.formatters.moneyFromInr
      ? AVM.utils.formatters.moneyFromInr(inr)
      : AVM.utils.formatters.money(inr);
  }
  const SUB = (t) => ` <span style="font-size: 16px; font-weight: 500; color: var(--ink-soft);">${t}</span>`;

  function syncMccCurrency() {
    const set = (sel, txt, html) => { const el = document.querySelector(sel); if (el) el[html ? "innerHTML" : "textContent"] = txt; };
    set('[data-mcc-hero="onboarding-val"]', M(2500));
    set('[data-mcc-hero="onboarding-sub"]', `Per B2B Client on completion of ${M(25000)} realized revenue`);
    set('[data-mcc-hero="revenue-sub"]', `Up to ${M(6000)} per B2B Client/month recurring revenue`);
    set('[data-mcc-cb="stream1-amt"]', M(2500) + SUB("per B2B Client"), true);
    set('[data-mcc-cb="stream1-cond"]', `Payable on completion of ${M(25000)} realized revenue`);
    set('[data-mcc-cb="stream1-desc"]', `Earn a ${M(2500)} incentive for every B2B Client you onboard on completion of ${M(25000)} realized revenue with AVMLabs.`);
    set('[data-mcc-cb="stream2-cond"]', `Maximum ${M(6000)} per B2B Client per month recurring`);
    set('[data-mcc-cb="stream2-desc"]', `Earn 10% of the monthly testing revenue from each B2B Client — up to ${M(6000)} per client every month on an ongoing recurring basis.`);
    set('[data-mcc-cb="stream3-amt"]', M(60000) + SUB("per month"), true);
    set('[data-mcc-cb="stream3-cond"]', `With 10 active B2B Clients earning ${M(6000)} each`);
    set('[data-mcc-cb="stream3-desc"]', `Onboard 10 B2B Clients and earn ${M(6000)} per client every month — generating a steady ${M(60000)} recurring monthly income that continues as you onboard more clients.`);
    set('#mccBbcsBadge', `${M(2500)} bonus / client`);
    set('#mccRevenueBadge', `10% up to ${M(6000)}/mo`);
    set('#mccRevStepMin', M(20000));
    set('#mccRevStepMid', M(80000));
    set('#mccRevStepMax', M(150000));
    const presets = document.querySelectorAll('.mcc-calc-preset-btn');
    [[5, 30000], [10, 60000], [15, 90000]].forEach(([n, v], i) => {
      if (presets[i]) presets[i].textContent = `${n} B2B Clients (${M(v)}/mo)`;
    });
    set('[data-mcc-faq="q1"]', `When will this ${M(2500)} onboarding incentive be paid?`);
    set('[data-mcc-faq="a1"]', `The ${M(2500)} milestone incentive is paid on completion of ${M(25000)} realized revenue by your onboarded B2B Client with us.`);
    set('[data-mcc-faq="a2"]', `For every B2B Client under your code, you receive 10% of their monthly diagnostic test billing with us, up to ${M(6000)} per client per month. You receive this every month for 4 years on an ongoing recurring basis as long as the client continues testing with Us. Minimum 10 BBC overall to be eligible for incentive.`);
  }

  function initMccCalculator() {
    syncMccCurrency();
    const calc = document.querySelector('.mcc-calculator');
    if (!calc) return;

    const bbcsSlider = document.getElementById('mccBbcsSlider');
    const revenueSlider = document.getElementById('mccRevenueSlider');

    const bbcsVal = document.getElementById('mccBbcsVal');
    const revenueVal = document.getElementById('mccRevenueVal');

    const outOnboarding = document.getElementById('mccOutOnboarding');
    const outMonthlyRev = document.getElementById('mccOutMonthlyRev');
    const outFourYears = document.getElementById('mccOutFourYears');

    const presets = document.querySelectorAll('.mcc-calc-preset-btn');

    const fmtMoney = (val) => M(val);

    function recalculate() {
      if (!bbcsSlider || !revenueSlider) return;

      const bbcs = parseInt(bbcsSlider.value, 10) || 1;
      const revPerBbc = parseInt(revenueSlider.value, 10) || 20000;

      // Update text displays of slider values
      if (bbcsVal) bbcsVal.textContent = bbcs + (bbcs === 1 ? ' B2B Client' : ' B2B Clients');
      if (revenueVal) revenueVal.textContent = fmtMoney(revPerBbc) + '/mo';

      // 1. B2B Client Onboarding Incentive: ₹2,500 per B2B Client (payable on completion of ₹25,000 realized revenue)
      const onboardingBonus = bbcs * 2500;

      // 2. Monthly Revenue Incentive: 10% of B2B Client revenue, capped at max ₹6,000 per B2B Client/month
      const monthlyPerBbc = Math.min(revPerBbc * 0.10, 6000);
      const monthlyRevTotal = bbcs * monthlyPerBbc;

      // Annual Total Potential (12 months of monthly recurring + milestone onboarding bonuses)
      const annualTotal = (monthlyRevTotal * 12) + onboardingBonus;

      if (outOnboarding) outOnboarding.textContent = fmtMoney(onboardingBonus);
      if (outMonthlyRev) outMonthlyRev.textContent = fmtMoney(monthlyRevTotal) + '/mo';
      if (outFourYears) outFourYears.textContent = fmtMoney(annualTotal);
    }

    [bbcsSlider, revenueSlider].filter(Boolean).forEach(slider => {
      slider.addEventListener('input', () => {
        presets.forEach(btn => btn.classList.remove('is-active'));
        recalculate();
      });
    });

    presets.forEach(btn => {
      btn.addEventListener('click', () => {
        presets.forEach(b => b.classList.remove('is-active'));
        btn.classList.add('is-active');

        const presetBbcs = parseInt(btn.dataset.bbcs, 10);
        const presetRev = parseInt(btn.dataset.rev, 10);

        if (bbcsSlider && presetBbcs) bbcsSlider.value = presetBbcs;
        if (revenueSlider && presetRev) revenueSlider.value = presetRev;

        recalculate();
      });
    });

    // Initial sync and calculation
    syncMccCurrency();
    recalculate();
  }

  AVM.modules.mccCalculator = {
    init: initMccCalculator,
    syncCurrency: (curr) => {
      syncMccCurrency(curr);
      const calc = document.querySelector('.mcc-calculator');
      if (calc) {
        const revSlider = document.getElementById('mccRevenueSlider');
        if (revSlider) {
          const evt = new Event('input', { bubbles: true });
          revSlider.dispatchEvent(evt);
        }
      }
    }
  };
  AVM.modules.mfcCalculator = AVM.modules.mccCalculator;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initMccCalculator);
  } else {
    initMccCalculator();
  }
})();
