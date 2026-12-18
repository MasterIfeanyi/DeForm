# DeForm setup

## Requirements

- Node.js 20 or later
- MongoDB Atlas or a MongoDB replica set (Prisma's MongoDB connector needs replica-set support for transactions)

## Run locally

1. Install dependencies with `npm install`.
2. Copy `.env.example` to `.env` and set `DATABASE_URL` to your MongoDB connection string. The database name must be included in the URL, for example:

   ```env
   DATABASE_URL="mongodb+srv://USER:PASSWORD@CLUSTER.mongodb.net/DEFORM?retryWrites=true&w=majority&authSource=admin"
   ```

   Use the Atlas **database user** credentials. URL-encode reserved characters in the username or password (for example, `@` becomes `%40`). Add your current IP address to the Atlas project IP access list.

3. Set `NEXTAUTH_SECRET` and the email/provider settings needed by the authentication methods you enable.
4. Push the schema to MongoDB with `npm run prisma:push`.
5. Generate the Prisma client with `npm run prisma:generate`.
6. Start the app with `npm run dev` and open `http://localhost:3000`.

MongoDB collections are created as the app writes data; relational SQL migrations are not used. For local MongoDB, configure a replica set before connecting Prisma.

## Useful commands

- `npm run prisma:push` — apply Prisma schema changes to MongoDB.
- `npm run prisma:generate` — regenerate the Prisma client after schema changes.
- `npm run prisma:studio` — inspect the configured database.
- `npm run build` — create a production build.
