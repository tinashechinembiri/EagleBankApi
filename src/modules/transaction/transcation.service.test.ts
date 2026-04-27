import {
    createTransaction,
    getTransaction,
    listAccountTransactions,
} from './transcation.service.js'

describe('transaction service', () => {
    let mockPrisma: any

    beforeEach(() => {
        mockPrisma = {
            account: {
                findUnique: jest.fn(),
                updateMany: jest.fn(),
                findFirst: jest.fn(),
            },
            transaction: {
                create: jest.fn(),
                findMany: jest.fn(),
                findFirst: jest.fn(),
            },
            $transaction: jest.fn(),
        }

        mockPrisma.$transaction.mockImplementation(async (callback: any) => {
            return callback(mockPrisma)
        })

        jest.clearAllMocks()
    })

    describe('createTransaction', () => {

        it('creates a deposit and increments account balance', async () => {
            mockPrisma.account.findUnique.mockResolvedValue({
                id: 'acc-1',
                userId: 'user-1',
                balance: 1000,
                deletedAt: null,
            })

            mockPrisma.account.updateMany.mockResolvedValue({
                count: 1,
            })

            mockPrisma.account.findFirst.mockResolvedValue({
                id: 'acc-1',
                balance: 1500,
            })

            mockPrisma.transaction.create.mockResolvedValue({
                id: 'tx-1',
                accountId: 'acc-1',
                amount: 500,
                type: 'DEPOSIT',
            })

            const result = await createTransaction(
                mockPrisma,
                {
                    type: 'deposit',
                    amount: 500,
                    currency: "GBP",
                    reference: "money"
                },
                'acc-1',
                'user-1',
            )

            expect(mockPrisma.account.updateMany).toHaveBeenCalledWith({
                where: {
                    id: 'acc-1',
                },
                data: {
                    balance: {
                        increment: 500,
                    },
                },
            })

            expect(mockPrisma.transaction.create).toHaveBeenCalledWith({
                data: {
                    accountId: 'acc-1',
                    amount: 500,
                    reference: "money",
                    type: 'DEPOSIT',
                },
            })

            expect(result.type).toBe('DEPOSIT')
        })

        it('creates a withdrawal and decrements account balance', async () => {
            mockPrisma.account.findUnique.mockResolvedValue({
                id: 'acc-1',
                userId: 'user-1',
                balanceInPence: 1000,
                deletedAt: null,
            })

            mockPrisma.account.updateMany.mockResolvedValue({
                count: 1,
            })

            mockPrisma.account.findFirst.mockResolvedValue({
                id: 'acc-1',
                balanceInPence: 600,
            })

            mockPrisma.transaction.create.mockResolvedValue({
                id: 'tx-1',
                accountId: 'acc-1',
                amountInPence: 400,
                type: 'WITHDRAWAL',
                balanceAfter: 600,
            })

            const result = await createTransaction(
                mockPrisma,
                {
                    type: 'withdrawal',
                    amount: 400,
                    currency: "GBP",
                },
                'acc-1',
                'user-1',
            )

            expect(mockPrisma.account.updateMany).toHaveBeenCalledWith({
                where: {
                    id: 'acc-1',
                    balance: {
                        gte: 400,
                    },
                },
                data: {
                    balance: {
                        increment: -400,
                    },
                },
            })

            expect(mockPrisma.transaction.create).toHaveBeenCalledWith({
                data: {
                    accountId: 'acc-1',
                    amount: 400,
                    type: 'WITHDRAWAL',
                    reference: ""
                },
            })

            expect(result.type).toBe('WITHDRAWAL')
        })




        it('throws if withdrawal amount is greater than balance', async () => {
            mockPrisma.account.findUnique.mockResolvedValue({
                id: 'acc-1',
                userId: 'user-1',
                balanceInPence: 1000,
                deletedAt: null,
            })

            mockPrisma.account.updateMany.mockResolvedValue({
                count: 0,
            })

            await expect(
                createTransaction(
                    mockPrisma,
                    {
                        type: 'withdrawal',
                        amount: 2000,
                        currency: "GBP",
                    },
                    'acc-1',
                    'user-1',
                ),
            ).rejects.toThrow('Insufficient balance')

            expect(mockPrisma.transaction.create).not.toHaveBeenCalled()
        })

        it('throws if account does not exist', async () => {
            mockPrisma.account.findUnique.mockResolvedValue(null)

            await expect(
                createTransaction(
                    mockPrisma,
                    {
                        type: 'deposit',
                        amount: 500,
                        currency: "GBP",
                    },
                    'acc-1',
                    'user-1',
                ),
            ).rejects.toThrow('Account not found')
        })

        it('throws if account belongs to another user', async () => {
            mockPrisma.account.findUnique.mockResolvedValue({
                id: 'acc-1',
                userId: 'other-user',
                balanceInPence: 1000,
                deletedAt: null,
            })

            await expect(
                createTransaction(
                    mockPrisma,
                    {
                        type: 'deposit',
                        amount: 500,
                        currency: "GBP",
                    },
                    'acc-1',
                    'user-1',
                ),
            ).rejects.toThrow('User does not own this account')
        })
    })

    describe('listAccountTransactions', () => {
        it('returns transactions for account', async () => {
            mockPrisma.account.findUnique.mockResolvedValue({
                id: 'acc-1',
                userId: 'user-1',
                deletedAt: null,
                transactions: [
                    {
                        id: 'tx-1',
                        accountId: 'acc-1',
                        amount: 500,
                        type: 'DEPOSIT',
                        deletedAt: null,
                    },
                ]
            })



            const result = await listAccountTransactions(
                mockPrisma,
                'acc-1',
                'user-1',

            )



            expect(result).toHaveLength(1)
        })

        it('throws if account not found before listing transactions', async () => {
            mockPrisma.account.findUnique.mockResolvedValue(null)

            await expect(
                listAccountTransactions(mockPrisma, 'user-1', 'acc-1'),
            ).rejects.toThrow('Account not found')

            expect(mockPrisma.transaction.findMany).not.toHaveBeenCalled()
        })
    })

    describe('getTransaction', () => {
        it('returns a single transaction', async () => {
            mockPrisma.account.findUnique.mockResolvedValue({
                id: 'acc-1',
                userId: 'user-1',
                deletedAt: null,
                transactions: [{
                    id: 'tx-1',
                    accountId: 'acc-1',
                    amountInPence: 500,
                    type: 'DEPOSIT',
                    deletedAt: null,
                }]
            })



            const result = await getTransaction(
                mockPrisma,
                'acc-1',
                'user-1',
                'tx-1',
            )



            expect(result.id).toBe('tx-1')
        })


        it('throws if transaction does not exist', async () => {
            mockPrisma.account.findUnique.mockResolvedValue({
                id: 'acc-1',
                userId: 'user-1',
                deletedAt: null,
                transactions: []
            })



            await expect(
                getTransaction(mockPrisma, 'user-1', 'acc-1', 'tx-1'),
            ).rejects.toThrow('Transaction not found')
        })
    })
})