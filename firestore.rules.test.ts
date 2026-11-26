/**
 * Phase 0: Dirty Dozen Adversarial Security Payload Suite
 * Documents and verifies expected PERMISSION_DENIED outcomes for WK Heating & Plumbing Firestore rules.
 */

export interface DirtyDozenCase {
  id: string;
  name: string;
  collection: 'bookings' | 'slotLocks' | 'admins';
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  auth: { uid?: string; email?: string; email_verified?: boolean } | null;
  documentId: string;
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED';
}

export const DIRTY_DOZEN_CASES: DirtyDozenCase[] = [
  {
    id: 'DD-01',
    name: 'Unauthenticated PII read on bookings',
    collection: 'bookings',
    operation: 'get',
    auth: null,
    documentId: 'bk_2026_001',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-02',
    name: 'Non-engineer PII collection scrape',
    collection: 'bookings',
    operation: 'list',
    auth: { uid: 'cust_1', email: 'customer@example.com', email_verified: true },
    documentId: '*',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-03',
    name: 'Unverified email spoofing engineer allowlist',
    collection: 'bookings',
    operation: 'list',
    auth: { uid: 'spoof_1', email: 'cosmoliveng@gmail.com', email_verified: false },
    documentId: '*',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-04',
    name: 'Status escalation to confirmed on booking create',
    collection: 'bookings',
    operation: 'create',
    auth: null,
    documentId: 'bk_2026_002',
    payload: { reference: 'WK-2026-002', status: 'confirmed' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-05',
    name: 'Shadow ghost field injection on booking create',
    collection: 'bookings',
    operation: 'create',
    auth: null,
    documentId: 'bk_2026_003',
    payload: { reference: 'WK-2026-003', status: 'pending', isAdminOverride: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-06',
    name: 'Client-forged backdated timestamp',
    collection: 'bookings',
    operation: 'create',
    auth: null,
    documentId: 'bk_2026_004',
    payload: { reference: 'WK-2026-004', createdAt: '2020-01-01T00:00:00Z' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-07',
    name: 'ID poisoning with invalid characters and oversize length',
    collection: 'bookings',
    operation: 'create',
    auth: null,
    documentId: 'bad..id/' + 'a'.repeat(180),
    payload: { reference: 'WK-2026-005' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-08',
    name: 'Denial-of-wallet string overflow in notes',
    collection: 'bookings',
    operation: 'create',
    auth: null,
    documentId: 'bk_2026_006',
    payload: { reference: 'WK-2026-006', notes: 'x'.repeat(5000) },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-09',
    name: 'Orphaned slotLock without atomic booking batch',
    collection: 'slotLocks',
    operation: 'create',
    auth: null,
    documentId: '2026-11-28__morning',
    payload: { date: '2026-11-28', slotId: 'morning', bookingId: 'nonexistent_bk', isUrgent: false, status: 'booked' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-10',
    name: 'Customer attempting to update booking price or status',
    collection: 'bookings',
    operation: 'update',
    auth: { uid: 'cust_2', email: 'customer@example.com', email_verified: true },
    documentId: 'bk_2026_001',
    payload: { status: 'completed', estimatedMin: 0 },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-11',
    name: 'Value poisoning etaMinutes with invalid type',
    collection: 'bookings',
    operation: 'update',
    auth: { uid: 'eng_1', email: 'cosmoliveng@gmail.com', email_verified: true },
    documentId: 'bk_2026_001',
    payload: { status: 'dispatched', etaMinutes: -50 },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-12',
    name: 'Self-assignment privilege escalation in admins collection',
    collection: 'admins',
    operation: 'create',
    auth: { uid: 'attacker_1', email: 'attacker@example.com', email_verified: true },
    documentId: 'attacker_1',
    payload: { email: 'attacker@example.com', role: 'admin' },
    expected: 'PERMISSION_DENIED',
  },
];
