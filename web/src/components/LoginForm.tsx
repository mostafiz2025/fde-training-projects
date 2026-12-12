'use client';

import type { FormEvent } from 'react';
import { useState } from 'react';
import { api, ApiError, toApiError } from '@/lib/api';
import { Field } from './Field';

export function LoginForm({ onSignedIn }: { onSignedIn: () => void }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<ApiError>();

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError(undefined);
    try {
      await api('/auth/login', { email, password });
      onSignedIn();
    } catch (failure) {
      setError(toApiError(failure));
    }
  }

  return (
    <form onSubmit={submit} noValidate>
      <Field label="Email" id="email" error={error?.field('email')}>
        <input type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} />
      </Field>
      <Field label="Password" id="password" error={error?.field('password')}>
        <input type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
      </Field>
      {error && error.errors.length === 0 && <p className="error" role="alert">{error.message}</p>}
      <button type="submit">Sign in</button>
    </form>
  );
}
