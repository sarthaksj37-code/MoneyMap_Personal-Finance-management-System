/**
 * Date Formatting Utility
 * 
 * Provides consistent date display formatting across the application.
 */

/**
 * Returns today's formatted date string in Indian locale.
 * Example: "Tuesday, 15 October, 2026"
 */
export const getFullFormattedDate = () => {
  return new Date().toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
};

/**
 * Returns a friendly greeting based on current local hour.
 * Example: "Good morning", "Good afternoon", "Good evening"
 */
export const getTimeGreeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
};

/**
 * Formats an ISO date string (YYYY-MM-DD) into display string ("27 Sep").
 * If the string is already a formatted display string (e.g. "Sep 27" or "27 Sept"), it is preserved.
 * 
 * @param {string} dateStr 
 * @returns {string} Formatted display date
 */
export const formatDisplayDate = (dateStr) => {
  if (!dateStr) return '';
  // If already in display format like 'Sep 27', '27 Sept', or 'Today'
  if (!dateStr.includes('-')) return dateStr;

  const date = new Date(dateStr);
  if (isNaN(date.getTime())) return dateStr;

  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
  });
};
