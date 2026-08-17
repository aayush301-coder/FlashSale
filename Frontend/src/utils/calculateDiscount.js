export function calculateDiscount(original, current) {
  return Math.round(((original - current) / original) * 100);
}