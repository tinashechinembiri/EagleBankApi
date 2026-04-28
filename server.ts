import Fastify from 'fastify';
import fastifyJwt from '@fastify/jwt';
import { authenticate } from './src/common/auth';
import prismaPlugin from './src/prisma/prisma.js';
import userRoutes from './src/modules/user/user.routes.js';
import loginRoute from './src/modules/login/login.route.js';
import transactionRoutes from './src/modules/transaction/transaction.routes.js';
import accountRoutes from './src/modules/account/account.routes.js';
import 'dotenv/config';
import rateLimit from '@fastify/rate-limit';
import helmet from '@fastify/helmet';
import { storage } from './src/common/logger.js';

const fastify = Fastify({ logger: true });

await fastify.register(prismaPlugin);

fastify.get('/health', async () => {
  return { status: 'ok' };
});

fastify.addHook('onRequest', (request, _reply, done) => {
  storage.run(request.log, done);
});

fastify.register(rateLimit, {
  max: 100,
  timeWindow: '1 minute',
});

fastify.register(fastifyJwt, {
  secret: process.env.JWT_SECRET as string,
});
await fastify.register(helmet, {
  global: true,
});

fastify.decorate('authenticate', authenticate);

await fastify.register(loginRoute, { prefix: '/v1/login' });
await fastify.register(userRoutes, { prefix: '/v1/user' });
await fastify.register(accountRoutes, { prefix: '/v1/accounts' });
await fastify.register(transactionRoutes, { prefix: '/v1/accounts' });

const start = async () => {
  try {
    const port = 3000;
    await fastify.listen({ port });
    fastify.log.info(`server listening on ${port}`);
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};

start();
