import {
    createAccountController,
    listAccountController,
    getAccountController,
    updateAccountController,
    deleteAccountController,
} from "./account.controller.js";

import * as accountService from "./account.service.js";

const mockPrisma = {};

const mockReply = () => ({
    code: jest.fn().mockReturnThis(),
    send: jest.fn().mockReturnThis(),
}) as any;

const mockRequest = (overrides = {}) =>
    ({
        body: {},
        params: {},
        user: {
            id: "user-1",
        },
        server: {
            prisma: mockPrisma,
        },
        ...overrides,
    }) as any;

describe("account controllers", () => {
    beforeEach(() => {
        jest.restoreAllMocks();
        jest.clearAllMocks();
    });

    describe("createAccountController", () => {
        it("should create an account", async () => {
            const body = {
                name: "eagleBank",
                balance: 100,
            };

            const result = {
                id: "account-1",
                ...body,
            };

            const createAccountSpy = jest
                .spyOn(accountService, "createAccount")
                .mockResolvedValue(result as any);

            const request = mockRequest({ body });
            const reply = mockReply();

            await createAccountController(request, reply);

            expect(createAccountSpy).toHaveBeenCalledWith(
                mockPrisma,
                body,
                "user-1"
            );

            expect(reply.code).toHaveBeenCalledWith(201);
            expect(reply.send).toHaveBeenCalledWith(result);
        });
    });

    describe("listAccountController", () => {
        it("should list all user accounts", async () => {
            const result = [
                {
                    id: "account-1",
                    name: "eagleBank",
                },
            ];

            const listUserBankAccountsSpy = jest
                .spyOn(accountService, "listUserBankAccounts")
                .mockResolvedValue(result as any);

            const request = mockRequest();
            const reply = mockReply();

            await listAccountController(request, reply);

            expect(listUserBankAccountsSpy).toHaveBeenCalledWith(
                mockPrisma,
                "user-1"
            );

            expect(reply.code).toHaveBeenCalledWith(200);
            expect(reply.send).toHaveBeenCalledWith(result);
        });
    });

    describe("getAccountController", () => {
        it("should get a single account by id", async () => {
            const result = {
                id: "account-1",
                name: "eagleBank",
            };

            const getAccountSpy = jest
                .spyOn(accountService, "getAccount")
                .mockResolvedValue(result as any);

            const request = mockRequest({
                params: {
                    accountId: "account-1",
                },
            });

            const reply = mockReply();

            await getAccountController(request, reply);

            expect(getAccountSpy).toHaveBeenCalledWith(
                mockPrisma,
                "user-1",
                "account-1"
            );

            expect(reply.code).toHaveBeenCalledWith(200);
            expect(reply.send).toHaveBeenCalledWith(result);
        });
    });

    describe("updateAccountController", () => {
        it("should update account", async () => {
            const result = {
                id: "account-1",
                name: "Updated eagleBank",
            };

            const updateAccountSpy = jest
                .spyOn(accountService, "updateAccount")
                .mockResolvedValue(result as any);

            const request = mockRequest({
                params: {
                    accountId: "account-1",
                },
                body: {
                    name: "Updated eagleBank",
                },
            });

            const reply = mockReply();

            await updateAccountController(request, reply);

            expect(updateAccountSpy).toHaveBeenCalledWith(
                mockPrisma,
                "user-1",
                "Updated eagleBank",
                "account-1"
            );

            expect(reply.code).toHaveBeenCalledWith(200);
            expect(reply.send).toHaveBeenCalledWith(result);
        });
    });

    describe("deleteAccountController", () => {
        it("should delete account", async () => {
            const result = {
                deleted: true,
            };

            const deleteAccountSpy = jest
                .spyOn(accountService, "deleteAccount")
                .mockResolvedValue(result as any);

            const request = mockRequest({
                params: {
                    accountId: "account-1",
                },
            });

            const reply = mockReply();

            await deleteAccountController(request, reply);

            expect(deleteAccountSpy).toHaveBeenCalledWith(
                mockPrisma,
                "user-1",
                "account-1"
            );

            expect(reply.code).toHaveBeenCalledWith(204);
            expect(reply.send).toHaveBeenCalledWith(result);
        });
    });
});