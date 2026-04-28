import { accountSchema, accountUpdateSchema } from '../account-schema.js';

describe('accountSchema', () => {
  const validAccount = {
    name: 'Main Account',
    accountType: 'personal',
  };

  it('passes with valid data', () => {
    const result = accountSchema.safeParse(validAccount);

    expect(result.success).toBe(true);
  });

  it('fails when name is too short', () => {
    const result = accountSchema.safeParse({
      ...validAccount,
      name: 'ab',
    });

    expect(result.success).toBe(false);

    if (!result.success) {
      expect(result.error.issues[0].path).toEqual(['name']);
    }
  });

  it('fails when accountType is too short', () => {
    const result = accountSchema.safeParse({
      ...validAccount,
      accountType: 'ab',
    });

    expect(result.success).toBe(false);

    if (!result.success) {
      expect(result.error.issues[0].path).toEqual(['accountType']);
    }
  });

  it('fails when required fields are missing', () => {
    const result = accountSchema.safeParse({});

    expect(result.success).toBe(false);
  });

  it('fails when extra fields are provided (strict)', () => {
    const result = accountSchema.safeParse({
      ...validAccount,
      extra: 'not allowed',
    });

    expect(result.success).toBe(false);

    if (!result.success) {
      expect(result.error.issues[0].code).toBe('unrecognized_keys');
    }
  });
});

describe('accountUpdateSchema', () => {
  it('passes with valid name', () => {
    const result = accountUpdateSchema.safeParse({
      name: 'Updated Name',
    });

    expect(result.success).toBe(true);
  });

  it('fails when name is too short', () => {
    const result = accountUpdateSchema.safeParse({
      name: 'ab',
    });

    expect(result.success).toBe(false);

    if (!result.success) {
      expect(result.error.issues[0].path).toEqual(['name']);
    }
  });

  it('fails when empty object is provided', () => {
    const result = accountUpdateSchema.safeParse({});

    expect(result.success).toBe(false);
  });

  it('fails when extra fields are provided (strict)', () => {
    const result = accountUpdateSchema.safeParse({
      name: 'Valid Name',
      extra: 'not allowed',
    });

    expect(result.success).toBe(false);

    if (!result.success) {
      expect(result.error.issues[0].code).toBe('unrecognized_keys');
    }
  });
});
