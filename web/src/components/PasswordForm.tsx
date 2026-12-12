'use client';

import type { FormEvent } from 'react';
import { useState } from 'react';
import { api, ApiError, toApiError } from '@/lib/api';
import { Field } from './Field';

const EMPTY = { current_password: '', new_password: '', repeat: '' };
const LABELS = { current_password: 'Current password', new_password: 'New password', repeat: 'New password again' };

export function PasswordForm() {
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState<ApiError>();
  const [changed, setChanged] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError(undefined);
    setChanged(false);
    const { repeat, ...body } = form;
    if (repeat !== body.new_password) {
      const message = 'The two new passwords do not match.';
      setError(new ApiError(422, message, [{ field: 'repeat', message }]));
      return;
    }
    try {
      await api('/auth/password', body);
      setForm(EMPTY);
      setChanged(true);
    } catch (failure) {
      setError(toApiError(failure));
    }
  }

  return (
    <form onSubmit={submit} noValidate>
      <h2>Change password</h2>
      {(Object.keys(LABELS) as (keyof typeof LABELS)[]).map((name) => (
        <Field key={name} label={LABELS[name]} id={name} error={error?.field(name)}>
          <input
            type="password"
            autoComplete={name === 'current_password' ? 'current-password' : 'new-password'}
            value={form[name]}
            onChange={(event) => setForm({ ...form, [name]: event.target.value })}
          />
        </Field>
      ))}
      {error && error.errors.length === 0 && <p className="error" role="alert">{error.message}</p>}
      {changed && <p className="notice" role="status">Your password was changed.</p>}
      <button type="submit">Change password</button>
    </form>
  );
}
