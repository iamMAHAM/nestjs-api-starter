/**
 * Local demo data — run with `bun run db:seed` (also run by `prisma migrate
 * reset`). Users go through Better Auth so passwords are hashed exactly as the
 * sign-up route hashes them. Safe to run twice: existing emails are skipped.
 */
import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { createAuth } from '../src/auth/auth.config.js';
import { validateEnv } from '../src/env.js';
import { PrismaClient } from '../src/generated/prisma/client.js';

const DEMO_PASSWORD = 'demo-password-change-me';

const DEMO_USERS = [
	{ email: 'ada@example.com', name: 'Ada Lovelace' },
	{ email: 'alan@example.com', name: 'Alan Turing' },
	{ email: 'grace@example.com', name: 'Grace Hopper' },
] as const;

const env = validateEnv(process.env);
if (env.NODE_ENV === 'production') {
	throw new Error('Refusing to seed demo users with NODE_ENV=production.');
}

const auth = createAuth(env);
const prisma = new PrismaClient({
	adapter: new PrismaPg({ connectionString: env.DATABASE_URL }),
});

try {
	for (const user of DEMO_USERS) {
		const exists = await prisma.user.findUnique({
			where: { email: user.email },
			select: { id: true },
		});
		if (exists) {
			console.log(`skip    ${user.email} (already there)`);
			continue;
		}
		await auth.api.signUpEmail({
			body: { ...user, password: DEMO_PASSWORD },
		});
		console.log(`created ${user.email}`);
	}
	console.log(`Demo password for every user: ${DEMO_PASSWORD}`);
} finally {
	await prisma.$disconnect();
}
// Better Auth keeps its own pool open; nothing else is left to wait for.
process.exit(0);
