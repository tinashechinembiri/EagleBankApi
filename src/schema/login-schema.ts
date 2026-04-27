import z from 'zod';

export const loginSchema = z
  .object({
    email: z.email().toLowerCase().trim(),
    password: z.string().min(6),
  })
  .strict();

export type LoginInput = z.infer<typeof loginSchema>;
