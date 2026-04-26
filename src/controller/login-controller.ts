import { FastifyReply, FastifyRequest } from "fastify";
import { LoginInput } from "../schema/login-schema.js";
import { loginService } from "../service/login-service.js";

type LoginRequest = FastifyRequest<{
    Body: LoginInput;
}>;
export const loginController = async (request: LoginRequest,
    reply: FastifyReply) => {
    const { prisma, jwt } = request.server;
    const data = await loginService(request.body, prisma);

    const token = jwt.sign(data)

    return reply.code(201).send({ token });

}