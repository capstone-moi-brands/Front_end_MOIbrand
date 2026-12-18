const idrFormatter = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  maximumFractionDigits: 0,
});

/**
 * Format a numeric amount in Indonesian Rupiah without decimals.
 */
export function formatIDR(value) {
  return idrFormatter.format(value);
}

