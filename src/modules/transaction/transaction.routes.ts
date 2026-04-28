import type { FastifyInstance } from 'fastify';
import {
  createTransactionController,
  getTransactionController,
  listAccountTransactionController,
} from './transaction.controller.js';
import { authenticate } from '../../common/auth.js';
import {
  type CreateTransactionSchema,
  transactionSchema,
} from '../../schema/transaction-schema.js';
import { validate } from '../../common/validation.js';

export default async function transactionRoutes(fastify: FastifyInstance) {
  fastify.post<{
    Body: CreateTransactionSchema;
    Params: { accountId: string };
  }>(
    '/:accountId/transactions',
    {
      preHandler: [validate(transactionSchema)],
      preValidation: [authenticate],
    },
    createTransactionController
  );

  fastify.get<{ Params: { accountId: string } }>(
    '/:accountId/transactions',
    { preValidation: [authenticate] },
    listAccountTransactionController
  );

  fastify.get<{ Params: { accountId: string; transactionId: string } }>(
    '/:accountId/transactions/:transactionId',
    { preValidation: [authenticate] },
    getTransactionController
  );
}
