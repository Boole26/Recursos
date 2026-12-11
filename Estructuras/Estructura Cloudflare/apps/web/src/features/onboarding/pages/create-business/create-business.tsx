import {
  COUNTRIES,
  createBusinessSchema,
  type Country,
  TIMEZONES,
  type CreateBusinessInput,
  type CreateBusinessResultDto,
} from '@app/shared';
import { useNavigate } from 'react-router-dom';
import { post } from '../../../../core/api/client';
import { useI18n } from '../../../../core/i18n/i18n';
import { useSession } from '../../../../core/session/session';
import { paths } from '../../../../app/router/routes';
import { Alert } from '../../../../shared/components/alert/alert';
import { Button } from '../../../../shared/components/button/button';
import { SelectField, TextField } from '../../../../shared/components/field/field';
import { useForm } from '../../../../shared/forms/use-form';
import { usePageTitle } from '../../../../shared/hooks/use-page-title';

export const timezoneOptions = TIMEZONES.map((tz) => ({ value: tz, label: tz.replace(/_/g, ' ') }));

export function CreateBusinessPage() {
  const { t, lang, countries } = useI18n();
  const { replaceMe, selectBusiness, me } = useSession();
  const navigate = useNavigate();
  usePageTitle(t.onboarding.title);

  const isFirstBusiness = !!me && me.memberships.length === 0;
  const guessTz = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const form = useForm<Required<CreateBusinessInput>>(
    createBusinessSchema,
    {
      name: '',
      language: lang,
      country:
        guessTz.startsWith('America/Mexico') ||
        ['America/Monterrey', 'America/Tijuana', 'America/Cancun'].includes(guessTz)
          ? 'MX'
          : 'US',
      timezone: (TIMEZONES as readonly string[]).includes(guessTz)
        ? (guessTz as (typeof TIMEZONES)[number])
        : 'America/New_York',
    },
    async (v) => {
      // Una sola llamada: la API crea el negocio (y, si es el primero, guarda el idioma de la
      // cuenta) y devuelve "yo" ya actualizado. No hay un segundo paso que pueda fallar.
      const result = await post<CreateBusinessResultDto>('/businesses', v);
      replaceMe(result.me);
      selectBusiness(result.membership.business.id);
      navigate(paths.home, { replace: true });
    },
  );

  return (
    <form className="auth-form" onSubmit={form.onSubmit} noValidate>
      <div className="auth-form__head">
        {me && (
          <p className="t-overline" style={{ color: 'var(--coral-text)' }}>
            {t.home.greeting(me.user.name)}
          </p>
        )}
        <h1 className="t-h1">{t.onboarding.title}</h1>
        <p className="t-muted">{t.onboarding.subtitle}</p>
      </div>
      {form.formError && <Alert tone="danger">{form.formError}</Alert>}
      <div className="auth-form__fields">
        <TextField
          label={t.fields.businessName}
          value={form.values.name}
          onChange={(e) => form.set('name', e.target.value)}
          error={form.fieldErrors.name}
          autoComplete="organization"
          autoFocus
        />
        <SelectField
          label={t.fields.businessLanguage}
          value={form.values.language}
          onChange={(e) => form.set('language', e.target.value as 'es' | 'en')}
          hint={isFirstBusiness ? t.onboarding.languageHint : t.onboarding.businessLanguageHint}
          options={[
            { value: 'es', label: t.common.languages.es },
            { value: 'en', label: t.common.languages.en },
          ]}
        />
        <SelectField
          label={t.fields.country}
          value={form.values.country}
          onChange={(e) => form.set('country', e.target.value as Country)}
          options={COUNTRIES.map((c) => ({ value: c, label: countries[c] }))}
          hint={t.fields.countryHint}
        />
        <SelectField
          label={t.fields.timezone}
          value={form.values.timezone}
          onChange={(e) => form.set('timezone', e.target.value as (typeof TIMEZONES)[number])}
          options={timezoneOptions}
          error={form.fieldErrors.timezone}
        />
      </div>
      <Button type="submit" variant="accent" size="lg" block loading={form.submitting}>
        {t.onboarding.submit}
      </Button>
      {me && me.memberships.length > 0 && (
        <Button to={paths.home} variant="ghost" block>
          {t.common.cancel}
        </Button>
      )}
    </form>
  );
}
