/**
 * Consistent Indian Rupee (INR) currency formatting helper.
 * Always keep prices stored as plain numbers in data/state; format only on render.
 */
const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
})

export function formatINR(amount) {
  const value = Number(amount)
  if (!Number.isFinite(value)) return '₹0'
  return inrFormatter.format(Math.round(value))
}
