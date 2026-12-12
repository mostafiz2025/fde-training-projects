import { RequestList } from '@/components/RequestList';

export default function Decide() {
  return (
    <>
      <h1>Requests to decide</h1>
      <RequestList scope="to-decide" empty="Nothing to decide. New requests appear here; check again later." />
    </>
  );
}
