import {
    createTransactionController,
    listAccountTransactionController,
    getTransactionController,
} from "./transaction.controller.js"

import * as transactionService from "./transcation.service.js";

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
            id: "user-1",
        },
        server: {
            prisma: mockPrisma,
        },
        ...overrides,
    }) as any;

describe("transaction controllers", () => {
    beforeEach(() => {
        jest.restoreAllMocks();
        jest.clearAllMocks();
    });

    describe("createTransactionController", () => {
        it("should create a transaction and return 201", async () => {
            const body = {
                amount: 100,
                type: "DEPOSIT",
                description: "Salary",
            };

            const result = {
                id: "transaction-1",
                ...body,
            };

            const createTransactionSpy = jest
                .spyOn(transactionService, "createTransaction")
                .mockResolvedValue(result as any);

            const request = mockRequest({
                body,
                params: {
                    accountId: "account-1",
                },
            });

            const reply = mockReply();

            await createTransactionController(request, reply);

            expect(createTransactionSpy).toHaveBeenCalledWith(
                mockPrisma,
                body,
                "account-1",
                "user-1"
            );

            expect(reply.code).toHaveBeenCalledWith(201);
            expect(reply.send).toHaveBeenCalledWith(result);
        });
    });

    describe("listAccountTransactionController", () => {
        it("should list account transactions and return 200", async () => {
            const result = [
                {
                    id: "transaction-1",
                    amount: 100,
                    type: "DEPOSIT",
                },
            ];

            const listAccountTransactionsSpy = jest
                .spyOn(transactionService, "listAccountTransactions")
                .mockResolvedValue(result as any);

            const request = mockRequest({
                params: {
                    accountId: "account-1",
                },
            });

            const reply = mockReply();

            await listAccountTransactionController(request, reply);

            expect(listAccountTransactionsSpy).toHaveBeenCalledWith(
                mockPrisma,
                "account-1",
                "user-1"
            );

            expect(reply.code).toHaveBeenCalledWith(200);
            expect(reply.send).toHaveBeenCalledWith(result);
        });
    });

    describe("getTransactionController", () => {
        it("should get transaction by id and return 200", async () => {
            const result = {
                id: "transaction-1",
                accountId: "account-1",
                amount: 100,
                type: "DEPOSIT",
            };

            const getTransactionSpy = jest
                .spyOn(transactionService, "getTransaction")
                .mockResolvedValue(result as any);

            const request = mockRequest({
                params: {
                    accountId: "account-1",
                    transactionId: "transaction-1",
                },
            });

            const reply = mockReply();

            await getTransactionController(request, reply);

            expect(getTransactionSpy).toHaveBeenCalledWith(
                mockPrisma,
                "account-1",
                "user-1",
                "transaction-1"
            );

            expect(reply.code).toHaveBeenCalledWith(200);
            expect(reply.send).toHaveBeenCalledWith(result);
        });
    });
});