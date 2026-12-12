import { BalanceList } from '@/components/BalanceList';

export default function MyBalances() {
  return (
    <>
      <h1>My balances</h1>
      <BalanceList scope="mine" />
    </>
  );
}
