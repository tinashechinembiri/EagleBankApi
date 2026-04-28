import { transactionSchema } from '../transaction-schema.js';

describe('transactionSchema', () => {
  const validTransaction = {
    amount: 100.5,
    currency: 'GBP',
    type: 'deposit',
    reference: 'Salary payment',
  };

  it('passes with valid deposit data', () => {
    const result = transactionSchema.safeParse(validTransaction);

    expect(result.success).toBe(true);
  });

  it('passes with valid withdrawal data', () => {
    const result = transactionSchema.safeParse({
      ...validTransaction,
      type: 'withdrawal',
    });

    expect(result.success).toBe(true);
  });

  it('passes when reference is omitted', () => {
    const result = transactionSchema.safeParse({
      amount: 50,
      currency: 'GBP',
      type: 'deposit',
    });

    expect(result.success).toBe(true);
  });

  it('fails when amount is greater than 10000', () => {
    const result = transactionSchema.safeParse({
      ...validTransaction,
      amount: 10000.01,
    });

    expect(result.success).toBe(false);

    if (!result.success) {
      expect(result.error.issues[0].message).toBe('Max amount applied');
    }
  });

  it('fails when amount has more than two decimal places', () => {
    const result = transactionSchema.safeParse({
      ...validTransaction,
      amount: 10.999,
    });

    expect(result.success).toBe(false);

    if (!result.success) {
      expect(result.error.issues[0].message).toBe(
        'Amount must have at most two decimal places'
      );
    }
  });

  it('fails when amount is not finite', () => {
    const result = transactionSchema.safeParse({
      ...validTransaction,
      amount: Infinity,
    });

    expect(result.success).toBe(false);

    if (!result.success) {
      expect(result.error.issues[0].message).toBe(
        'Amount must be a valid number'
      );
    }
  });

  it('fails when currency is not GBP', () => {
    const result = transactionSchema.safeParse({
      ...validTransaction,
      currency: 'USD',
    });

    expect(result.success).toBe(false);

    if (!result.success) {
      expect(result.error.issues[0].path).toEqual(['currency']);
    }
  });

  it('fails when type is invalid', () => {
    const result = transactionSchema.safeParse({
      ...validTransaction,
      type: 'transfer',
    });

    expect(result.success).toBe(false);

    if (!result.success) {
      expect(result.error.issues[0].path).toEqual(['type']);
    }
  });

  it('fails when required fields are missing', () => {
    const result = transactionSchema.safeParse({});

    expect(result.success).toBe(false);
  });

  it('fails when unknown field is provided', () => {
    const result = transactionSchema.safeParse({
      ...validTransaction,
      accountId: 'acc-1',
    });

    expect(result.success).toBe(false);

    if (!result.success) {
      expect(result.error.issues[0].code).toBe('unrecognized_keys');
    }
  });
});
