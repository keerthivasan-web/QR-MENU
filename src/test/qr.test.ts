import { describe, it, expect } from 'vitest';
import { qrService } from '../services/qrService';
import { mockRepo } from '../db/supabase';

describe('QR Service & Multi-Table Identification', () => {
  it('should generate a unique token for a table', () => {
    const token1 = qrService.generateRandomToken('T01');
    const token2 = qrService.generateRandomToken('T01');

    expect(token1).toContain('SRK-T01-');
    expect(token2).toContain('SRK-T01-');
    expect(token1).not.toBe(token2);
  });

  it('should resolve a valid table token to the correct table and restaurant', () => {
    const table = mockRepo.getTables()[0]; // T01
    const resolved = qrService.resolveQRToken(table.qr_token);

    expect(resolved).not.toBeNull();
    expect(resolved?.table.table_number).toBe('T01');
    expect(resolved?.restaurant.name).toBe('SRK Royal Dining');
  });

  it('should return null for an invalid or compromised token', () => {
    const resolved = qrService.resolveQRToken('INVALID-TOKEN-999');
    expect(resolved).toBeNull();
  });

  it('should regenerate table QR token on demand', () => {
    const table = mockRepo.getTables()[0];
    const oldToken = table.qr_token;

    const updated = qrService.regenerateTableQR(table.id);
    expect(updated).not.toBeNull();
    expect(updated?.qr_token).not.toBe(oldToken);
  });
});
