import {
    createAccount,
    deleteAccount,
    getAccount,
    listUserBankAccounts,
    updateAccount,
} from './account-service.js'

describe('account service', () => {
    let mockPrisma: any;

    beforeEach(() => {
        mockPrisma = {
            user: {
                findUnique: jest.fn(),
            },
            account: {
                findUnique: jest.fn(),
                findMany: jest.fn(),
                create: jest.fn(),
                update: jest.fn(),
            },
        }

        jest.clearAllMocks()
    })

    describe('getAccount', () => {
        it('returns account when it exists and belongs to user', async () => {
            const findSpy = jest.spyOn(mockPrisma.account, 'findUnique');

            findSpy.mockResolvedValue({
                id: 'acc-1',
                userId: 'user-1',
                name: 'Main Account',
                deletedAt: null,
            })

            const result = await getAccount(mockPrisma, 'user-1', 'acc-1')

            expect(findSpy).toHaveBeenCalledWith({
                where: { id: 'acc-1' },
            })

            expect(result).toEqual({
                id: 'acc-1',
                userId: 'user-1',
                name: 'Main Account',
            })
        })

        it('throws if account does not exist', async () => {
            jest.spyOn(mockPrisma.account, 'findUnique').mockResolvedValue(null)

            await expect(getAccount(mockPrisma, 'user-1', 'acc-1')).rejects.toThrow(
                'Account not found',
            )
        })

        it('throws if account belongs to another user', async () => {
            jest.spyOn(mockPrisma.account, 'findUnique').mockResolvedValue({
                id: 'acc-1',
                userId: 'other-user',
                deletedAt: null,
            })

            await expect(getAccount(mockPrisma, 'user-1', 'acc-1')).rejects.toThrow(
                'User does not own this account',
            )
        })
    })

    describe('listUserBankAccounts', () => {
        it('returns active user accounts', async () => {
            const findManySpy = jest.spyOn(mockPrisma.account, 'findMany')

            findManySpy.mockResolvedValue([
                {
                    id: 'acc-1',
                    name: 'Main',
                    accountNumber: '01000001',
                    sortCode: '12-34-56',
                    balance: 0,
                    currency: 'GBP',
                    accountType: 'CURRENT',
                    createdAt: new Date(),
                    updatedAt: new Date(),
                },
            ])

            const result = await listUserBankAccounts(mockPrisma, 'user-1')

            expect(findManySpy).toHaveBeenCalledWith({
                where: {
                    userId: 'user-1',
                    deletedAt: null,
                },
                select: {
                    accountNumber: true,
                    sortCode: true,
                    name: true,
                    accountType: true,
                    balance: true,
                    currency: true,
                    createdTimestamp: true,
                    updatedTimestamp: true,
                },

            })

            expect(result).toHaveLength(1)
        })

        it('throws if user has no accounts', async () => {
            jest.spyOn(mockPrisma.account, 'findMany').mockResolvedValue([])

            await expect(listUserBankAccounts(mockPrisma, 'user-1')).rejects.toThrow(
                "user doesn't have accounts",
            )
        })
    })

    describe('createAccount', () => {
        it('creates account when user exists', async () => {

            jest.spyOn(mockPrisma.user, 'findUnique').mockResolvedValue({
                id: 'user-1',
                deletedAt: null,
            })

            jest.spyOn(mockPrisma.account, 'findUnique').mockResolvedValue(null)

            const createSpy = jest.spyOn(mockPrisma.account, 'create')

            createSpy.mockResolvedValue({
                id: 'acc-1',
                userId: 'user-1',
                name: 'Main Account',
                accountNumber: '01000001',
                sortCode: '12-34-56',
                balance: 0,
                currency: 'GBP',
                accountType: 'CURRENT',
            })

            const result = await createAccount(mockPrisma, {
                name: 'Main Account',
                accountType: 'personal',
            }, 'user-1')

            expect(createSpy).toHaveBeenCalledWith({
                data: expect.objectContaining({
                    userId: 'user-1',
                    name: 'Main Account',
                    accountType: 'CURRENT',
                    currency: 'GBP',
                    balance: 0,
                    accountNumber: expect.stringMatching(/^01\d{6}$/),
                    sortCode: expect.stringMatching(/^\d{2}-\d{2}-\d{2}$/),
                }),
            })

            expect(result.id).toBe('acc-1')
        })

        it('throws if user does not exist', async () => {
            jest.spyOn(mockPrisma.user, 'findUnique').mockResolvedValue(null)

            await expect(
                createAccount(mockPrisma, {
                    name: 'Main Account',
                    accountType: 'personal',
                }, 'user-1',),
            ).rejects.toThrow('User not found')

            expect(mockPrisma.account.create).not.toHaveBeenCalled()
        })
    })

    describe('updateAccount', () => {
        it('updates account name', async () => {
            jest.spyOn(mockPrisma.account, 'findUnique').mockResolvedValue({
                id: 'acc-1',
                userId: 'user-1',
                deletedAt: null,
            })

            const updateSpy = jest.spyOn(mockPrisma.account, 'update')

            updateSpy.mockResolvedValue({
                id: 'acc-1',
                userId: 'user-1',
                name: 'Updated Account',
                deletedAt: null,
            })

            const result = await updateAccount(
                mockPrisma,
                'user-1',
                'Updated Account',
                'acc-1',

            )

            expect(updateSpy).toHaveBeenCalledWith({
                where: { id: 'acc-1' },
                data: { name: 'Updated Account' },
            })

            expect(result.name).toBe('Updated Account')
            //expect(result.deletedAt).toBeUndefined()
        })
    })

    describe('deleteAccount', () => {
        it('soft deletes account when balance is zero', async () => {
            jest.spyOn(mockPrisma.account, 'findUnique').mockResolvedValue({
                id: 'acc-1',
                userId: 'user-1',
                balance: 0,
                deletedAt: null,
            })

            const updateSpy = jest.spyOn(mockPrisma.account, 'update')

            updateSpy.mockResolvedValue({
                id: 'acc-1',
                deletedAt: new Date(),
            })

            const result = await deleteAccount(mockPrisma, 'user-1', 'acc-1')

            expect(updateSpy).toHaveBeenCalledWith({
                where: { id: 'acc-1' },
                data: {
                    deletedAt: expect.any(Date),
                },
            })

            expect(result).toEqual({ deleted: true })
        })

        it('throws if account has balance', async () => {
            jest.spyOn(mockPrisma.account, 'findUnique').mockResolvedValue({
                id: 'acc-1',
                userId: 'user-1',
                balance: 1000,
                deletedAt: null,
            })

            await expect(deleteAccount(mockPrisma, 'user-1', 'acc-1')).rejects.toThrow(
                'Account balance must be zero before closing',
            )

            expect(mockPrisma.account.update).not.toHaveBeenCalled()
        })
    })
})