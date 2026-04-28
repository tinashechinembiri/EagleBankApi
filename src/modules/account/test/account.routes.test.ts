import type { FastifyInstance } from 'fastify';
import accountRoutes from '../account.routes.js';
import {
  createAccountController,
  getAccountController,
  listAccountController,
  updateAccountController,
} from '../account.controller.js';
import { authenticate } from '../../../common/auth.js';
import { validate } from '../../../common/validation.js';
import {
  accountSchema,
  accountUpdateSchema,
} from '../../../schema/account-schema.js';

jest.mock('../account.controller', () => ({
  createAccountController: jest.fn(),
  listAccountController: jest.fn(),
  getAccountController: jest.fn(),
  updateAccountController: jest.fn(),
}));

jest.mock('../../../common/auth', () => ({
  authenticate: jest.fn(),
}));

jest.mock('../../../common/validation', () => ({
  validate: jest.fn((schema) => `validate-${schema.name ?? 'schema'}`),
}));

jest.mock('../../../schema/account-schema.js', () => ({
  accountSchema: { name: 'accountSchema' },
  accountUpdateSchema: { name: 'accountUpdateSchema' },
}));

describe('accountRoutes', () => {
  let fastify: Pick<FastifyInstance, 'post' | 'get' | 'patch'>;

  beforeEach(() => {
    fastify = {
      post: jest.fn(),
      get: jest.fn(),
      patch: jest.fn(),
    };

    jest.clearAllMocks();
  });

  it('registers create account route', () => {
    const postSpy = jest.spyOn(fastify, 'post');

    accountRoutes(fastify as FastifyInstance);

    expect(validate).toHaveBeenCalledWith(accountSchema);

    expect(postSpy).toHaveBeenCalledWith(
      '/',
      {
        preValidation: [authenticate],
        preHandler: ['validate-accountSchema'],
      },
      createAccountController
    );
  });

  it('registers list account route', () => {
    const getSpy = jest.spyOn(fastify, 'get');

    accountRoutes(fastify as FastifyInstance);

    expect(getSpy).toHaveBeenCalledWith(
      '/',
      {
        preValidation: [authenticate],
      },
      listAccountController
    );
  });

  it('registers get account route', () => {
    const getSpy = jest.spyOn(fastify, 'get');

    accountRoutes(fastify as FastifyInstance);

    expect(getSpy).toHaveBeenCalledWith(
      '/:accountId',
      {
        preValidation: [authenticate],
      },
      getAccountController
    );
  });

  it('registers update account route', () => {
    const patchSpy = jest.spyOn(fastify, 'patch');

    accountRoutes(fastify as FastifyInstance);

    expect(validate).toHaveBeenCalledWith(accountUpdateSchema);

    expect(patchSpy).toHaveBeenCalledWith(
      '/:accountId',
      {
        preValidation: [authenticate],
        preHandler: ['validate-accountUpdateSchema'],
      },
      updateAccountController
    );
  });
});
