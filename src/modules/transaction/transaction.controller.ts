import type { FastifyReply, FastifyRequest } from 'fastify';
import {
  createTransaction,
  getTransaction,
  listAccountTransactions,
} from './transcation.service.js';
import type { CreateTransactionSchema } from '../../schema/transaction-schema.js';

export const createTransactionController = async (
  request: FastifyRequest<{
    Body: CreateTransactionSchema;
    Params: { accountId: string };
  }>,
  reply: FastifyReply
) => {
  try {
    const body = request.body;
    const { prisma } = request.server;
    const userId = request.user.id;
    const accountId = request.params.accountId;

    const result = await createTransaction(prisma, body, accountId, userId);
    reply.code(201).send(result);
  } catch (error: any) {
    reply.code(error.statusCode).send({ message: error.message });
  }
};

export const listAccountTransactionController = async (
  request: FastifyRequest<{ Params: { accountId: string } }>,
  reply: FastifyReply
) => {
  try {
    const { prisma } = request.server;
    const userId = request.user.id;
    const accountId = request.params.accountId;
    const result = await listAccountTransactions(prisma, accountId, userId);
    reply.code(200).send(result);
  } catch (error: any) {
    reply.code(error.statusCode).send({ message: error.message });
  }
};

export const getTransactionController = async (
  request: FastifyRequest<{
    Params: { accountId: string; transactionId: string };
  }>,
  reply: FastifyReply
) => {
  try {
    const { prisma } = request.server;
    const userId = request.user.id;
    const { transactionId, accountId } = request.params;
    const result = await getTransaction(
      prisma,
      accountId,
      userId,
      transactionId
    );
    reply.code(200).send(result);
  } catch (error: any) {
    reply.code(error.statusCode).send({ message: error.message });
  }
};
