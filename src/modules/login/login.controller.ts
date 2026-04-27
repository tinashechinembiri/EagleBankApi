import type { FastifyReply, FastifyRequest } from 'fastify';
import type { LoginInput } from '../../schema/login-schema.js';
import { loginService } from './login.service.js';

type LoginRequest = FastifyRequest<{
  Body: LoginInput;
}>;
export const loginController = async (
  request: LoginRequest,
  reply: FastifyReply
) => {
  const { prisma, jwt } = request.server;
  const data = await loginService(request.body, prisma);

  const token = jwt.sign(data, { expiresIn: '15m' });

  return reply.code(201).send({ token });
};
