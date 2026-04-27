import type { FastifyInstance } from 'fastify';
import { validate } from '../../common/validation.js';
import { type LoginInput, loginSchema } from '../../schema/login-schema.js';
import { loginController } from './login.controller.js';

export default async function loginRoute(fastify: FastifyInstance) {
  fastify.post<{ Body: LoginInput }>(
    '/',
    { preValidation: [validate(loginSchema)] },
    loginController
  );
}
