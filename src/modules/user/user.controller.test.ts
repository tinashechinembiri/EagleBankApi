import {
    createUserController,
    getUserController,
    updateUserController,
    deleteUserController,
} from "./user.controller.js";

import * as userService from "./user.service.js";

const mockPrisma = {};

const mockReply = () =>
    ({
        code: jest.fn().mockReturnThis(),
        send: jest.fn().mockReturnThis(),
    }) as any;

const mockRequest = (overrides = {}) =>
    ({
        body: {},
        params: {},
        user: {
            id: "auth-user-1",
        },
        server: {
            prisma: mockPrisma,
        },
        ...overrides,
    }) as any;

describe("user controllers", () => {
    beforeEach(() => {
        jest.restoreAllMocks();
        jest.clearAllMocks();
    });

    describe("createUserController", () => {
        it("should create user and return 201", async () => {
            const body = {
                email: "test@example.com",
                name: "Test User",
            };

            const result = {
                id: "user-1",
                ...body,
            };

            const createUserSpy = jest
                .spyOn(userService, "createUser")
                .mockResolvedValue(result as any);

            const request = mockRequest({ body });
            const reply = mockReply();

            await createUserController(request, reply);

            expect(createUserSpy).toHaveBeenCalledWith(mockPrisma, body);
            expect(reply.code).toHaveBeenCalledWith(201);
            expect(reply.send).toHaveBeenCalledWith(result);
        });
    });

    describe("getUserController", () => {
        it("should get user and return 200", async () => {
            const result = {
                id: "user-1",
                email: "test@example.com",
                name: "Test User",
            };

            const getUserSpy = jest
                .spyOn(userService, "getUser")
                .mockResolvedValue(result as any);

            const request = mockRequest({
                params: {
                    id: "user-1",
                },
            });

            const reply = mockReply();

            await getUserController(request, reply);

            expect(getUserSpy).toHaveBeenCalledWith(
                mockPrisma,
                "user-1",
                "auth-user-1"
            );

            expect(reply.code).toHaveBeenCalledWith(200);
            expect(reply.send).toHaveBeenCalledWith(result);
        });
    });

    describe("updateUserController", () => {
        it("should check user exists, update user and return 200", async () => {
            const body = {
                name: "Updated User",
            };

            const result = {
                id: "user-1",
                email: "test@example.com",
                name: "Updated User",
            };

            const checkIfUserExistSpy = jest
                .spyOn(userService, "checkIfUserExist")
                .mockResolvedValue(undefined as any);

            const updateUserSpy = jest
                .spyOn(userService, "updateUser")
                .mockResolvedValue(result as any);

            const request = mockRequest({
                body,
                params: {
                    id: "user-1",
                },
            });

            const reply = mockReply();

            await updateUserController(request, reply);

            expect(checkIfUserExistSpy).toHaveBeenCalledWith(
                mockPrisma,
                "user-1",
                "auth-user-1"
            );

            expect(updateUserSpy).toHaveBeenCalledWith(
                mockPrisma,
                "user-1",
                body
            );

            expect(reply.code).toHaveBeenCalledWith(200);
            expect(reply.send).toHaveBeenCalledWith(result);
        });

        it("should not update user if checkIfUserExist throws", async () => {
            const error = {
                code: 403,
                message: "Forbidden",
            };

            const checkIfUserExistSpy = jest
                .spyOn(userService, "checkIfUserExist")
                .mockRejectedValue(error);

            const updateUserSpy = jest.spyOn(userService, "updateUser");

            const request = mockRequest({
                body: {
                    name: "Updated User",
                },
                params: {
                    id: "user-1",
                },
            });

            const reply = mockReply();

            await updateUserController(request, reply);

            expect(checkIfUserExistSpy).toHaveBeenCalledWith(
                mockPrisma,
                "user-1",
                "auth-user-1"
            );

            expect(updateUserSpy).not.toHaveBeenCalled();
            expect(reply.code).toHaveBeenCalledWith(403);
            expect(reply.send).toHaveBeenCalledWith("Forbidden");
        });
    });

    describe("deleteUserController", () => {
        it("should check user exists, delete user and return 204", async () => {
            const result = {
                deleted: true,
            };

            const checkIfUserExistSpy = jest
                .spyOn(userService, "checkIfUserExist")
                .mockResolvedValue(undefined as any);

            const deleteUserSpy = jest
                .spyOn(userService, "deleteUser")
                .mockResolvedValue(result as any);

            const request = mockRequest({
                params: {
                    id: "user-1",
                },
            });

            const reply = mockReply();

            await deleteUserController(request, reply);

            expect(checkIfUserExistSpy).toHaveBeenCalledWith(
                mockPrisma,
                "user-1",
                "auth-user-1"
            );

            expect(deleteUserSpy).toHaveBeenCalledWith(mockPrisma, "user-1");

            expect(reply.code).toHaveBeenCalledWith(204);
            expect(reply.send).toHaveBeenCalledWith(result);
        });

        it("should not delete user if checkIfUserExist throws", async () => {
            const error = {
                code: 403,
                message: "Forbidden",
            };

            const checkIfUserExistSpy = jest
                .spyOn(userService, "checkIfUserExist")
                .mockRejectedValue(error);

            const deleteUserSpy = jest.spyOn(userService, "deleteUser");

            const request = mockRequest({
                params: {
                    id: "user-1",
                },
            });

            const reply = mockReply();

            await deleteUserController(request, reply);

            expect(checkIfUserExistSpy).toHaveBeenCalledWith(
                mockPrisma,
                "user-1",
                "auth-user-1"
            );

            expect(deleteUserSpy).not.toHaveBeenCalled();
            expect(reply.code).toHaveBeenCalledWith(403);
            expect(reply.send).toHaveBeenCalledWith("Forbidden");
        });
    });
});