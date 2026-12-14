/**
 * Exact INR formatting helper.
 * Preserves fractional paise (e.g. ₹1,106.25) when present, without rounding off or inventing prices.
 */
export function formatInr(amount: number, options?: { forceDecimals?: boolean }): string {
  const numeric = Number(amount);
  if (!Number.isFinite(numeric)) return '₹0';
  const roundedPaise = Math.round(numeric * 100) / 100;
  const hasFraction = Math.abs(roundedPaise - Math.round(roundedPaise)) > 0.001;
  const useDecimals = Boolean(options?.forceDecimals) || hasFraction;
  return `₹${roundedPaise.toLocaleString('en-IN', {
    minimumFractionDigits: useDecimals ? 2 : 0,
    maximumFractionDigits: useDecimals ? 2 : 0,
  })}`;
}

export function getProductKindLabel(itemKind?: 'package' | 'product', category?: string): 'Complete Package' | 'Individual Product' {
  if (itemKind === 'package' || category === 'atl-packages') {
    return 'Complete Package';
  }
  return 'Individual Product';
}
