# EagleBankApi

A Node, prisma and Fastify banking api supporting users, accounts, and transactions

## Setup

### 1. install dependencies

```bash
    npm i
```

### 2.Setup enviroment

create .env

```bash
    DATABASE_URL="file:./dev.db"
    JWT_SECRET="your-secret"
```

### 3.Run prisma

```bash
   npm run db:generate
   npm run db:push
```

reset db and build new migration

```bash
   npm run db:reset
   npm run db:local
```

run a db visual

```bash
   npm run db:studio
```

### 4.Start server

```bash
   npm run dev
```

### 5.run unit test

```bash
   npm run test:unit
```

### 6.Authentication

- JWT-based authentication
- Protected routes require Authorization: Bearer <token>
