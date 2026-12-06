import { describe, expect, it } from 'vitest';
import { validateNewPassword } from '../src/services/auth-service.js';

describe('validateNewPassword', () => {
  it('rejeita senha curta', () => {
    expect(() => validateNewPassword('abc12', 'nova1212')).toThrow(/ao menos 8/);
  });

  it('rejeita repetir a senha inicial', () => {
    expect(() => validateNewPassword('nova1212', 'nova1212')).toThrow(/diferente/);
  });

  it('aceita senha válida e diferente', () => {
    expect(() => validateNewPassword('Segura#2026', 'nova1212')).not.toThrow();
  });
});
