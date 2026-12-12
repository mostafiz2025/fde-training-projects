'use client';

import { useRouter } from 'next/navigation';
import { ApplyForm } from '@/components/ApplyForm';
import { MyBalances } from '@/components/MyBalances';
import type { LeaveType } from '@/lib/types';
import { useLoad } from '@/lib/use-load';

export default function Apply() {
  const router = useRouter();
  const { data, error } = useLoad<LeaveType[]>('/leave-types');
  return (
    <>
      <h1>Apply for leave</h1>
      {error && <p className="error" role="alert">{error.message}</p>}
      <div className="split">
        <ApplyForm types={data ?? []} onSent={() => router.push('/requests?sent=1')} />
        <MyBalances />
      </div>
    </>
  );
}
