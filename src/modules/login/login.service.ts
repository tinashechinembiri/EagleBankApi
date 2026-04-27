import type { PrismaClient } from "@prisma/client";

import type { LoginInput } from "../../schema/login-schema.js";
import { NotFound, Unauthorized } from "../../common/app-error.js";
import bcrypt from "bcrypt";

export const loginService = async (user: LoginInput, prisma: PrismaClient) => {
    const loginUser = await prisma.user.findFirst({
        where: {
            email: user.email,
            deletedAt: null
        }
    })

    if (!loginUser) {
        throw NotFound("User not found")
    }

    const isMatch = await bcrypt.compare(user.password, loginUser.passwordHash);
    if (!isMatch) {
        throw Unauthorized();
    }

    return {
        email: loginUser.email,
        id: loginUser.id
    }

}