import { Lead, Prisma } from '@prisma/client';

export interface FieldChange {
  field: string;
  oldValue: string | null;
  newValue: string | null;
}

export interface LeadEdits {
  customerName?: string;
  phone?: string;
  source?: Lead['source'];
  note?: string | null;
  expectedAmount?: string;
  assignedToId?: string;
}

const FIELDS = [
  'customerName',
  'phone',
  'source',
  'note',
  'expectedAmount',
  'assignedToId',
] as const;

function asText(field: string, value: unknown): string | null {
  if (value === null || value === undefined) return null;
  // Money is compared as a number with two decimals, so 1200.5 equals 1200.50.
  if (field === 'expectedAmount') return new Prisma.Decimal(String(value)).toFixed(2);
  return String(value);
}

/** The fields whose new value really differs from what the lead holds now. */
export function diffLead(lead: Lead, edits: LeadEdits): FieldChange[] {
  const changes: FieldChange[] = [];
  for (const field of FIELDS) {
    if (edits[field] === undefined) continue;
    const oldValue = asText(field, lead[field]);
    const newValue = asText(field, edits[field]);
    if (oldValue !== newValue) changes.push({ field, oldValue, newValue });
  }
  return changes;
}
