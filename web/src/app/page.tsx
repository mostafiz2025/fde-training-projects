import Link from 'next/link';
import { Icon } from '@/components/Icon';
import { MyBalances } from '@/components/MyBalances';
import { RecentRequests } from '@/components/RecentRequests';

export default function Home() {
  return (
    <>
      <div className="page-head">
        <h1>My balances</h1>
        <Link className="button" href="/apply">
          <Icon name="apply" /> New request
        </Link>
      </div>
      <MyBalances />
      <h2>Latest requests</h2>
      <RecentRequests />
    </>
  );
}
