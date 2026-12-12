import { render, screen } from '@testing-library/react';
import { BalanceList } from '@/components/BalanceList';
import { showDate, showTime } from '@/lib/format';
import { fakeApi, page } from './fake-api';

describe('balances and times', () => {
  it('shows each person’s days left', async () => {
    const balances = [{ leave_type: { id: 't1', name: 'Casual' }, days_left: 1 }];
    fakeApi({ 'GET /balances': [200, page([{ user: { id: 'u1', name: 'Rahima Begum' }, year: 2026, balances }])] });
    render(<BalanceList scope="team" />);
    expect(await screen.findByText('Rahima Begum, days left in 2026')).toBeInTheDocument();
    expect(screen.getByText('1 day')).toBeInTheDocument();
  });

  it('shows the server’s refusal', async () => {
    fakeApi({ 'GET /balances': [403, { message: 'You may not do this.' }] });
    render(<BalanceList scope="all" />);
    expect(await screen.findByRole('alert')).toHaveTextContent('You may not do this.');
  });

  it('shows moments in Dhaka time and keeps calendar dates', () => {
    expect(showTime('2026-06-14T18:30:00.000Z')).toContain('15 Jun 2026');
    expect(showDate('2026-07-05')).toBe('5 Jul 2026');
  });
});
