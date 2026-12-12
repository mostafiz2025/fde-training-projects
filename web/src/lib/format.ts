const calendar = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeZone: 'UTC' });
const dhaka = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Dhaka' });

/** A leave date is a calendar date, so no time zone may shift it. */
export const showDate = (date: string) => calendar.format(new Date(`${date}T00:00:00Z`));

/** A moment stored in UTC, shown in Dhaka time. */
export const showTime = (moment: string) => dhaka.format(new Date(moment));

export const days = (count: number) => `${count} ${Math.abs(count) === 1 ? 'day' : 'days'}`;
