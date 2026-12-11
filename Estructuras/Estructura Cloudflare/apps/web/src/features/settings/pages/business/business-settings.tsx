import {
  COUNTRIES,
  MANAGER_ROLES,
  type Country,
  TIMEZONES,
  updateBusinessSchema,
  type BusinessDto,
  type Lang,
} from '@app/shared';
import { useState } from 'react';
import { patch } from '../../../../core/api/client';
import { useI18n } from '../../../../core/i18n/i18n';
import { useSession } from '../../../../core/session/session';
import { Alert } from '../../../../shared/components/alert/alert';
import { Button } from '../../../../shared/components/button/button';
import { SelectField, TextField } from '../../../../shared/components/field/field';
import { useForm } from '../../../../shared/forms/use-form';
import { usePageTitle } from '../../../../shared/hooks/use-page-title';
import { timezoneOptions } from '../../../onboarding/pages/create-business/create-business';

type Values = { name: string; language: Lang; country: Country; timezone: string };

export function BusinessSettingsPage() {
  const { t, countries } = useI18n();
  const { active, refresh } = useSession();
  const [saved, setSaved] = useState(false);
  usePageTitle(t.settings.business.title);

  const canManage = !!active && MANAGER_ROLES.includes(active.role);
  const b = active?.business;
  const form = useForm<Values>(
    updateBusinessSchema,
    {
      name: b?.name ?? '',
      language: b?.language ?? 'es',
      country: b?.country ?? 'US',
      timezone: b?.timezone ?? TIMEZONES[0],
    },
    async (v) => {
      setSaved(false);
      await patch<BusinessDto>('/businesses/current', v);
      await refresh();
      setSaved(true);
    },
  );

  if (!active) return null;

  return (
    <div className="page">
      <div className="page__head">
        <h1 className="t-h1">{t.settings.business.title}</h1>
        <p className="t-muted">{t.settings.business.subtitle}</p>
      </div>
      <form className="card" onSubmit={form.onSubmit} noValidate>
        {!canManage && <Alert tone="info">{t.settings.business.readOnly}</Alert>}
        {form.formError && <Alert tone="danger">{form.formError}</Alert>}
        {saved && <Alert tone="success">{t.common.saved}</Alert>}
        <fieldset
          disabled={!canManage}
          style={{ border: 0, padding: 0, margin: 0, display: 'grid', gap: 16 }}
        >
          <TextField
            label={t.fields.businessName}
            value={form.values.name}
            onChange={(e) => form.set('name', e.target.value)}
            error={form.fieldErrors.name}
          />
          <SelectField
            label={t.fields.businessLanguage}
            value={form.values.language}
            onChange={(e) => form.set('language', e.target.value as Lang)}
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
            onChange={(e) => form.set('timezone', e.target.value)}
            options={timezoneOptions}
            error={form.fieldErrors.timezone}
          />
        </fieldset>
        {canManage && (
          <div className="card__actions">
            <Button type="submit" loading={form.submitting}>
              {form.submitting ? t.common.saving : t.common.save}
            </Button>
          </div>
        )}
      </form>
    </div>
  );
}
