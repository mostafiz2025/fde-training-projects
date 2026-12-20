/**
 * Normalize a Bangladeshi mobile number to the stored form `+8801XXXXXXXXX`.
 * `01711-000000`, `01711000000` and `+8801711000000` all give `+8801711000000`.
 * Returns null when the input is not a valid number.
 */
export function normalizePhone(input: string): string | null {
  if (typeof input !== 'string') return null;
  const digits = input.replace(/\D/g, '');
  let national: string;
  if (digits.startsWith('880')) {
    national = digits.slice(3);
  } else if (digits.startsWith('0')) {
    national = digits.slice(1);
  } else {
    national = digits;
  }
  if (!/^1[3-9]\d{8}$/.test(national)) return null;
  return `+880${national}`;
}

/**
 * Turn a free search text into the part of a phone number to look for.
 * Returns an empty string when the text holds no digits (a name search).
 */
export function phoneSearchPart(text: string): string {
  const digits = text.replace(/\D/g, '');
  if (digits.startsWith('880')) return digits.slice(3);
  if (digits.startsWith('0')) return digits.slice(1);
  return digits;
}
