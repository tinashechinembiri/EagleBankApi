import { z } from "zod"

const addressSchema = z.object({
    line1: z.string()
        .min(3, "Line 1 is required"),
    line2: z.string()
        .nullable()
        .optional(),
    line3: z.string()
        .nullable()
        .optional(),
    town: z.string().min(3, "Town is required"),
    county: z.string().min(3, "county is required"),
    postcode: z.string()
        .regex(
            /^[A-Z]{1,2}\d[A-Z\d]? ?\d[A-Z]{2}$/i,
            "Invalid UK postcode"
        )
})

export const createUserSchema = z.object({
    name: z.string().min(2, "Name must be at leat 2 characters"),
    address: addressSchema,
    phoneNumber: z.string()
        .regex(/^\+?[0-9]{1,14}$/, "Invalid phone number"),
    email: z.email("Invalid email address"),
    password: z.string()
        .min(8, "Password must be at least 8 characters")
        .max(100)
        .regex(/[A-Z]/, "Must include at least one uppercase letter")
        .regex(/[a-z]/, "Must include at least one lowercase letter")
        .regex(/[0-9]/, "Must include at least one number"),

});


export const UpdateUserSchema = z.object({
    name: z.string()
        .min(2, "Name must be at leat 2 characters")
        .max(50, "Name too long")
        .optional(),
    address: addressSchema.optional(),
    phoneNumber: z.string()
        .regex(/^\+? [0 - 9]{ 1, 14}$ /, "Invalid phone number")
        .optional(),
    email: z.email("Invalid email address").optional(),
    password: z.string()
        .min(8, "Password must be at least 8 characters")
        .max(100)
        .regex(/[A-Z]/, "Must include at least one uppercase letter")
        .regex(/[a-z]/, "Must include at least one lowercase letter")
        .regex(/[0-9]/, "Must include at least one number")
        .optional(),
})

