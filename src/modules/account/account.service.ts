import type { AccountType, PrismaClient } from "@prisma/client";
import { AccountInput } from "../../schema/account-schema.js";
import { BadRequest, Forbidden, NotFound } from "../../common/app-error.js";

const ACCOUNT_REGEX = /^01\d{6}$/

type CreateAccountRequest = {
    name: string
    accountType: 'personal' | 'savings' | 'credit'
}

const accountTypeMap: Record<CreateAccountRequest['accountType'], AccountType> = {
    personal: 'CURRENT',
    savings: 'SAVINGS',
    credit: 'CREDIT',
}

const generateAccountNumber = () => {

    const suffix = Math.floor(Math.random() * 1_000_000)

        .toString()

        .padStart(6, '0')

    return `01${suffix}`

}

const generateSortCode = () => {

    const part = () => Math.floor(Math.random() * 100).toString().padStart(2, '0')

    return `${part()}-${part()}-${part()}`

}

const createUniqueAccountNumber = async (prisma: PrismaClient) => {

    while (true) {

        const accountNumber = generateAccountNumber()

        if (!ACCOUNT_REGEX.test(accountNumber)) continue

        const exists = await prisma.account.findUnique({

            where: { accountNumber },

        })

        if (!exists) return accountNumber

    }

}

export const createAccount = async (prisma: PrismaClient, input: AccountInput, userId: string) => {
    const user = await prisma.user.findUnique({

        where: { id: userId },

    })

    if (!user || user.deletedAt) {

        throw NotFound('User not found')

    }

    const accountType = accountTypeMap[input.accountType as CreateAccountRequest['accountType']];

    if (!accountType) {
        throw BadRequest('Invalid account type')
    }

    const accountNumber = await createUniqueAccountNumber(prisma);

    return prisma.account.create({
        data: {
            userId,
            name: input.name,
            accountType,
            currency: 'GBP',
            sortCode: generateSortCode(),
            accountNumber,
            balance: 0
        }
    })
}

export const listUserBankAccounts = async (prisma: PrismaClient, userId: string) => {
    const accounts = await prisma.account.findMany({
        where: {
            userId,
            deletedAt: null
        },
        select: {
            id: true,
            accountNumber: true,
            sortCode: true,
            name: true,
            accountType: true,
            balance: true,
            currency: true,
            createdTimestamp: true,
            updatedTimestamp: true,

        }
    });

    if (!accounts.length) {
        throw NotFound("user doesn't have accounts")
    }

    return accounts;

}
export const getAccount = async (prisma: PrismaClient, userId: string, accountId: string) => {
    console.log(accountId)
    const account = await prisma.account.findUnique({ where: { id: accountId } });
    if (!account || account.deletedAt) {
        throw NotFound("Account not found")
    }

    if (account.userId !== userId) {
        throw Forbidden("User does not own this account");
    }

    const { deletedAt, ...safeAccount } = account

    return safeAccount;
}

export const updateAccount = async (prisma: PrismaClient, userId: string, name: string, accountId: string) => {
    await getAccount(prisma, userId, accountId)

    const updated = await prisma.account.update({
        where: { id: accountId },
        data: { name },
    })
    const { deletedAt, ...safeAccount } = updated
    return safeAccount
}

export const deleteAccount = async (
    prisma: PrismaClient,
    userId: string,
    accountId: string,
) => {
    const account = await getAccount(prisma, userId, accountId)

    if (account.balance !== 0) {
        throw BadRequest('Account balance must be zero before closing')
    }

    await prisma.account.update({

        where: { id: accountId },
        data: {
            deletedAt: new Date(),
        },
    })
    return { deleted: true }
}