import { FastifyInstance } from "fastify";
import { AccountInput, accountSchema, AccountUpdateInput, accountUpdateSchema } from "../schema/account-schema.js";
import { authenticate } from "../common/auth.js";
import { validate } from "../common/validation.js";

export default function accountRoutes(fastify: FastifyInstance) {
    fastify.post<{ Body: AccountInput }>('/account/', { preHandler: [authenticate], preValidation: [validate(accountSchema)] })
    fastify.get<{ Body: AccountInput }>('/account/', { preHandler: [authenticate] })
    fastify.get<{ Params: { accountId: string } }>('/account/:accountId', { preHandler: [authenticate] })
    fastify.patch<{ Params: { accountId: string }, Body: AccountUpdateInput }>(`/:id`, { preHandler: [authenticate], preValidation: [validate(accountUpdateSchema)] },)
}