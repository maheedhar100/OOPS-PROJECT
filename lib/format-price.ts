// Utility function to format prices in Indian Rupees (₹)
// Uses Indian number system with commas (lakhs, crores)

export function formatPrice(price: number | string | null | undefined): string {
  if (price === null || price === undefined || price === '') {
    return '₹0'
  }

  const numPrice = typeof price === 'string' ? parseFloat(price) : price

  if (isNaN(numPrice)) {
    return '₹0'
  }

  // Format with Indian number system (lakhs, crores)
  // 1,00,000 = 1 lakh
  // 1,00,00,000 = 1 crore
  const formatted = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(numPrice)

  return formatted
}

export function formatPriceWithDecimals(price: number | string | null | undefined): string {
  if (price === null || price === undefined || price === '') {
    return '₹0.00'
  }

  const numPrice = typeof price === 'string' ? parseFloat(price) : price

  if (isNaN(numPrice)) {
    return '₹0.00'
  }

  // Format with 2 decimal places
  const formatted = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(numPrice)

  return formatted
}

