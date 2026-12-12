import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { LoginForm } from '@/components/LoginForm';
import { fakeApi } from './fake-api';

describe('sign-in form', () => {
  it('says that the details are wrong', async () => {
    fakeApi({ 'POST /auth/login': [401, { message: 'The email or password is wrong.' }] });
    render(<LoginForm onSignedIn={jest.fn()} />);
    await userEvent.type(screen.getByLabelText('Email'), 'a@b.test');
    await userEvent.click(screen.getByRole('button', { name: 'Sign in' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('The email or password is wrong.');
  });

  it('continues after signing in', async () => {
    fakeApi({ 'POST /auth/login': [200, {}] });
    const onSignedIn = jest.fn();
    render(<LoginForm onSignedIn={onSignedIn} />);
    await userEvent.click(screen.getByRole('button', { name: 'Sign in' }));
    expect(onSignedIn).toHaveBeenCalled();
  });

  it('explains when the server cannot be reached', async () => {
    globalThis.fetch = jest.fn().mockRejectedValue(new Error('offline'));
    render(<LoginForm onSignedIn={jest.fn()} />);
    await userEvent.click(screen.getByRole('button', { name: 'Sign in' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('The server cannot be reached.');
  });
});
