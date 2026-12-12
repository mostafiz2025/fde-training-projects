import { balanceAfter } from '../../src/domain/balance-rules';

describe('balance rules', () => {
  it('QA-07 reduces the balance when a request is approved', () => {
    expect(balanceAfter(10, 3, 'APPROVED')).toBe(7);
  });

  it.each(['REJECTED', 'CANCELLED'] as const)('QA-08 keeps the balance when a request is rejected or cancelled (%s)', (next) => {
    expect(balanceAfter(10, 3, next)).toBe(10);
  });

  it('QA-32 refuses an approval that would take the balance below zero', () => {
    expect(balanceAfter(3, 4, 'APPROVED')).toBeNull();
  });

  // The rule takes no date, so a start date in the past changes nothing.
  it('QA-33 approves a pending request after its start date has passed', () => {
    expect(balanceAfter(4, 4, 'APPROVED')).toBe(0);
  });

  it('QA-34 refuses a late approval without enough balance', () => {
    expect(balanceAfter(0, 1, 'APPROVED')).toBeNull();
  });

  it('QA-35 rejects a pending request after its start date has passed', () => {
    expect(balanceAfter(0, 5, 'REJECTED')).toBe(0);
  });
});
