import type { FastifyReply, FastifyRequest } from 'fastify';

export const authenticate = async (
  request: FastifyRequest,
  reply: FastifyReply
) => {
  try {
    await request.jwtVerify();
  } catch (_error) {
    reply.code(401).send({ error: 'Unauthorized' });
  }
};
