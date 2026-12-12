import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Notifications } from '@/components/Notifications';
import { PasswordForm } from '@/components/PasswordForm';
import { Profile } from '@/components/Profile';
import { fakeApi, page, REQUEST } from './fake-api';

const person = (role: string) => ({ id: 'u1', name: 'Karim Uddin', email: 'karim@test.local', role });
const profile = {
  name: 'Karim Uddin',
  email: 'karim@test.local',
  role: 'LINE_MANAGER',
  manager: null,
  department: 'Sewing',
  joining_date: '2019-02-03',
  phone: null,
  has_photo: false,
};
const profileRoutes = {
  'GET /profile': [200, profile] as [number, unknown],
  'GET /balances': [200, page([])] as [number, unknown],
  'GET /leave-requests': [200, page([])] as [number, unknown],
};
const approved = {
  ...REQUEST,
  status: 'APPROVED',
  decision: { comment: 'ঠিক আছে', decided_by: 'Karim Uddin', decided_at: '2026-06-14T05:00:00.000Z' },
};

async function typePasswords(current: string, next: string, again: string) {
  await userEvent.type(screen.getByLabelText('Current password'), current);
  await userEvent.type(screen.getByLabelText('New password'), next);
  await userEvent.type(screen.getByLabelText('New password again'), again);
  await userEvent.click(screen.getByRole('button', { name: 'Change password' }));
}

describe('account pages', () => {
  it('shows the profile', async () => {
    fakeApi(profileRoutes);
    render(<Profile />);
    expect(await screen.findByText('karim@test.local')).toBeInTheDocument();
    for (const text of ['Line manager', 'Sewing', '3 Feb 2019']) expect(screen.getAllByText(text).length).toBeGreaterThan(0);
  });

  it('saves the phone number', async () => {
    const calls = fakeApi({ ...profileRoutes, 'POST /profile': [200, profile] });
    render(<Profile />);
    await userEvent.type(await screen.findByLabelText('Phone number'), '01712345678');
    await userEvent.click(screen.getByRole('button', { name: 'Save phone number' }));
    expect(await screen.findByText('Your phone number was saved.')).toBeInTheDocument();
    expect(calls.find((call) => call.method === 'POST')?.body).toEqual({ phone: '01712345678' });
  });

  it('does not send a photo over 1 MB', async () => {
    const calls = fakeApi(profileRoutes);
    render(<Profile />);
    const large = new File([new Uint8Array(1024 * 1024 + 1)], 'me.png', { type: 'image/png' });
    await userEvent.upload(await screen.findByLabelText(/^Photo/), large);
    expect(screen.getByText('Choose a picture of at most 1 MB.')).toBeInTheDocument();
    expect(calls.some((call) => call.method === 'POST')).toBe(false);
  });

  it('shows a manager what waits and what was decided', async () => {
    fakeApi({ 'GET /auth/me': [200, person('LINE_MANAGER')], 'GET /leave-requests': [200, page([approved])] });
    render(<Notifications />);
    expect(await screen.findByText(/1 request waits for your decision/)).toBeInTheDocument();
    expect(screen.getByText(/Your Casual leave/)).toBeInTheDocument();
  });

  it('tells an employee when there is nothing yet', async () => {
    fakeApi({ 'GET /auth/me': [200, person('EMPLOYEE')], 'GET /leave-requests': [200, page([REQUEST])] });
    render(<Notifications />);
    expect(await screen.findByText(/No notifications yet/)).toBeInTheDocument();
  });

  it('does not send two different new passwords', async () => {
    const calls = fakeApi({});
    render(<PasswordForm />);
    await typePasswords('old-password', 'new-password', 'other-password');
    expect(screen.getByText('The two new passwords do not match.')).toBeInTheDocument();
    expect(calls).toHaveLength(0);
  });

  it('changes the password', async () => {
    const calls = fakeApi({ 'POST /auth/password': [204, undefined] });
    render(<PasswordForm />);
    await typePasswords('old-password', 'new-password', 'new-password');
    expect(await screen.findByText('Your password was changed.')).toBeInTheDocument();
    expect(calls[0].body).toEqual({ current_password: 'old-password', new_password: 'new-password' });
  });
});
