import { FastifyInstance } from "fastify"
import { validate } from "../common/validation.js"
import { LoginInput, loginSchema } from "../schema/login-schema.js"
import { loginController } from "../controller/login-controller.js"

export default async function authRoutes(fastify: FastifyInstance) {
    fastify.post<{ Body: LoginInput }>("/login", { preValidation: [validate(loginSchema)] }, loginController)
}