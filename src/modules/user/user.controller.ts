import { FastifyRequest, FastifyReply } from "fastify";
import { UserCreate, UserUpdate } from "../../types/user-types.js";
import { checkIfUserExist, createUser, deleteUser, getUser, updateUser } from "./user.service.js";
import { Forbidden } from "../../common/app-error.js";

export const createUserController = async (request: FastifyRequest<{ Body: UserCreate }>,
    reply: FastifyReply) => {
    try {
        const body = request.body
        const fastify = request.server

        const result = await createUser(fastify.prisma, body);
        reply.code(201).send(result);

    } catch (error: any) {
        console.log("value ", error);
        reply.code(error.statusCode).send({ error: error.message })
    }

}

export const getUserController = async (request: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply) => {

    try {

        const user = request.user;
        const { id } = request.params
        const fastify = request.server
        const userId = user.id

        const result = await getUser(fastify.prisma, id, userId);

        reply.code(200).send(result);

    } catch (error: any) {

        reply.code(error.statusCode).send({ message: error.message })
    }
}

export const updateUserController = async (request: FastifyRequest<{ Body: UserUpdate, Params: { id: string } }>,
    reply: FastifyReply) => {

    try {
        const body = request.body
        const { prisma } = request.server
        const { id } = request.params
        const user = request.user;
        const authId = user.id


        await checkIfUserExist(prisma, id, authId);


        const result = await updateUser(prisma, id, body);

        reply.code(200).send(result);

    } catch (error: any) {
        reply.code(error.statusCode).send({ message: error.message })
    }

}
export const deleteUserController = async (request: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply) => {
    const { prisma } = request.server
    const { id } = request.params
    const user = request.user;
    const authId = user.id

    try {

        await checkIfUserExist(prisma, id, authId);
        const result = await deleteUser(prisma, id);
        reply.code(204).send(result);

    } catch (error: any) {

        reply.code(error.statusCode).send({ message: error.message })
    }

}