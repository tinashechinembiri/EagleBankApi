
import z from "zod";

export const transactionSchema = z.object({
    amount: z
        .number()
        .min(0.0)
        .max(10000.0, "Max amount applied")
        .refine((val) => Number.isFinite(val), {
            message: "Amount must be a valid number",
        })
        .refine((val) => Math.round(val * 100) === val * 100, {
            message: "Amount must have at most two decimal places",
        }),

    currency: z.enum(["GBP"]),

    type: z.enum(["deposit", "withdrawal"]),

    reference: z.string().optional(),
});

export type CreateTransactionSchema = z.infer<typeof transactionSchema>;