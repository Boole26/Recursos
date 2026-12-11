// Teléfonos en un solo formato: E.164 (+14045550199). Así "(404) 555-0199", "404 555 0199"
// y "+1 404-555-0199" son la misma persona, y WhatsApp y llamadas usan el número correcto.
// Un número sin código de país se interpreta con el país del negocio.
import { parsePhoneNumberFromString } from 'libphonenumber-js/min';
import type { Country } from '../constants';

/** E.164 o null si no es un número posible. */
export function normalizePhone(raw: string, defaultCountry: Country): string | null {
  const parsed = parsePhoneNumberFromString(raw.trim(), defaultCountry);
  return parsed?.isPossible() ? parsed.number : null;
}

/**
 * Para mostrar: formato nacional si el número es del país del negocio, internacional si no.
 * Si no se puede leer, se devuelve tal cual.
 */
export function formatPhone(e164: string, businessCountry: Country): string {
  const parsed = parsePhoneNumberFromString(e164);
  if (!parsed) return e164;
  return parsed.country === businessCountry
    ? parsed.formatNational()
    : parsed.formatInternational();
}
