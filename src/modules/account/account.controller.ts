import { FastifyReply, FastifyRequest } from "fastify";
import { AccountInput, AccountUpdateInput } from "../../schema/account-schema.js";
import { createAccount, deleteAccount, getAccount, listUserBankAccounts, updateAccount } from "./account.service.js";

export const createAccountController = async (request: FastifyRequest<{ Body: AccountInput }>,
    reply: FastifyReply) => {
    try {
        const body = request.body
        const { prisma } = request.server
        const userId = request.user.id

        const result = await createAccount(prisma, body, userId);
        reply.code(201).send(result);

    } catch (error: any) {
        reply.code(error.statusCode).send({ message: error.message })
    }

}

export const listAccountController = async (request: FastifyRequest<{ Body: AccountInput }>,
    reply: FastifyReply) => {

    try {
        const { prisma } = request.server;
        const userId = request.user.id;

        const result = await listUserBankAccounts(prisma, userId);
        reply.code(200).send(result);

    } catch (error: any) {
        reply.code(error.statusCode).send({ message: error.message })
    }

}

export const getAccountController = async (request: FastifyRequest<{ Params: { accountId: string } }>,
    reply: FastifyReply) => {
    try {
        const { prisma } = request.server;
        const userId = request.user.id;
        const result = await getAccount(prisma, userId, request.params.accountId);
        reply.code(200).send(result);

    } catch (error: any) {
        reply.code(error.statusCode).send({ message: error.message })
    }

}

export const updateAccountController = async (request: FastifyRequest<{ Params: { accountId: string }, Body: AccountUpdateInput }>,
    reply: FastifyReply) => {
    try {
        const { prisma } = request.server;
        const userId = request.user.id;
        const name = request.body.name
        const result = await updateAccount(prisma, userId, name, request.params.accountId);
        reply.code(200).send(result);

    } catch (error: any) {
        reply.code(error.statusCode).send({ message: error.message })
    }

}

export const deleteAccountController = async (request: FastifyRequest<{ Params: { accountId: string } }>,
    reply: FastifyReply) => {
    try {
        const { prisma } = request.server;
        const userId = request.user.id;
        const result = await deleteAccount(prisma, userId, request.params.accountId);
        reply.code(204).send(result);

    } catch (error: any) {
        reply.code(error.statusCode).send(error.message)
    }

}

