'use client';

import Image from 'next/image';
import type { ChangeEvent } from 'react';
import { useState } from 'react';
import { toApiError, upload } from '@/lib/api';

const LIMIT = 1024 * 1024;

interface Props {
  name: string;
  hasPhoto: boolean;
  onSaved: () => void;
}

/** The photo, or the first letter of the name, with a way to choose another. */
export function PhotoForm({ name, hasPhoto, onSaved }: Props) {
  const [error, setError] = useState('');
  const [version, setVersion] = useState(0);

  async function choose(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    setError('');
    if (file.size > LIMIT) {
      setError('Choose a picture of at most 1 MB.');
      return;
    }
    try {
      await upload('/profile/photo', file);
      setVersion(version + 1);
      onSaved();
    } catch (failure) {
      const problem = toApiError(failure);
      setError(problem.field('photo') ?? problem.message);
    }
  }

  return (
    <div className="photo">
      {hasPhoto ? (
        <Image className="avatar" src={`/api/profile/photo?v=${version}`} alt="Your photo" width={96} height={96} unoptimized />
      ) : (
        <span className="avatar" aria-hidden="true">
          {[...name][0]}
        </span>
      )}
      <div>
        <label className="control">
          Photo (PNG or JPEG, up to 1 MB)
          <input type="file" accept="image/png,image/jpeg" onChange={choose} />
        </label>
        {error && <p className="error" role="alert">{error}</p>}
      </div>
    </div>
  );
}
