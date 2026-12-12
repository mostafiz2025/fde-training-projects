import { BalanceList } from './BalanceList';
import { RequestList } from './RequestList';

/** Other people's balances and requests, to look at only. */
export function Records({ title, scope, empty }: { title: string; scope: 'team' | 'all'; empty: string }) {
  return (
    <>
      <h1>{title}</h1>
      <h2>Balances</h2>
      <BalanceList scope={scope} />
      <h2>Requests</h2>
      <RequestList scope={scope} empty={empty} />
    </>
  );
}
