import type { PrismaClient } from "@prisma/client/extension"
import type { AuthUser } from "./auth-type.js"


declare module 'fastify' {
    interface FastifyInstance {
        prisma: PrismaClient
    }

    interface FastifyRequest {
        user?: AuthUser
    }
}