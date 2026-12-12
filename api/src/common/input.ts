/** Reading untrusted bodies and query strings. */
import { isRealDate } from '../domain/dates';
import { FieldError } from '../domain/messages';

export type Fields = Record<string, unknown>;

export function asFields(value: unknown): Fields {
  return typeof value === 'object' && value !== null && !Array.isArray(value) ? (value as Fields) : {};
}

export function isUuid(value: unknown): value is string {
  return typeof value === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
}

/** The database cannot store a NUL character or half of a surrogate pair. */
function isStorable(value: string): boolean {
  return !value.includes('\u0000') && !/\p{Surrogate}/u.test(value);
}

/** A non-blank string, or an error against the field. */
export function requireText(fields: Fields, field: string, message: string, errors: FieldError[]): string {
  const value = fields[field];
  if (typeof value === 'string' && value.trim() !== '' && isStorable(value)) return value.trim();
  errors.push({ field, message });
  return '';
}

export function requireDate(fields: Fields, field: string, message: string, errors: FieldError[]): string {
  const value = fields[field];
  if (isRealDate(value)) return value;
  errors.push({ field, message });
  return '';
}

export function oneOf<T extends string>(
  query: Fields,
  field: string,
  allowed: readonly T[],
  fallback: T,
  errors: FieldError[],
): T {
  const value = query[field];
  if (value === undefined || value === '') return fallback;
  if (allowed.includes(value as T)) return value as T;
  errors.push({ field, message: `Use one of: ${allowed.join(', ')}.` });
  return fallback;
}

export function wholeNumber(
  query: Fields,
  field: string,
  range: { min: number; max: number; fallback: number },
  errors: FieldError[],
): number {
  const value = query[field];
  if (value === undefined || value === '') return range.fallback;
  const parsed = typeof value === 'string' && /^\d+$/.test(value) ? Number(value) : Number.NaN;
  if (parsed >= range.min && parsed <= range.max) return parsed;
  errors.push({ field, message: `Use a whole number from ${range.min} to ${range.max}.` });
  return range.fallback;
}

export interface Page {
  page: number;
  pageSize: number;
}

export function readPage(query: Fields, errors: FieldError[]): Page {
  return {
    page: wholeNumber(query, 'page', { min: 1, max: 100000, fallback: 1 }, errors),
    pageSize: wholeNumber(query, 'page_size', { min: 1, max: 100, fallback: 20 }, errors),
  };
}

/** The name search text, normalised the same way as stored names. */
export function readSearch(query: Fields, errors: FieldError[]): string {
  const value = query.search ?? '';
  if (typeof value === 'string' && isStorable(value)) return value.trim().normalize('NFC');
  errors.push({ field: 'search', message: 'Enter one name to search for.' });
  return '';
}

export const skipTake = ({ page, pageSize }: Page) => ({ skip: (page - 1) * pageSize, take: pageSize });

export function pageOf<T>(items: T[], total: number, { page, pageSize }: Page) {
  return { items, page, page_size: pageSize, total };
}
