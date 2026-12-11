import { forgotPasswordSchema } from '@app/shared';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { authClient } from '../../../../core/api/auth-client';
import { useI18n } from '../../../../core/i18n/i18n';
import { paths } from '../../../../app/router/routes';
import { Alert } from '../../../../shared/components/alert/alert';
import { Button } from '../../../../shared/components/button/button';
import { TextField } from '../../../../shared/components/field/field';
import { useForm } from '../../../../shared/forms/use-form';
import { usePageTitle } from '../../../../shared/hooks/use-page-title';
import { authErrorMessage } from '../../auth-errors';

export function ForgotPasswordPage() {
  const { t, errors } = useI18n();
  const [sent, setSent] = useState(false);
  usePageTitle(t.auth.forgot.title);

  const form = useForm<{ email: string }>(forgotPasswordSchema, { email: '' }, async (v, f) => {
    const { error } = await authClient.requestPasswordReset({
      email: v.email,
      redirectTo: `${window.location.origin}${paths.resetPassword}`,
    });
    if (error) f.setFormError(authErrorMessage(error, t, errors));
    else setSent(true);
  });

  return (
    <form className="auth-form" onSubmit={form.onSubmit} noValidate>
      <div className="auth-form__head">
        <h1 className="t-h1">{t.auth.forgot.title}</h1>
        <p className="t-muted">{t.auth.forgot.subtitle}</p>
      </div>
      {sent ? (
        <Alert tone="success">{t.auth.forgot.sent}</Alert>
      ) : (
        <>
          {form.formError && <Alert tone="danger">{form.formError}</Alert>}
          <TextField
            label={t.fields.email}
            type="email"
            autoComplete="email"
            value={form.values.email}
            onChange={(e) => form.set('email', e.target.value)}
            error={form.fieldErrors.email}
            autoFocus
          />
          <Button type="submit" variant="accent" size="lg" block loading={form.submitting}>
            {t.auth.forgot.submit}
          </Button>
        </>
      )}
      <p className="auth-form__foot">
        <Link to={paths.login}>{t.common.back}</Link>
      </p>
    </form>
  );
}
