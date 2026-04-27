import { BadRequest, Forbidden, NotFound } from "../../common/app-error.js";
import { checkIfUserExist, createUser, deleteUser, getUser, updateUser } from "./user.service.js";

describe('user-service', () => {
    let mockPrisma: any;

    beforeEach(() => {
        mockPrisma = {
            user: {
                findUnique: jest.fn(),
                findMany: jest.fn(),
                create: jest.fn(),
                update: jest.fn(),
                updateMany: jest.fn()
            },
            $transaction: jest.fn(),
            account: {
                count: jest.fn(),
            },

        }

        jest.clearAllMocks();
        jest.restoreAllMocks();
    })
    describe('check user exist', () => {

        it('should return true if user exist', async () => {
            const findSpy = jest.spyOn(mockPrisma.user, 'findUnique');
            findSpy.mockResolvedValue({
                id: 'acc-1',
                userId: 'other-user',
                deletedAt: null,
            })

            await expect(checkIfUserExist(mockPrisma, 'user-1', 'user-1')).toBeTruthy()
        })

        it('should throw an error if user does not exist', async () => {
            const findSpy = jest.spyOn(mockPrisma.user, 'findUnique');
            findSpy.mockResolvedValue({
                id: 'acc-1',
                userId: 'other-user',
                deletedAt: new Date(),
            })

            await expect(checkIfUserExist(mockPrisma, 'user-1', 'user-1')).rejects.toThrow("User not found")
        })

        it('should throw an error if user does not exist', async () => {
            const findSpy = jest.spyOn(mockPrisma.user, 'findUnique');
            findSpy.mockResolvedValue({
                id: 'acc-1',
                userId: 'other-user',
                deletedAt: null,
            })

            await expect(checkIfUserExist(mockPrisma, 'user-1', 'user-2')).rejects.toThrow("Wrong user")
        })


    })

    describe("create User", () => {
        const user = {
            name: "test user",
            address: {
                id: "2854977f-c801-4f02-9560-d2e473e85e2e",
                userId: "809d1bac-5557-4096-94b1-0536c7effd1b",
                line1: "Flat 1",
                line2: null,
                line3: null,
                town: "Manchester",
                postcode: "M1 1AA",
                county: "UKV",
                deletedAt: null
            },
            phoneNumber: "07123456789",
            email: "test@test.com",
            password: "password"
        }
        it("should create user account", async () => {

            const createSpy = jest.spyOn(mockPrisma.user, 'create');

            createSpy.mockResolvedValue({
                ...user,
                id: "809d1bac-5557-4096-94b1-0536c7effd1b",
                createdTimestamp: "2026-04-27T09:45:08.964Z",
                updatedTimestamp: "2026-04-27T09:45:08.964Z",
                deletedAt: null,
                passwordHash: "passwordHash"
            })

            const result = await createUser(mockPrisma, user)
            console.log(createSpy.mock.calls[0][0])
            expect(createSpy).toHaveBeenCalledWith({
                data: expect.objectContaining({
                    name: 'test user',
                    phoneNumber: '07123456789',
                    email: 'test@test.com',
                    passwordHash: expect.any(String),
                    address: {
                        create: {
                            id: "2854977f-c801-4f02-9560-d2e473e85e2e",
                            userId: "809d1bac-5557-4096-94b1-0536c7effd1b",
                            line1: "Flat 1",
                            line2: null,
                            line3: null,
                            town: "Manchester",
                            postcode: "M1 1AA",
                            county: "UKV",
                            deletedAt: null
                        }
                    }
                },),
                include: { address: true }
            })

        })

        it("should throw an error if user already exist", async () => {
            const error = new Error('Something failed') as any;
            error.code = 'P2002';
            const createSpy = jest.spyOn(mockPrisma.user, 'create');
            createSpy.mockRejectedValue(error)
            await expect(createUser(mockPrisma, user)).rejects.toThrow("User already exist")
        })
    })


    describe('getUser', () => {
        const prisma = {
            user: {
                findUnique: jest.fn(),
            },
        } as any;

        beforeEach(() => {
            jest.clearAllMocks();
        });

        it('returns user when found and userId matches', async () => {
            const user = {
                id: 'user-1',
                name: 'Test User',
                address: {},
                phoneNumber: '+447700900001',
                email: 'test@example.com',
                createdTimestamp: new Date(),
                updatedTimestamp: new Date(),
                deletedAt: null,
            };

            prisma.user.findUnique.mockResolvedValue(user);

            await expect(getUser(prisma, 'user-1', 'user-1')).resolves.toEqual(user);

            expect(prisma.user.findUnique).toHaveBeenCalledWith({
                where: {
                    id: 'user-1',
                },
                select: {
                    id: true,
                    name: true,
                    address: true,
                    phoneNumber: true,
                    email: true,
                    createdTimestamp: true,
                    updatedTimestamp: true,
                    deletedAt: true,
                },
            });
        });

        it('throws NotFound when user does not exist', async () => {
            prisma.user.findUnique.mockResolvedValue(null);

            await expect(getUser(prisma, 'user-1', 'user-1')).rejects.toEqual(
                NotFound('User not found'),
            );
        });

        it('throws NotFound when user is soft deleted', async () => {
            prisma.user.findUnique.mockResolvedValue({
                id: 'user-1',
                deletedAt: new Date(),
            });

            await expect(getUser(prisma, 'user-1', 'user-1')).rejects.toEqual(
                NotFound('User not found'),
            );
        });


        it('throws Forbidden when logged-in user does not match requested user', async () => {
            prisma.user.findUnique.mockResolvedValue({
                id: 'user-1',
                deletedAt: null,
            });

            await expect(getUser(prisma, 'user-1', 'user-2')).rejects.toEqual(
                Forbidden('Wrong user'),
            );
        });
    });



    describe('updateUser', () => {

        it('updates user without address', async () => {
            const spy = jest.spyOn(mockPrisma.user, 'update');

            spy.mockResolvedValue({ id: 'user-1' });

            await updateUser(mockPrisma, 'user-1', {
                name: 'Updated Name',
            } as any);

            expect(spy).toHaveBeenCalledWith(
                expect.objectContaining({
                    where: { id: 'user-1', deletedAt: null },
                    data: expect.objectContaining({
                        name: 'Updated Name',
                    }),
                })
            );
        });

        it('updates user with address upsert', async () => {
            const spy = jest.spyOn(mockPrisma.user, 'update');

            spy.mockResolvedValue({ id: 'user-1' });

            await updateUser(mockPrisma, 'user-1', {
                address: {
                    line1: '10 Test Street',
                    line2: undefined,
                    town: 'London',
                    postcode: 'SW1A 1AA',
                    county: 'Greater London',
                },
            } as any);

            expect(spy).toHaveBeenCalledWith(
                expect.objectContaining({
                    data: expect.objectContaining({
                        address: {
                            upsert: {
                                update: expect.objectContaining({
                                    line1: '10 Test Street',
                                }),
                                create: expect.objectContaining({
                                    line1: '10 Test Street',
                                }),
                            },
                        },
                    }),
                })
            );
        });
    });


    describe('deleteUser', () => {
        let mockPrisma: any;

        beforeEach(() => {
            mockPrisma = {
                $transaction: jest.fn(),
                account: {
                    count: jest.fn(),
                },
                user: {
                    updateMany: jest.fn(),
                },
            };

            // simulate prisma transaction
            mockPrisma.$transaction.mockImplementation(async (cb: any) => cb(mockPrisma));
        });



        it('soft deletes user when no active accounts', async () => {
            const countSpy = jest.spyOn(mockPrisma.account, 'count');
            const updateSpy = jest.spyOn(mockPrisma.user, 'updateMany');

            countSpy.mockResolvedValue(0);
            updateSpy.mockResolvedValue({ count: 1 });

            await expect(deleteUser(mockPrisma, 'user-1')).resolves.toEqual({
                deleted: true,
            });

            expect(countSpy).toHaveBeenCalledWith({
                where: { userId: 'user-1', deletedAt: null },
            });

            expect(updateSpy).toHaveBeenCalledWith({
                where: { id: 'user-1', deletedAt: null },
                data: { deletedAt: expect.any(Date) },
            });
        });

        it('throws BadRequest when user has active accounts', async () => {
            const countSpy = jest.spyOn(mockPrisma.account, 'count');

            countSpy.mockResolvedValue(2);

            await expect(deleteUser(mockPrisma, 'user-1')).rejects.toEqual(
                BadRequest('Cannot delete user with active accounts')
            );

            expect(mockPrisma.user.updateMany).not.toHaveBeenCalled();
        });

        it('propagates error when account.count fails', async () => {
            const countSpy = jest.spyOn(mockPrisma.account, 'count');

            countSpy.mockRejectedValue(new Error('DB error'));

            await expect(deleteUser(mockPrisma, 'user-1')).rejects.toThrow('DB error');

            expect(mockPrisma.user.updateMany).not.toHaveBeenCalled();
        });

        it('propagates error when updateMany fails', async () => {
            const countSpy = jest.spyOn(mockPrisma.account, 'count');
            const updateSpy = jest.spyOn(mockPrisma.user, 'updateMany');

            countSpy.mockResolvedValue(0);
            updateSpy.mockRejectedValue(new Error('Update failed'));

            await expect(deleteUser(mockPrisma, 'user-1')).rejects.toThrow('Update failed');
        });
    });
})