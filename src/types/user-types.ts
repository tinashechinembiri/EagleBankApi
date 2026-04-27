import type z from 'zod';
import type {
  createUserSchema,
  UpdateUserSchema,
} from '../schema/user-schema.js';

export type UserCreate = z.infer<typeof createUserSchema>;

export type UserUpdate = z.infer<typeof UpdateUserSchema>;
