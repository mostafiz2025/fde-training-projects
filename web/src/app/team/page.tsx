import { Records } from '@/components/Records';

export default function TeamRecords() {
  return <Records title="Team records" scope="team" empty="No requests from your team yet. They appear here when someone applies." />;
}
