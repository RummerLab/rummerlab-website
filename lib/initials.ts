import { cleanName } from '@/lib/avatar-utils';

/** First and last initials for a person without a photo, ignoring titles like "Dr.". */
export const getInitials = (name: string): string => {
  const words = cleanName(name)
    .split(/\s+/)
    .filter((word) => /^\p{L}/u.test(word));

  if (words.length === 0) return '?';
  const first = [...words[0]][0];
  const last = words.length > 1 ? [...words[words.length - 1]][0] : '';
  return `${first}${last}`.toLocaleUpperCase('en');
};
