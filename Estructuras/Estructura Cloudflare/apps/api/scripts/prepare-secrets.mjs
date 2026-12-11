// Prepara los secretos del Worker para `wrangler deploy --secrets-file` (lo usa deploy.yml).
// - RESEND_API_KEY: viene del secreto de GitHub del entorno; se sube en cada despliegue.
// - BETTER_AUTH_SECRET: se genera UNA sola vez, la primera vez que se despliega el entorno.
//   Después nunca se toca (cambiarlo cerraría la sesión de todo el mundo). Nadie lo ve.
// Uso: node scripts/prepare-secrets.mjs <staging|production> <archivo-salida>
import { execFileSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { writeFileSync } from 'node:fs';

const [env, out] = process.argv.slice(2);
if (!['staging', 'production'].includes(env) || !out) {
  console.error('Uso: node scripts/prepare-secrets.mjs <staging|production> <archivo-salida>');
  process.exit(1);
}

function existingSecretNames() {
  try {
    const raw = execFileSync(
      'npx',
      ['wrangler', 'secret', 'list', '--env', env, '--format', 'json'],
      {
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'ignore'],
      },
    );
    return JSON.parse(raw.slice(raw.indexOf('['))).map((s) => s.name);
  } catch {
    return []; // el Worker todavía no existe: primer despliegue
  }
}

const names = existingSecretNames();
const secrets = {};

if (!names.includes('BETTER_AUTH_SECRET')) {
  secrets.BETTER_AUTH_SECRET = randomBytes(48).toString('base64url');
  console.info('BETTER_AUTH_SECRET: no existe; se genera uno nuevo para este entorno.');
} else {
  console.info('BETTER_AUTH_SECRET: ya existe; no se cambia.');
}

if (process.env.RESEND_API_KEY) {
  secrets.RESEND_API_KEY = process.env.RESEND_API_KEY;
  console.info('RESEND_API_KEY: se actualiza desde GitHub.');
} else if (!names.includes('RESEND_API_KEY')) {
  console.error('Falta RESEND_API_KEY en los secretos del entorno de GitHub.');
  process.exit(1);
}

for (const value of Object.values(secrets)) console.info(`::add-mask::${value}`);
writeFileSync(out, JSON.stringify(secrets), { mode: 0o600 });
