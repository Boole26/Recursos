import { signInSchema, type SignInInput } from '@app/shared';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { authClient } from '../../../../core/api/auth-client';
import { useI18n } from '../../../../core/i18n/i18n';
import { useSession } from '../../../../core/session/session';
import { paths, safeNext } from '../../../../app/router/routes';
import { Alert } from '../../../../shared/components/alert/alert';
import { Button } from '../../../../shared/components/button/button';
import { TextField } from '../../../../shared/components/field/field';
import { useForm } from '../../../../shared/forms/use-form';
import { usePageTitle } from '../../../../shared/hooks/use-page-title';
import { authErrorMessage } from '../../auth-errors';

export function LoginPage() {
  const { t, errors } = useI18n();
  const { refresh } = useSession();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const next = safeNext(params.get('next'));
  usePageTitle(t.auth.login.title);

  const form = useForm<SignInInput>(
    signInSchema,
    { email: params.get('email') ?? '', password: '' },
    async (v, f) => {
      const { error } = await authClient.signIn.email({ email: v.email, password: v.password });
      if (error) {
        f.setFormError(authErrorMessage(error, t, errors));
        return;
      }
      await refresh();
      navigate(next, { replace: true });
    },
  );

  const linkWithNext = (to: string) =>
    next === paths.home ? to : `${to}?next=${encodeURIComponent(next)}`;

  return (
    <form className="auth-form" onSubmit={form.onSubmit} noValidate>
      <div className="auth-form__head">
        <h1 className="t-h1">{t.auth.login.title}</h1>
        <p className="t-muted">{t.auth.login.subtitle}</p>
      </div>
      {form.formError && <Alert tone="danger">{form.formError}</Alert>}
      <div className="auth-form__fields">
        <TextField
          label={t.fields.email}
          type="email"
          autoComplete="email"
          value={form.values.email}
          onChange={(e) => form.set('email', e.target.value)}
          error={form.fieldErrors.email}
          autoFocus
        />
        <TextField
          label={t.fields.password}
          type="password"
          autoComplete="current-password"
          value={form.values.password}
          onChange={(e) => form.set('password', e.target.value)}
          error={form.fieldErrors.password}
        />
      </div>
      <div className="auth-form__link-row">
        <Link to={paths.forgotPassword}>{t.auth.login.forgot}</Link>
      </div>
      <Button type="submit" variant="accent" size="lg" block loading={form.submitting}>
        {t.auth.login.submit}
      </Button>
      <p className="auth-form__foot">
        {t.auth.login.noAccount}{' '}
        <Link to={linkWithNext(paths.signup)}>{t.auth.login.toSignup}</Link>
      </p>
    </form>
  );
}
