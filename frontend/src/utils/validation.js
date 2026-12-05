export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isValidEmail(value) {
  return EMAIL_PATTERN.test(String(value).trim());
}

export function isWholeNumber(value, min, max) {
  const number = Number(value);
  return Number.isInteger(number) && number >= min && number <= max;
}
