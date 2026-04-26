import Fastify from 'fastify'
import fastifyJwt from '@fastify/jwt'
import { authenticate } from './src/common/auth';
import prismaPlugin from './src/prisma/prisma.js'
import userRoutes from './src/routes/user-routes.js';
import authRoutes from './src/routes/login-routes.js';
const fastify = Fastify({ logger: true });

await fastify.register(prismaPlugin)

fastify.get('/', async (request, reply) => {
    return { message: 'API is running' }
})


fastify.register(fastifyJwt, {
    secret: 'supersecretkey' // use env var in real apps
})

fastify.decorate("authenticate", authenticate)

await fastify.register(userRoutes)
await fastify.register(authRoutes)

const start = async () => {
    try {
        const port = 3000;
        await fastify.listen({ port })
        fastify.log.info(`server listening on ${port}`);
    } catch (err) {
        fastify.log.error(err)
        process.exit(1)
    }
}

start()

