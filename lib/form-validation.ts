export interface FieldValidityFlags {
  valueMissing: boolean;
  typeMismatch: boolean;
  tooShort: boolean;
}

/**
 * Add or remove an error element ID from an input's `aria-describedby` token list
 * while preserving any existing hint IDs.
 */
export const mergeDescribedBy = (
  current: string | null | undefined,
  errorId: string,
  include: boolean,
): string | undefined => {
  const tokens = (current ?? '')
    .split(/\s+/)
    .filter((token) => token.length > 0 && token !== errorId);

  if (include && !tokens.includes(errorId)) {
    tokens.push(errorId);
  }

  return tokens.length > 0 ? tokens.join(' ') : undefined;
};

/**
 * Produce an actionable validation message for a Contact form field.
 */
export const getFieldValidationMessage = (
  fieldName: string,
  validity: FieldValidityFlags,
): string => {
  if (fieldName === 'email') {
    if (validity.typeMismatch) {
      return 'Enter an email address in the format you@example.com.';
    }
    if (validity.valueMissing) {
      return 'Enter your email address in the format you@example.com.';
    }
  }

  if (fieldName === 'name') {
    return 'Enter your name.';
  }

  if (fieldName === 'subject') {
    return 'Enter a subject for your message.';
  }

  if (fieldName === 'message') {
    if (validity.tooShort) {
      return 'Enter a slightly longer message.';
    }
    return 'Enter your message.';
  }

  return 'Please check this field.';
};
