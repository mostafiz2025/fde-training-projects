import Link from 'next/link';
import { RequestList } from '@/components/RequestList';

export default async function MyRequests({ searchParams }: { searchParams: Promise<{ sent?: string }> }) {
  const { sent } = await searchParams;
  return (
    <>
      <h1>My requests</h1>
      {sent && <p className="notice" role="status">Your request was sent.</p>}
      <RequestList
        scope="mine"
        empty={
          <>
            No requests yet. <Link href="/apply">Apply for leave.</Link>
          </>
        }
      />
    </>
  );
}
