import { days } from '@/lib/format';
import type { LeaveType, PersonBalances } from '@/lib/types';

/** One stitch for each day of the yearly allowance; the days already used are left open. */
function Stitches({ left, allowance }: { left: number; allowance: number }) {
  return (
    <div className="stitches" aria-hidden="true">
      {Array.from({ length: allowance }, (_, day) => (
        <span key={day} className={day < left ? 'left' : undefined} />
      ))}
    </div>
  );
}

interface Props {
  balances: PersonBalances['balances'];
  /** With the leave types, each figure also shows its yearly allowance. */
  types?: LeaveType[];
}

export function BalanceFigures({ balances, types = [] }: Props) {
  return (
    <dl className="balances">
      {balances.map(({ leave_type: type, days_left: left }) => {
        const allowance = types.find(({ id }) => id === type.id)?.yearly_allowance;
        return (
          <div key={type.id} className={`dye-${type.name.toLowerCase()}`}>
            <dt>{type.name}</dt>
            <dd>{days(left)}</dd>
            {allowance !== undefined && (
              <dd className="allowance">
                left of {allowance}
                <Stitches left={left} allowance={allowance} />
              </dd>
            )}
          </div>
        );
      })}
    </dl>
  );
}
