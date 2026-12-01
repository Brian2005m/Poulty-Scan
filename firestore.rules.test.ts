/**
 * Phase 0 Security Rules Verification Specification
 * Covers the Dirty Dozen adversarial payloads against firestore.rules.
 */
export const DIRTY_DOZEN_CASES = [
  { id: 1, name: 'Unauthenticated scan write', path: '/users/u1/scans/s1', expected: 'PERMISSION_DENIED' },
  { id: 2, name: 'Unverified email user profile write', path: '/users/u1', expected: 'PERMISSION_DENIED' },
  { id: 3, name: 'Cross-user scan list', path: '/users/u1/scans', expected: 'PERMISSION_DENIED' },
  { id: 4, name: 'Cross-user PII read', path: '/users/u1/private/info', expected: 'PERMISSION_DENIED' },
  { id: 5, name: 'Shadow field isAdmin injection', path: '/users/u1', expected: 'PERMISSION_DENIED' },
  { id: 6, name: 'Spoofed userId in scan record', path: '/users/u1/scans/s1', expected: 'PERMISSION_DENIED' },
  { id: 7, name: 'Oversized thumbnailDataUrl payload', path: '/users/u1/scans/s1', expected: 'PERMISSION_DENIED' },
  { id: 8, name: 'Client-spoofed createdAt timestamp', path: '/consultations/c1', expected: 'PERMISSION_DENIED' },
  { id: 9, name: 'Consultation created directly as resolved', path: '/consultations/c1', expected: 'PERMISSION_DENIED' },
  { id: 10, name: 'Farmer self-assigning vetId on own consultation', path: '/consultations/c1', expected: 'PERMISSION_DENIED' },
  { id: 11, name: 'Update after terminal resolved status', path: '/consultations/c1', expected: 'PERMISSION_DENIED' },
  { id: 12, name: 'Non-participant message injection', path: '/consultations/c1/messages/m1', expected: 'PERMISSION_DENIED' },
] as const;
