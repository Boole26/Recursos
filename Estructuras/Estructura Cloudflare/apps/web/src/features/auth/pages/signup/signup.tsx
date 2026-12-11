import { PASSWORD_MIN, signUpSchema, type SignUpInput } from '@app/shared';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { authClient } from '../../../../core/api/auth-client';
import { useI18n } from '../../../../core/i18n/i18n';
import { paths, safeNext } from '../../../../app/router/routes';
import { Alert } from '../../../../shared/components/alert/alert';
import { Button } from '../../../../shared/components/button/button';
import { TextField } from '../../../../shared/components/field/field';
import { useForm } from '../../../../shared/forms/use-form';
import { usePageTitle } from '../../../../shared/hooks/use-page-title';
import { authErrorMessage } from '../../auth-errors';

export function SignupPage() {
  const { t, errors, lang } = useI18n();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const next = safeNext(params.get('next'));
  usePageTitle(t.auth.signup.title);

  const form = useForm<SignUpInput>(
    signUpSchema,
    { name: '', email: params.get('email') ?? '', password: '' },
    async (v, f) => {
      const { error } = await authClient.signUp.email({
        name: v.name,
        email: v.email,
        password: v.password,
        locale: lang,
        // Al confirmar el correo, Better Auth abre sesión y lleva aquí.
        callbackURL: next,
      });
      if (error) {
        f.setFormError(authErrorMessage(error, t, errors));
        return;
      }
      navigate(
        `${paths.checkEmail}?email=${encodeURIComponent(v.email)}&next=${encodeURIComponent(next)}`,
      );
    },
  );

  return (
    <form className="auth-form" onSubmit={form.onSubmit} noValidate>
      <div className="auth-form__head">
        <h1 className="t-h1">{t.auth.signup.title}</h1>
        <p className="t-muted">{t.auth.signup.subtitle}</p>
      </div>
      {form.formError && <Alert tone="danger">{form.formError}</Alert>}
      <div className="auth-form__fields">
        <TextField
          label={t.fields.name}
          autoComplete="name"
          value={form.values.name}
          onChange={(e) => form.set('name', e.target.value)}
          error={form.fieldErrors.name}
          autoFocus
        />
        <TextField
          label={t.fields.email}
          type="email"
          autoComplete="email"
          value={form.values.email}
          onChange={(e) => form.set('email', e.target.value)}
          error={form.fieldErrors.email}
        />
        <TextField
          label={t.fields.password}
          type="password"
          autoComplete="new-password"
          minLength={PASSWORD_MIN}
          value={form.values.password}
          onChange={(e) => form.set('password', e.target.value)}
          error={form.fieldErrors.password}
          hint={t.fields.passwordHint}
        />
      </div>
      <Button type="submit" variant="accent" size="lg" block loading={form.submitting}>
        {t.auth.signup.submit}
      </Button>
      <p className="t-small t-muted">{t.auth.signup.terms}</p>
      <p className="auth-form__foot">
        {t.auth.signup.haveAccount}{' '}
        <Link
          to={next === paths.home ? paths.login : `${paths.login}?next=${encodeURIComponent(next)}`}
        >
          {t.auth.signup.toLogin}
        </Link>
      </p>
    </form>
  );
}
