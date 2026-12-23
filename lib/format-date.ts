/**
 * Formats a post, episode or media date. Dates are calendar days, so they are read
 * in UTC: a reader in the Americas sees the same day the server rendered.
 */
export const formatDate = (dateString: string): string => {
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return dateString;

  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  });
};
