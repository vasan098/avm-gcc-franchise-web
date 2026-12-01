function roundAmt(n) {
  return Math.round((Number(n) || 0) * 1000) / 1000;
}

export function calculateCartSummary(selectedTests, selectedPackages, manualDiscountPrice = null) {
  const testsTotal = selectedTests.reduce((sum, t) => sum + (Number(t.b2c) || 0), 0);
  const pkgsTotal = selectedPackages.reduce((sum, p) => sum + (Number(p.b2c) || 0), 0);
  const original = roundAmt(testsTotal + pkgsTotal);
  const b2bTotal = roundAmt(
    selectedTests.reduce((sum, t) => sum + (Number(t.b2b) || 0), 0) +
      selectedPackages.reduce((sum, p) => sum + (Number(p.b2b) || 0), 0)
  );
  const hasManual =
    typeof manualDiscountPrice === 'number' &&
    manualDiscountPrice > 0 &&
    manualDiscountPrice < original - 1e-6;
  const finalPrice = hasManual ? roundAmt(manualDiscountPrice) : original;
  const pcclm = roundAmt(finalPrice - b2bTotal);
  const totalParams =
    selectedTests.reduce((sum, t) => sum + (Number(t.paramCount) || 1), 0) +
    selectedPackages.reduce((sum, p) => sum + (Number(p.testCount) || Number(p.paramCount) || 1), 0);
  const hasFasting = selectedTests.some((t) => t.isFasting) || selectedPackages.some((p) => p.isFasting);

  return {
    original,
    b2bTotal,
    finalPrice,
    pcclm,
    hasManual,
    isDiscounted: hasManual,
    savings: Math.max(0, original - finalPrice),
    itemCount: selectedTests.length + selectedPackages.length,
    totalParams,
    hasFasting,
  };
}
