import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Shell } from '@/components/Shell';
import { fakeApi } from './fake-api';

const router = { replace: jest.fn(), push: jest.fn() };
let path = '/';
jest.mock('next/navigation', () => ({ useRouter: () => router, usePathname: () => path }));

const user = (role: string) => ({ id: 'u1', name: 'Nasrin Akter', role });

describe('shell', () => {
  beforeEach(() => router.replace.mockClear());

  it('shows the pages of the role and signs out', async () => {
    path = '/';
    const calls = fakeApi({ 'GET /auth/me': [200, user('HR_OFFICER')], 'POST /auth/logout': [204, undefined] });
    render(<Shell>content</Shell>);
    expect(await screen.findByRole('link', { name: 'All records' })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Team records' })).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Sign out' }));
    expect(calls.at(-1)).toMatchObject({ method: 'POST', path: '/auth/logout' });
    expect(router.replace).toHaveBeenCalledWith('/login');
  });

  it('does not show a page the role may not use', async () => {
    path = '/all';
    fakeApi({ 'GET /auth/me': [200, user('EMPLOYEE')] });
    render(<Shell>secret</Shell>);
    expect(await screen.findByText('You may not see this page.')).toBeInTheDocument();
    expect(screen.queryByText('secret')).not.toBeInTheDocument();
  });

  it('sends a signed-out visitor to sign in', async () => {
    path = '/';
    fakeApi({ 'GET /auth/me': [401, { message: 'Sign in to continue.' }] });
    render(<Shell>content</Shell>);
    await waitFor(() => expect(router.replace).toHaveBeenCalledWith('/login'));
  });
});
