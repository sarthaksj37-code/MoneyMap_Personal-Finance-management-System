/**
 * Currency Formatting Utility
 * 
 * Provides consistent formatting for Indian Rupee (INR) currency amounts across the application.
 */

/**
 * Formats a numeric value into INR currency representation.
 * Example: 42500 -> "₹42,500"
 * 
 * @param {number} amount - Numeric amount to format
 * @param {object} options - Formatting options
 * @param {boolean} options.includeSymbol - Whether to prefix with ₹ (default: true)
 * @param {number} options.decimals - Number of decimal places (default: 0)
 * @returns {string} Formatted currency string
 */
export const formatCurrency = (amount, { includeSymbol = true, decimals = 0 } = {}) => {
  if (amount === undefined || amount === null || isNaN(amount)) {
    return includeSymbol ? '₹0' : '0';
  }

  const formatted = Math.abs(Number(amount)).toLocaleString('en-IN', {
    maximumFractionDigits: decimals,
    minimumFractionDigits: decimals,
  });

  return includeSymbol ? `₹${formatted}` : formatted;
};

/**
 * Formats a currency amount with a positive (+) or negative (−) sign.
 * Example: -640 -> "−₹640", 68000 -> "+₹68,000"
 * 
 * @param {number} amount - Numeric amount
 * @param {string} [type] - Optional explicit type ('expense' | 'income')
 * @returns {string} Formatted signed currency string
 */
export const formatSignedCurrency = (amount, type = null) => {
  const numeric = Number(amount) || 0;
  const isIncome = type ? type === 'income' : numeric >= 0;
  const sign = isIncome ? '+' : '−';
  return `${sign}${formatCurrency(Math.abs(numeric))}`;
};

export default formatCurrency;
