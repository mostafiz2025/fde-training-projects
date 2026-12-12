import { LEAVE_TYPES } from '../../prisma/seed-data';

describe('initial leave allowances', () => {
  it('BR-02 gives Casual 10, Sick 14 and Annual 15 days a year', () => {
    const allowances = LEAVE_TYPES.map(({ name, yearlyAllowance }) => [name, yearlyAllowance]);
    expect(allowances).toEqual([
      ['Casual', 10],
      ['Sick', 14],
      ['Annual', 15],
    ]);
  });
});
