import z from 'zod';

export const accountSchema = z
  .object({
    name: z.string().min(3),
    accountType: z.string().min(3),
  })
  .strict();

export type AccountInput = z.infer<typeof accountSchema>;

export const accountUpdateSchema = z
  .object({
    name: z.string().min(3),
  })
  .strict();

export type AccountUpdateInput = z.infer<typeof accountUpdateSchema>;
