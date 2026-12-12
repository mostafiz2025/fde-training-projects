import { render, screen } from '@testing-library/react';
import { Records } from '@/components/Records';
import { fakeApi, page, REQUEST } from './fake-api';

describe('records', () => {
  it('shows records with balances and requests, to look at only', async () => {
    fakeApi({ 'GET /balances': [200, page([])], 'GET /leave-requests': [200, page([{ ...REQUEST, can_decide: true }])] });
    render(<Records title="All records" scope="all" empty="No requests yet." />);
    expect(await screen.findByText('Reason: Family visit')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Approve' })).not.toBeInTheDocument();
  });
});
