
import { Prisma, type PrismaClient } from '@prisma/client'
import type { UserCreate, UserUpdate } from '../../types/user-types.js';
import bcrypt from "bcrypt";
import { removeUndefined } from '../../common/common.js';
import { BadRequest, Forbidden, NotFound } from '../../common/app-error.js';


export const checkIfUserExist = async (prisma: PrismaClient, userId: string, authId: string): Promise<boolean> => {

    const user = await prisma.user.findUnique({
        where: {
            id: userId,
        }
    });

    if (!user || user.deletedAt) {
        throw NotFound("User not found")
    }

    if (authId !== userId) {
        throw Forbidden("Wrong user")
    }

    return true;
}

export const createUser = async (prisma: PrismaClient, user: UserCreate) => {

    try {
        const passwordHash = await bcrypt.hash(user.password!, 12);
        const userAddress = user.address;
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const { address, password, ...newUser } = user;

        const storedUser = await prisma.user.create({
            data: {
                ...newUser,
                passwordHash,
                address: {
                    create: userAddress
                }

            },
            include: {
                address: true
            }
        })

        return storedUser;

    } catch (error: any) {
        if (error instanceof Prisma.PrismaClientKnownRequestError &&
            error.code === "P2002") {
            throw BadRequest('User already exist')

        }
        throw BadRequest('testing');

    }

}

export const getUser = async (prisma: PrismaClient, id: string, userId: string) => {
    const user = await prisma.user.findUnique({
        where: {
            id,
        },
        select: {
            id: true,
            name: true,
            address: true,
            phoneNumber: true,
            email: true,
            createdTimestamp: true,
            updatedTimestamp: true,
            deletedAt: true
        }
    });

    if (!user || user.deletedAt) {
        throw NotFound("User not found")
    }

    if (user.id !== userId) {
        throw Forbidden("Wrong user")
    }
    return user;
}

export const updateUser = async (prisma: PrismaClient, userId: string, user: UserUpdate) => {
    const userAddress = user.address
    const { address, ...updateUserData } = user;

    const userData = removeUndefined(updateUserData);
    return prisma.user.update({
        where: { id: userId, deletedAt: null },
        data: {
            ...userData,
            ...(userAddress && {
                address: {
                    upsert: {
                        update: removeUndefined(userAddress),
                        create: userAddress
                    }
                }
            })
        },
        include: {
            address: true
        }
    })

}

export const deleteUser = async (prisma: PrismaClient, userId: string) => {
    return prisma.$transaction(async (tx) => {
        const activeAccountCount = await tx.account.count({
            where: {
                userId,
                deletedAt: null
            }
        })
        if (activeAccountCount > 0) {
            throw BadRequest("Cannot delete user with active accounts");
        }
        const result = await tx.user.updateMany({
            where: {
                id: userId,
                deletedAt: null
            }, data: {
                deletedAt: new Date()
            }
        })

        if (result?.count === 0) {

            throw NotFound('User not found');
        }

        return { deleted: true }
    })

}
