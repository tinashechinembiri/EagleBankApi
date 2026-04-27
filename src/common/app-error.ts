export class AppError extends Error {
    statusCode: number

    constructor(message = "Internal server error", statusCode = 500) {

        super(message)

        this.statusCode = statusCode

        Error.captureStackTrace(this, this.constructor)

    }
}

export const BadRequest = (msg: string) => new AppError(msg, 400);
export const Forbidden = (msg = 'Forbidden') => new AppError(msg, 403)
export const Unauthorized = (msg = 'Unauthorized') => new AppError(msg, 401)

export const NotFound = (msg = 'Not found') => new AppError(msg, 404)