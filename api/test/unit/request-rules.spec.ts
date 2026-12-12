import { dhakaDate } from '../../src/domain/dates';
import { MESSAGES } from '../../src/domain/messages';
import { checkNewRequest, ExistingRequest, overlaps, Status } from '../../src/domain/request-rules';

const TODAY = '2026-12-13'; // Sunday
const period = (startDate: string, endDate: string) => ({ startDate, endDate });
const existing = (status: Status): ExistingRequest[] => [{ ...period('2026-12-20', '2026-12-22'), status }];

describe('rules for a new request', () => {
  it('QA-11 rejects leave longer than the balance', () => {
    expect(checkNewRequest(period('2026-12-20', '2026-12-23'), TODAY, 3)).toEqual([
      { field: 'end_date', message: MESSAGES.notEnoughDays },
    ]);
  });

  it('QA-12 accepts leave equal to the balance', () => {
    expect(checkNewRequest(period('2026-12-20', '2026-12-22'), TODAY, 3)).toEqual([]);
  });

  it('QA-14 rejects a request starting on the last day of an approved one', () => {
    expect(overlaps(period('2026-12-22', '2026-12-23'), existing('APPROVED'))).toBe(true);
  });

  it('QA-15 rejects a request overlapping a pending one', () => {
    expect(overlaps(period('2026-12-19', '2026-12-20'), existing('PENDING'))).toBe(true);
  });

  it.each(['REJECTED', 'CANCELLED'] as const)('QA-16 allows the dates of a rejected or cancelled request (%s)', (status) => {
    expect(overlaps(period('2026-12-20', '2026-12-22'), existing(status))).toBe(false);
  });

  it('QA-17 rejects a start date before today in Dhaka', () => {
    const today = dhakaDate(new Date('2026-12-12T18:30:00Z'));
    expect(checkNewRequest(period('2026-12-12', '2026-12-14'), today, 10)).toEqual([
      { field: 'start_date', message: MESSAGES.startPast },
    ]);
  });

  it('QA-18 accepts a request starting today', () => {
    expect(checkNewRequest(period(TODAY, TODAY), TODAY, 10)).toEqual([]);
  });

  it('QA-19 rejects an end date before the start date', () => {
    expect(checkNewRequest(period('2026-12-22', '2026-12-20'), TODAY, 10)).toEqual([
      { field: 'end_date', message: MESSAGES.endBeforeStart },
    ]);
  });

  it('QA-20 rejects a request that crosses the year end', () => {
    expect(checkNewRequest(period('2026-12-28', '2027-01-03'), TODAY, 10)).toEqual([
      { field: 'end_date', message: MESSAGES.yearCrossing },
    ]);
  });
});
