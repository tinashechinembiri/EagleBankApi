import { createUserSchema, UpdateUserSchema } from '../user-schema.js';

describe('user schemas', () => {
  describe('createUserSchema', () => {
    const validCreateUser = {
      name: 'Tinashe',
      phoneNumber: '07123456789',
      email: 'test@example.com',
      password: 'Password123',
      address: {
        line1: '123 Main Street',
        line2: null,
        line3: null,
        town: 'Birmingham',
        county: 'West Midlands',
        postcode: 'B1 1AA',
      },
    };

    it('passes with valid user data', () => {
      const result = createUserSchema.safeParse(validCreateUser);

      expect(result.success).toBe(true);
    });

    it('fails when name is too short', () => {
      const result = createUserSchema.safeParse({
        ...validCreateUser,
        name: 'T',
      });

      expect(result.success).toBe(false);

      if (!result.success) {
        expect(result.error.issues[0].message).toBe(
          'Name must be at least 2 characters'
        );
      }
    });

    it('fails when email is invalid', () => {
      const result = createUserSchema.safeParse({
        ...validCreateUser,
        email: 'bad-email',
      });

      expect(result.success).toBe(false);

      if (!result.success) {
        expect(result.error.issues[0].message).toBe('Invalid email address');
      }
    });

    it('fails when phone number is invalid', () => {
      const result = createUserSchema.safeParse({
        ...validCreateUser,
        phoneNumber: 'abc',
      });

      expect(result.success).toBe(false);

      if (!result.success) {
        expect(result.error.issues[0].message).toBe('Invalid phone number');
      }
    });

    it('fails when password has no uppercase letter', () => {
      const result = createUserSchema.safeParse({
        ...validCreateUser,
        password: 'password123',
      });

      expect(result.success).toBe(false);

      if (!result.success) {
        expect(result.error.issues[0].message).toBe(
          'Must include at least one uppercase letter'
        );
      }
    });

    it('fails when password has no lowercase letter', () => {
      const result = createUserSchema.safeParse({
        ...validCreateUser,
        password: 'PASSWORD123',
      });

      expect(result.success).toBe(false);

      if (!result.success) {
        expect(result.error.issues[0].message).toBe(
          'Must include at least one lowercase letter'
        );
      }
    });

    it('fails when password has no number', () => {
      const result = createUserSchema.safeParse({
        ...validCreateUser,
        password: 'Password',
      });

      expect(result.success).toBe(false);

      if (!result.success) {
        expect(result.error.issues[0].message).toBe(
          'Must include at least one number'
        );
      }
    });

    it('fails when address line1 is too short', () => {
      const result = createUserSchema.safeParse({
        ...validCreateUser,
        address: {
          ...validCreateUser.address,
          line1: 'A',
        },
      });

      expect(result.success).toBe(false);

      if (!result.success) {
        expect(result.error.issues[0].message).toBe('Line 1 is required');
      }
    });

    it('fails when postcode is invalid', () => {
      const result = createUserSchema.safeParse({
        ...validCreateUser,
        address: {
          ...validCreateUser.address,
          postcode: 'BAD',
        },
      });

      expect(result.success).toBe(false);

      if (!result.success) {
        expect(result.error.issues[0].message).toBe('Invalid UK postcode');
      }
    });

    it('fails when unknown field is provided', () => {
      const result = createUserSchema.safeParse({
        ...validCreateUser,
        role: 'admin',
      });

      expect(result.success).toBe(false);

      if (!result.success) {
        expect(result.error.issues[0].code).toBe('unrecognized_keys');
      }
    });
  });

  describe('UpdateUserSchema', () => {
    it('passes with one valid field', () => {
      const result = UpdateUserSchema.safeParse({
        name: 'Updated Name',
      });

      expect(result.success).toBe(true);
    });

    it('fails when no fields are provided', () => {
      const result = UpdateUserSchema.safeParse({});

      expect(result.success).toBe(false);

      if (!result.success) {
        expect(result.error.issues[0].message).toBe(
          'At least one field must be provided'
        );
      }
    });

    it('fails when update email is invalid', () => {
      const result = UpdateUserSchema.safeParse({
        email: 'bad-email',
      });

      expect(result.success).toBe(false);

      if (!result.success) {
        expect(result.error.issues[0].message).toBe('Invalid email address');
      }
    });

    it('fails when update phone number is invalid', () => {
      const result = UpdateUserSchema.safeParse({
        phoneNumber: 'abc',
      });

      expect(result.success).toBe(false);

      if (!result.success) {
        expect(result.error.issues[0].message).toBe('Invalid phone number');
      }
    });

    it('fails when unknown field is provided on update', () => {
      const result = UpdateUserSchema.safeParse({
        role: 'admin',
      });

      expect(result.success).toBe(false);

      if (!result.success) {
        expect(result.error.issues[0].code).toBe('unrecognized_keys');
      }
    });

    it('passes with valid address update', () => {
      const result = UpdateUserSchema.safeParse({
        address: {
          line1: '123 Main Street',
          town: 'Birmingham',
          county: 'West Midlands',
          postcode: 'B1 1AA',
        },
      });

      expect(result.success).toBe(true);
    });

    it('fails with invalid address postcode on update', () => {
      const result = UpdateUserSchema.safeParse({
        address: {
          line1: '123 Main Street',
          town: 'Birmingham',
          county: 'West Midlands',
          postcode: 'BAD',
        },
      });

      expect(result.success).toBe(false);

      if (!result.success) {
        expect(result.error.issues[0].message).toBe('Invalid UK postcode');
      }
    });
  });
});
