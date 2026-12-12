'use client';

import type { FormEvent } from 'react';
import { useState } from 'react';
import { api, ApiError, toApiError } from '@/lib/api';
import { Field } from './Field';

export function PhoneForm({ saved }: { saved: string }) {
  const [phone, setPhone] = useState(saved);
  const [error, setError] = useState<ApiError>();
  const [done, setDone] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError(undefined);
    setDone(false);
    try {
      await api('/profile', { phone });
      setDone(true);
    } catch (failure) {
      setError(toApiError(failure));
    }
  }

  return (
    <form onSubmit={submit} noValidate>
      <Field label="Phone number" id="phone" error={error?.field('phone')}>
        <input type="tel" autoComplete="tel" value={phone} onChange={(event) => setPhone(event.target.value)} />
      </Field>
      {error && error.errors.length === 0 && <p className="error" role="alert">{error.message}</p>}
      {done && <p className="notice" role="status">Your phone number was saved.</p>}
      <button type="submit">Save phone number</button>
    </form>
  );
}
