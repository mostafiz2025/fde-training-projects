import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ApplyForm } from '@/components/ApplyForm';
import { fakeApi } from './fake-api';

const types = [{ id: 't1', name: 'Casual' }];

async function pickDates() {
  await userEvent.selectOptions(screen.getByLabelText('Leave type'), 't1');
  await userEvent.type(screen.getByLabelText('Start date'), '2026-07-05');
  await userEvent.type(screen.getByLabelText('End date'), '2026-07-07');
}

describe('apply form', () => {
  it('shows working days and balance left as soon as both dates are picked', async () => {
    fakeApi({ 'POST /leave-requests/preview': [200, { working_days: 3, balance_left: 7 }] });
    render(<ApplyForm types={types} onSent={jest.fn()} />);
    await pickDates();
    expect(await screen.findByText('3 working days · 7 days left after this')).toBeInTheDocument();
  });

  it('warns when the balance is not enough', async () => {
    fakeApi({ 'POST /leave-requests/preview': [200, { working_days: 3, balance_left: -1 }] });
    render(<ApplyForm types={types} onSent={jest.fn()} />);
    await pickDates();
    expect(await screen.findByText(/needs more days than you have left/)).toBeInTheDocument();
  });

  it('shows each error beside its field and keeps what was typed', async () => {
    const message = 'The end date must be on or after the start date.';
    fakeApi({ 'POST /leave-requests': [422, { message: 'Check', errors: [{ field: 'end_date', message }] }] });
    const onSent = jest.fn();
    render(<ApplyForm types={types} onSent={onSent} />);
    await userEvent.type(screen.getByLabelText('Reason'), 'Family visit');
    await userEvent.click(screen.getByRole('button', { name: 'Send request' }));
    expect(await screen.findByText(message)).toBeInTheDocument();
    expect(screen.getByLabelText('End date')).toHaveAccessibleDescription(message);
    expect(screen.getByLabelText('Reason')).toHaveValue('Family visit');
    expect(onSent).not.toHaveBeenCalled();
  });

  it('reports a sent request', async () => {
    const calls = fakeApi({ 'POST /leave-requests': [201, {}] });
    const onSent = jest.fn();
    render(<ApplyForm types={types} onSent={onSent} />);
    await userEvent.click(screen.getByRole('button', { name: 'Send request' }));
    expect(onSent).toHaveBeenCalled();
    expect(calls[0]).toMatchObject({ method: 'POST', path: '/leave-requests' });
  });
});
