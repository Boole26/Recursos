import { updateProfileSchema, type Lang, type UserDto } from '@app/shared';
import { useState } from 'react';
import { patch } from '../../../../core/api/client';
import { useI18n } from '../../../../core/i18n/i18n';
import { useSession } from '../../../../core/session/session';
import { Alert } from '../../../../shared/components/alert/alert';
import { Button } from '../../../../shared/components/button/button';
import { SelectField, TextField } from '../../../../shared/components/field/field';
import { useForm } from '../../../../shared/forms/use-form';
import { usePageTitle } from '../../../../shared/hooks/use-page-title';

export function ProfileSettingsPage() {
  const { t } = useI18n();
  const { me, refresh } = useSession();
  const [saved, setSaved] = useState(false);
  usePageTitle(t.settings.profile.title);

  const form = useForm<{ name: string; locale: Lang }>(
    updateProfileSchema,
    { name: me?.user.name ?? '', locale: me?.user.locale ?? 'es' },
    async (v) => {
      setSaved(false);
      await patch<UserDto>('/me', v);
      await refresh();
      setSaved(true);
    },
  );

  if (!me) return null;

  return (
    <div className="page">
      <div className="page__head">
        <h1 className="t-h1">{t.settings.profile.title}</h1>
        <p className="t-muted">{t.settings.profile.subtitle}</p>
      </div>
      <form className="card" onSubmit={form.onSubmit} noValidate>
        {form.formError && <Alert tone="danger">{form.formError}</Alert>}
        {saved && <Alert tone="success">{t.common.saved}</Alert>}
        <TextField
          label={t.fields.name}
          value={form.values.name}
          onChange={(e) => form.set('name', e.target.value)}
          error={form.fieldErrors.name}
          autoComplete="name"
        />
        <TextField
          label={t.fields.email}
          value={me.user.email}
          readOnly
          hint={t.settings.profile.emailNote}
        />
        <SelectField
          label={t.common.language}
          value={form.values.locale}
          onChange={(e) => form.set('locale', e.target.value as Lang)}
          options={[
            { value: 'es', label: t.common.languages.es },
            { value: 'en', label: t.common.languages.en },
          ]}
        />
        <div className="card__actions">
          <Button type="submit" loading={form.submitting}>
            {form.submitting ? t.common.saving : t.common.save}
          </Button>
        </div>
      </form>
    </div>
  );
}
