const PATHS = {
  balance: 'M4 5h16v14H4zM4 10h16M9 10v9',
  apply: 'M12 5v14M5 12h14',
  requests: 'M6 3h9l4 4v14H6zM9 12h7M9 16h7',
  decide: 'M4 12l5 5L20 6',
  records: 'M3 20c0-4 3-6 6-6s6 2 6 6M9 10a3 3 0 1 0 0-6 3 3 0 0 0 0 6M17 14c2 .5 4 2 4 5M16 4a3 3 0 0 1 0 6',
  bell: 'M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 21h4',
  person: 'M5 21c0-4 3-7 7-7s7 3 7 7M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8',
  settings: 'M4 7h10M18 7h2M4 17h2M10 17h10M16 9a2 2 0 1 0 0-4 2 2 0 0 0 0 4M8 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4',
  calendar: 'M4 6h16v14H4zM4 11h16M8 3v5M16 3v5',
  download: 'M12 4v11M7 11l5 5 5-5M5 20h14',
};

export type IconName = keyof typeof PATHS;

/** Decoration only: the words beside it say the same. */
export function Icon({ name }: { name: IconName }) {
  return (
    <svg className="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d={PATHS[name]} />
    </svg>
  );
}
