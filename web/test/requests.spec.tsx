import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { RequestList } from '@/components/RequestList';
import { fakeApi, page, REQUEST } from './fake-api';

describe('request list', () => {
  it('tells the user what to do when there is nothing', async () => {
    fakeApi({ 'GET /leave-requests': [200, page([])] });
    render(<RequestList scope="mine" empty="No requests yet. Apply for leave." />);
    expect(await screen.findByText('No requests yet. Apply for leave.')).toBeInTheDocument();
    await userEvent.selectOptions(screen.getByLabelText('Status'), 'APPROVED');
    expect(await screen.findByText(/Nothing matches/)).toBeInTheDocument();
  });

  it('asks for a comment beside the request and keeps the list', async () => {
    const message = 'Enter a comment.';
    const calls = fakeApi({
      'GET /leave-requests': [200, page([{ ...REQUEST, can_decide: true }])],
      'POST /leave-requests/r1/approve': [422, { message: 'Check', errors: [{ field: 'comment', message }] }],
      'POST /leave-requests/r1/reject': [409, { message: 'This request is no longer pending.' }],
    });
    render(<RequestList scope="to-decide" empty="" />);
    await userEvent.click(await screen.findByRole('button', { name: 'Approve' }));
    expect(await screen.findByText(message)).toBeInTheDocument();
    await userEvent.type(screen.getByLabelText('Comment'), 'ঠিক আছে');
    await userEvent.click(screen.getByRole('button', { name: 'Reject' }));
    expect(await screen.findByText('This request is no longer pending.')).toBeInTheDocument();
    expect(calls.at(-1)?.body).toEqual({ comment: 'ঠিক আছে' });
    await userEvent.type(screen.getByLabelText('Search by name'), 'ক');
    expect(calls.at(-1)?.path).toContain(`search=${encodeURIComponent('ক')}`);
  });

  it('offers cancel and the letter only where the server allows them', async () => {
    const approved = { ...REQUEST, id: 'r2', status: 'APPROVED', can_download_letter: true };
    const decision = { comment: 'Fine', decided_by: 'Karim Uddin', decided_at: '2026-06-15T02:00:00.000Z' };
    const calls = fakeApi({
      'GET /leave-requests': [200, page([{ ...REQUEST, can_cancel: true }, { ...approved, decision }])],
      'POST /leave-requests/r1/cancel': [200, {}],
    });
    render(<RequestList scope="mine" empty="" />);
    expect(await screen.findByRole('link', { name: 'Download letter' })).toHaveAttribute('href', '/api/leave-requests/r2/letter');
    expect(screen.getByText(/Karim Uddin on/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Cancel request' }));
    expect(calls.map((call) => call.path)).toContain('/leave-requests/r1/cancel');
  });

  it('pages a long list', async () => {
    const calls = fakeApi({ 'GET /leave-requests': [200, { ...page([REQUEST]), total: 41 }] });
    render(<RequestList scope="all" empty="" />);
    await userEvent.click(await screen.findByRole('button', { name: 'Next' }));
    expect(calls.at(-1)?.path).toContain('page=2');
  });
});
