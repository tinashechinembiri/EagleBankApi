import type { FastifyInstance } from 'fastify';
import {
  type AccountInput,
  accountSchema,
  type AccountUpdateInput,
  accountUpdateSchema,
} from '../../schema/account-schema.js';
import { authenticate } from '../../common/auth.js';
import { validate } from '../../common/validation.js';
import {
  createAccountController,
  getAccountController,
  listAccountController,
  updateAccountController,
} from './account.controller.js';

export default function accountRoutes(fastify: FastifyInstance) {
  fastify.post<{ Body: AccountInput }>(
    '/',
    { preValidation: [authenticate], preHandler: [validate(accountSchema)] },
    createAccountController
  );
  fastify.get<{ Body: AccountInput }>(
    '/',
    { preValidation: [authenticate] },
    listAccountController
  );
  fastify.get<{ Params: { accountId: string } }>(
    '/:accountId',
    { preValidation: [authenticate] },
    getAccountController
  );
  fastify.patch<{ Params: { accountId: string }; Body: AccountUpdateInput }>(
    '/:accountId',
    {
      preValidation: [authenticate],
      preHandler: [validate(accountUpdateSchema)],
    },
    updateAccountController
  );
}
