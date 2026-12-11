// Datos de prueba para DESARROLLO LOCAL: una persona verificada y un negocio.
// Nunca contra staging ni producción (se niega si la base no es local).
//   pnpm db:seed   →  entra con demo@example.test / Demo2026!
import { eq } from 'drizzle-orm';
import { openDb } from '../../src/db/client';
import { users } from '../../src/db/schema';
import { createMailer } from '../../src/integrations/email';
import { createAuth } from '../../src/modules/auth/auth.config';
import { createBusiness } from '../../src/modules/businesses/businesses.service';

const url = process.env.DATABASE_URL ?? 'postgres://app:app@localhost:5432/app_dev';
if (!['localhost', '127.0.0.1'].includes(new URL(url).hostname)) {
  console.error('El seed de desarrollo solo corre contra una base local.');
  process.exit(1);
}

const EMAIL = 'demo@example.test';
const PASSWORD = 'Demo2026!';

const { db, close } = openDb(url);
try {
  const [existing] = await db.select().from(users).where(eq(users.email, EMAIL));
  if (existing) {
    console.info(`Ya existe ${EMAIL}; no hago nada.`);
  } else {
    const config = {
      environment: 'local' as const,
      appUrl: 'http://localhost:5173',
      authSecret: 'seed-local-0123456789abcdef0123456789abcdef',
      email: { transport: 'memory' as const, from: 'x <x@x.test>', replyTo: 'x@x.test' },
      version: 'seed',
    };
    const auth = createAuth({ db, config, mailer: createMailer(config.email) });
    const { user } = await auth.api.signUpEmail({
      body: { name: 'Lupita Demo', email: EMAIL, password: PASSWORD, locale: 'es' },
    });
    await db.update(users).set({ emailVerified: true }).where(eq(users.id, user.id));
    await createBusiness(db, user.id, { name: 'Tacos Lupita (demo)' });
    console.info(`Listo: ${EMAIL} / ${PASSWORD} con el negocio "Tacos Lupita (demo)".`);
  }
} finally {
  await close();
}
