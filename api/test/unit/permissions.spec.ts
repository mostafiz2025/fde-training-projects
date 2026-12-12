import { canCancel, canDecide, canDownloadLetter, canView, isPending, Person, roleMayCancel, roleMayDecide } from '../../src/domain/permissions';

const manager: Person = { id: 'm1', role: 'LINE_MANAGER', managerId: null };
const otherManager: Person = { id: 'm2', role: 'LINE_MANAGER', managerId: null };
const employee: Person = { id: 'e1', role: 'EMPLOYEE', managerId: 'm1' };
const hr: Person = { id: 'h1', role: 'HR_OFFICER', managerId: 'm1' };

describe('who may see and do what', () => {
  it('shows records to their owner, the owner’s manager and the HR officer only', () => {
    expect(canView(employee, employee)).toBe(true);
    expect(canView(manager, employee)).toBe(true);
    expect(canView(hr, employee)).toBe(true);
    expect(canView(otherManager, employee)).toBe(false);
    expect(canView(employee, manager)).toBe(false);
  });

  it('QA-26 forbids deciding your own request', () => {
    expect(canDecide(manager, manager)).toBe(false);
    expect(canDecide(hr, hr)).toBe(false);
  });

  it('QA-30 forbids the HR officer from deciding an employee’s request', () => {
    expect(canDecide(hr, employee)).toBe(false);
  });

  it('gives each request its one decision maker (BR-10)', () => {
    expect(canDecide(manager, employee)).toBe(true);
    expect(canDecide(hr, manager)).toBe(true);
    expect(canDecide(manager, hr)).toBe(true);
    expect(canDecide(otherManager, employee)).toBe(false);
    expect(canDecide(employee, employee)).toBe(false);
    expect(roleMayDecide('EMPLOYEE')).toBe(false);
  });

  it('lets only an employee cancel their own request (BR-12)', () => {
    expect(canCancel(employee, { requesterId: 'e1' })).toBe(true);
    expect(canCancel(employee, { requesterId: 'e2' })).toBe(false);
    expect(canCancel(manager, { requesterId: 'm1' })).toBe(false);
    expect(roleMayCancel('HR_OFFICER')).toBe(false);
  });

  it('gives the letter to the requester only', () => {
    expect(canDownloadLetter(employee, { requesterId: 'e1' })).toBe(true);
    expect(canDownloadLetter(manager, { requesterId: 'e1' })).toBe(false);
  });

  it.each(['APPROVED', 'REJECTED', 'CANCELLED'] as const)('QA-22 refuses to cancel a decided request (%s)', (status) => {
    expect(isPending(status)).toBe(false);
  });

  it('QA-27 refuses to decide a request that is no longer pending', () => {
    expect(isPending('APPROVED')).toBe(false);
    expect(isPending('PENDING')).toBe(true);
  });
});
