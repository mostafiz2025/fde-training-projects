/** Wording from section 8 of the SRS. */
export const MESSAGES = {
  leaveType: 'Choose a leave type.',
  startRequired: 'Enter a start date.',
  startPast: 'The start date cannot be in the past.',
  endRequired: 'Enter an end date.',
  endBeforeStart: 'The end date must be on or after the start date.',
  yearCrossing: 'A request cannot cross the year end. Send one request for each year.',
  notEnoughDays: 'This needs more days than you have left.',
  overlap: 'You already have a request on these dates.',
  reason: 'Enter a reason.',
  comment: 'Enter a comment.',
  notPending: 'This request is no longer pending.',
} as const;

export interface FieldError {
  field: string;
  message: string;
}
