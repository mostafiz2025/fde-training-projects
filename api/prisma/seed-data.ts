import { Role } from '../src/domain/permissions';

/** Invented people and requests used to try the application. No password is kept here. */
export const LEAVE_TYPES = [
  { name: 'Casual', yearlyAllowance: 10 },
  { name: 'Sick', yearlyAllowance: 14 },
  { name: 'Annual', yearlyAllowance: 15 },
];

export interface SeedUser {
  email: string;
  name: string;
  role: Role;
  manager: string | null;
  department: string;
  /** YYYY-MM-DD */
  joined: string;
}

export const DESIGNATED_MANAGER = 'karim.manager@acme.test';
const SECOND_MANAGER = 'farhana.manager@acme.test';

/** Managers come first so that their team members can point at them. */
export const USERS: SeedUser[] = [
  { email: DESIGNATED_MANAGER, name: 'Karim Uddin', role: 'LINE_MANAGER', manager: null, department: 'Sewing', joined: '2019-02-03' },
  { email: SECOND_MANAGER, name: 'ফারহানা ইসলাম', role: 'LINE_MANAGER', manager: null, department: 'Finishing', joined: '2020-07-12' },
  { email: 'nasrin.hr@acme.test', name: 'Nasrin Akter', role: 'HR_OFFICER', manager: DESIGNATED_MANAGER, department: 'Human Resources', joined: '2021-01-17' },
  { email: 'rahima@acme.test', name: 'Rahima Begum', role: 'EMPLOYEE', manager: DESIGNATED_MANAGER, department: 'Sewing', joined: '2022-05-08' },
  { email: 'saiful@acme.test', name: 'মোঃ সাইফুল ইসলাম', role: 'EMPLOYEE', manager: DESIGNATED_MANAGER, department: 'Sewing', joined: '2023-03-19' },
  { email: 'jamal@acme.test', name: 'Jamal Hossain', role: 'EMPLOYEE', manager: SECOND_MANAGER, department: 'Finishing', joined: '2022-11-06' },
  { email: 'shirin@acme.test', name: 'শিরিন আক্তার', role: 'EMPLOYEE', manager: SECOND_MANAGER, department: 'Finishing', joined: '2024-09-01' },
];

export interface SeedRequest {
  id: string;
  email: string;
  leaveType: string;
  /** Month and day in the current year. */
  start: string;
  end: string;
  reason: string;
  decision?: { outcome: 'APPROVED' | 'REJECTED'; by: string; comment: string };
}

export const REQUESTS: SeedRequest[] = [
  {
    id: '00000000-0000-4000-8000-000000000001',
    email: 'saiful@acme.test',
    leaveType: 'Annual',
    start: '03-01',
    end: '03-03',
    reason: 'পারিবারিক অনুষ্ঠান',
    decision: { outcome: 'APPROVED', by: DESIGNATED_MANAGER, comment: 'অনুমোদিত' },
  },
  {
    id: '00000000-0000-4000-8000-000000000002',
    email: 'jamal@acme.test',
    leaveType: 'Sick',
    start: '04-05',
    end: '04-06',
    reason: 'Fever',
    decision: { outcome: 'REJECTED', by: SECOND_MANAGER, comment: 'Please attach the doctor’s note.' },
  },
  {
    id: '00000000-0000-4000-8000-000000000003',
    email: 'rahima@acme.test',
    leaveType: 'Casual',
    start: '12-29',
    end: '12-30',
    reason: 'Family visit',
  },
  {
    id: '00000000-0000-4000-8000-000000000004',
    email: SECOND_MANAGER,
    leaveType: 'Casual',
    start: '12-22',
    end: '12-23',
    reason: 'বাড়ি যাওয়া',
  },
];
