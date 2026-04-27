import type { FastifyReply, FastifyRequest } from 'fastify';
import type { z } from 'zod';

export const validate =
  (schema: z.ZodSchema) =>
  async (request: FastifyRequest, reply: FastifyReply) => {
    const result = schema.safeParse(request.body);
    if (!result.success) {
      return reply.code(400).send({
        error: 'Validation failed',
        details: result.error.format(),
      });
    }

    request.body = result.data;
  };
