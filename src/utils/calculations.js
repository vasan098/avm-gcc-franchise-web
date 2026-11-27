export function calculateCartSummary(selectedTests, selectedPackages, manualDiscountPrice = null) {
  const testsTotal = selectedTests.reduce((sum, t) => sum + (Number(t.b2c) || 0), 0);
  const pkgsTotal = selectedPackages.reduce((sum, p) => sum + (Number(p.b2c) || 0), 0);
  const original = testsTotal + pkgsTotal;
  const hasManual = typeof manualDiscountPrice === 'number' && manualDiscountPrice > 0 && manualDiscountPrice < original;
  const finalPrice = hasManual ? manualDiscountPrice : original;
  const totalParams =
    selectedTests.reduce((sum, t) => sum + (Number(t.paramCount) || 1), 0) +
    selectedPackages.reduce((sum, p) => sum + (Number(p.testCount) || Number(p.paramCount) || 1), 0);
  const hasFasting = selectedTests.some((t) => t.isFasting) || selectedPackages.some((p) => p.isFasting);

  return {
    original,
    finalPrice,
    hasManual,
    isDiscounted: hasManual,
    savings: Math.max(0, original - finalPrice),
    itemCount: selectedTests.length + selectedPackages.length,
    totalParams,
    hasFasting,
  };
}
