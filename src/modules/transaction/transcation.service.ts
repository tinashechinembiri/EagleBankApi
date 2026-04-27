import { PrismaClient, Transaction } from "@prisma/client";
import { CreateTransactionSchema } from "../../schema/transaction-schema.js";
import { getAccount } from "../account/account.service.js";
import { BadRequest, Forbidden, NotFound } from "../../common/app-error.js";

export const createTransaction = async (prisma: PrismaClient, input: CreateTransactionSchema, accountId: string, userId: string) => {

    await getAccount(prisma, userId, accountId);

    const amount = input.amount
    const isWithdrawal = input.type === "withdrawal";
    const delta = isWithdrawal ? -amount : amount

    return prisma.$transaction(async (tx) => {
        const result = await tx.account.updateMany({
            where: {
                id: accountId,
                ...(isWithdrawal && {
                    balance: {
                        gte: amount,
                    },
                }),
            },
            data: {
                balance: {
                    increment: delta,
                },

            },

        });

        if (result?.count === 0) {
            throw BadRequest('Insufficient balance')
        }
        const transaction = await tx.transaction.create({
            data: {
                accountId,
                type: isWithdrawal ? 'WITHDRAWAL' : 'DEPOSIT',
                amount,
                reference: input.reference ?? ""
            }
        })

        return transaction;

    })
}

export const listAccountTransactions = async (prisma: PrismaClient, accountId: string, userId: string) => {

    const account = await prisma.account.findUnique({
        where: { id: accountId },
        include: {
            transactions: {
                where: {
                    deletedAt: null,
                },
                orderBy: {
                    createdTimestamp: 'desc',
                },

            },
        },
    })

    if (!account || account.deletedAt) {
        throw NotFound('Account not found')
    }
    if (account?.userId != userId) {
        throw Forbidden('You do not own this account')
    }
    return getResponseResults(userId, account.transactions);

}

export const getTransaction = async (prisma: PrismaClient, accountId: string, userId: string, transactionId: string) => {
    const account = await prisma.account.findUnique({
        where: { id: accountId },
        include: {
            transactions: {
                where: {
                    deletedAt: null,
                    id: transactionId
                },
                orderBy: {
                    createdTimestamp: 'desc',
                },

            },
        },
    })

    if (!account || account.deletedAt) {
        throw NotFound('Account not found')
    }

    if (account.transactions.length === 0) {
        throw NotFound('Transaction not found')
    }

    if (account?.userId != userId) {
        throw Forbidden('You do not own this account')
    }
    const result = getResponseResults(userId, account.transactions)
    return result[0]


}

const getResponseResults = (userId: string, transactions: Transaction[]) => {
    return transactions.map(({ deletedAt, ...transaction }) => ({ ...transaction, userId }))

}

