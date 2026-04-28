import type { FastifyInstance } from 'fastify';
import transactionRoutes from '../transaction.routes.js';
import {
  createTransactionController,
  getTransactionController,
  listAccountTransactionController,
} from '../transaction.controller.js';
import { authenticate } from '../../../common/auth.js';
import { validate } from '../../../common/validation.js';
import { transactionSchema } from '../../../schema/transaction-schema.js';

jest.mock('../transaction.controller.js', () => ({
  createTransactionController: jest.fn(),
  listAccountTransactionController: jest.fn(),
  getTransactionController: jest.fn(),
}));

jest.mock('../../../common/auth.js', () => ({
  authenticate: jest.fn(),
}));

jest.mock('../../../common/validation.js', () => ({
  validate: jest.fn((schema) => `validate-${schema.name ?? 'schema'}`),
}));

jest.mock('../../../schema/transaction-schema.js', () => ({
  transactionSchema: { name: 'transactionSchema' },
}));

describe('transactionRoutes', () => {
  let fastify: Pick<FastifyInstance, 'post' | 'get'>;

  beforeEach(() => {
    fastify = {
      post: jest.fn(),
      get: jest.fn(),
    };

    jest.clearAllMocks();
  });

  it('registers create transaction route', async () => {
    const postSpy = jest.spyOn(fastify, 'post');

    await transactionRoutes(fastify as FastifyInstance);

    expect(validate).toHaveBeenCalledWith(transactionSchema);

    expect(postSpy).toHaveBeenCalledWith(
      '/:accountId/transactions',
      {
        preHandler: ['validate-transactionSchema'],
        preValidation: [authenticate],
      },
      createTransactionController
    );
  });

  it('registers list account transactions route', async () => {
    const getSpy = jest.spyOn(fastify, 'get');

    await transactionRoutes(fastify as FastifyInstance);

    expect(getSpy).toHaveBeenCalledWith(
      '/:accountId/transactions',
      {
        preValidation: [authenticate],
      },
      listAccountTransactionController
    );
  });

  it('registers get transaction route', async () => {
    const getSpy = jest.spyOn(fastify, 'get');

    await transactionRoutes(fastify as FastifyInstance);

    expect(getSpy).toHaveBeenCalledWith(
      '/:accountId/transactions/:transactionId',
      {
        preValidation: [authenticate],
      },
      getTransactionController
    );
  });
});
