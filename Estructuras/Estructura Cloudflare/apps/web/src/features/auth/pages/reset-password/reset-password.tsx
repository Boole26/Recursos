import { resetPasswordSchema } from '@app/shared';
import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { authClient } from '../../../../core/api/auth-client';
import { useI18n } from '../../../../core/i18n/i18n';
import { paths } from '../../../../app/router/routes';
import { Alert } from '../../../../shared/components/alert/alert';
import { Button } from '../../../../shared/components/button/button';
import { TextField } from '../../../../shared/components/field/field';
import { useForm } from '../../../../shared/forms/use-form';
import { usePageTitle } from '../../../../shared/hooks/use-page-title';
import { authErrorMessage } from '../../auth-errors';

export function ResetPasswordPage() {
  const { t, errors } = useI18n();
  const [params] = useSearchParams();
  const token = params.get('token');
  const [done, setDone] = useState(false);
  usePageTitle(t.auth.reset.title);

  const form = useForm<{ password: string }>(
    resetPasswordSchema,
    { password: '' },
    async (v, f) => {
      const { error } = await authClient.resetPassword({
        newPassword: v.password,
        token: token ?? '',
      });
      if (error) f.setFormError(authErrorMessage(error, t, errors));
      else setDone(true);
    },
  );

  if (!token || params.get('error')) {
    return (
      <div className="auth-form">
        <h1 className="t-h1">{t.auth.reset.title}</h1>
        <Alert tone="danger">{t.auth.reset.invalid}</Alert>
        <Button to={paths.forgotPassword} variant="secondary" block>
          {t.auth.forgot.submit}
        </Button>
      </div>
    );
  }

  return (
    <form className="auth-form" onSubmit={form.onSubmit} noValidate>
      <div className="auth-form__head">
        <h1 className="t-h1">{t.auth.reset.title}</h1>
      </div>
      {done ? (
        <>
          <Alert tone="success">{t.auth.reset.done}</Alert>
          <Button to={paths.login} variant="accent" size="lg" block>
            {t.auth.login.submit}
          </Button>
        </>
      ) : (
        <>
          {form.formError && <Alert tone="danger">{form.formError}</Alert>}
          <TextField
            label={t.fields.newPassword}
            type="password"
            autoComplete="new-password"
            value={form.values.password}
            onChange={(e) => form.set('password', e.target.value)}
            error={form.fieldErrors.password}
            hint={t.fields.passwordHint}
            autoFocus
          />
          <Button type="submit" variant="accent" size="lg" block loading={form.submitting}>
            {t.auth.reset.submit}
          </Button>
          <p className="auth-form__foot">
            <Link to={paths.login}>{t.common.back}</Link>
          </p>
        </>
      )}
    </form>
  );
}
