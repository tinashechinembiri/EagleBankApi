import type { FastifyInstance } from 'fastify';
import userRoutes from '../user.routes.js';
import {
  createUserController,
  deleteUserController,
  getUserController,
  updateUserController,
} from '../user.controller.js';
import { authenticate } from '../../../common/auth.js';
import { validate } from '../../../common/validation.js';
import {
  createUserSchema,
  UpdateUserSchema,
} from '../../../schema/user-schema.js';

jest.mock('../user.controller', () => ({
  createUserController: jest.fn(),
  getUserController: jest.fn(),
  updateUserController: jest.fn(),
  deleteUserController: jest.fn(),
}));

jest.mock('../../../common/auth.js', () => ({
  authenticate: jest.fn(),
}));

jest.mock('../../../common/validation', () => ({
  validate: jest.fn((schema) => `validate-${schema.name ?? 'schema'}`),
}));

jest.mock('../../../schema/user-schema.js', () => ({
  createUserSchema: { name: 'createUserSchema' },
  UpdateUserSchema: { name: 'UpdateUserSchema' },
}));

describe('userRoutes', () => {
  let fastify: Pick<FastifyInstance, 'post' | 'get' | 'patch' | 'delete'>;

  beforeEach(() => {
    fastify = {
      post: jest.fn(),
      get: jest.fn(),
      patch: jest.fn(),
      delete: jest.fn(),
    };

    jest.clearAllMocks();
  });

  it('registers create user route', async () => {
    const postSpy = jest.spyOn(fastify, 'post');

    await userRoutes(fastify as FastifyInstance);

    expect(validate).toHaveBeenCalledWith(createUserSchema);

    expect(postSpy).toHaveBeenCalledWith(
      '/',
      {
        preValidation: ['validate-createUserSchema'],
      },
      createUserController
    );
  });

  it('registers get user route', async () => {
    const getSpy = jest.spyOn(fastify, 'get');

    await userRoutes(fastify as FastifyInstance);

    expect(getSpy).toHaveBeenCalledWith(
      '/:id',
      {
        preHandler: [authenticate],
      },
      getUserController
    );
  });

  it('registers update user route', async () => {
    const patchSpy = jest.spyOn(fastify, 'patch');

    await userRoutes(fastify as FastifyInstance);

    expect(validate).toHaveBeenCalledWith(UpdateUserSchema);

    expect(patchSpy).toHaveBeenCalledWith(
      '/:id',
      {
        preHandler: [authenticate],
        preValidation: ['validate-UpdateUserSchema'],
      },
      updateUserController
    );
  });

  it('registers delete user route', async () => {
    const deleteSpy = jest.spyOn(fastify, 'delete');

    await userRoutes(fastify as FastifyInstance);

    expect(deleteSpy).toHaveBeenCalledWith(
      '/:id',
      {
        preHandler: [authenticate],
      },
      deleteUserController
    );
  });
});
