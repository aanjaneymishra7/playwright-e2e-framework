/** Test accounts that exist in ShopLite. Passwords come from env in a real project; the demo uses fixed ones. */
export const USERS = {
  standard: { username: 'standard_user', password: process.env.STANDARD_PASSWORD || 'Secret#123' },
  locked: { username: 'locked_user', password: process.env.LOCKED_PASSWORD || 'Secret#123' },
  second: { username: 'second_user', password: process.env.SECOND_PASSWORD || 'Secret#456' },
} as const;

/** Data-driven login cases: [title, username, password, expected error]. */
export const INVALID_LOGINS: Array<[string, string, string, RegExp]> = [
  ['wrong password', 'standard_user', 'wrong-pass', /do not match/],
  ['unknown user', 'nobody', 'Secret#123', /do not match/],
  ['empty username', '', 'Secret#123', /required/],
  ['empty password', 'standard_user', '', /required/],
  ['locked account', 'locked_user', 'Secret#123', /locked/],
];

/** Checkout form validation cases: [title, field values, field that must show an error]. */
export const BAD_ADDRESSES: Array<[string, { fullName: string; address: string; pincode: string }, 'fullName' | 'address' | 'pincode']> = [
  ['name too short', { fullName: 'A', address: '12 MG Road, Noida', pincode: '201301' }, 'fullName'],
  ['address missing', { fullName: 'Asha Rao', address: '', pincode: '201301' }, 'address'],
  ['PIN with letters', { fullName: 'Asha Rao', address: '12 MG Road, Noida', pincode: '20A301' }, 'pincode'],
  ['PIN starting with 0', { fullName: 'Asha Rao', address: '12 MG Road, Noida', pincode: '012345' }, 'pincode'],
  ['PIN too short', { fullName: 'Asha Rao', address: '12 MG Road, Noida', pincode: '2013' }, 'pincode'],
];
export const GOOD_ADDRESS = { fullName: 'Asha Rao', address: '12 MG Road, Sector 18, Noida', pincode: '201301' };
