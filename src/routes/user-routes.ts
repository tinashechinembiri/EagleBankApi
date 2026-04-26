import type { FastifyInstance, } from "fastify";
import { createUserSchema, UpdateUserSchema } from "../schema/user-schema.js";
import { validate } from "../common/validation.js";
import { createUserController, getUserController, updateUserController } from "../controller/user-controller.js";
import type { UserCreate, UserUpdate } from "../types/user-types.js";
import { authenticate } from "../common/auth.js";

export default async function userRoutes(fastify: FastifyInstance) {

    fastify.post<{ Body: UserCreate }>('/user/', { preValidation: [validate(createUserSchema)] }, createUserController)

    fastify.get<{ Params: { id: string } }>(`/user/:id`, { preHandler: [authenticate] }, getUserController)

    fastify.patch<{ Params: { id: string }, Body: UserUpdate }>(`/user/:id`, { preHandler: [authenticate], preValidation: [validate(UpdateUserSchema)] }, updateUserController)
    fastify.delete(`/:id`, () => { })


}