import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { authClient } from '../../../../core/api/auth-client';
import { useI18n } from '../../../../core/i18n/i18n';
import { paths, safeNext } from '../../../../app/router/routes';
import { Alert } from '../../../../shared/components/alert/alert';
import { Button } from '../../../../shared/components/button/button';
import { usePageTitle } from '../../../../shared/hooks/use-page-title';
import { authErrorMessage } from '../../auth-errors';

export function CheckEmailPage() {
  const { t, errors } = useI18n();
  const [params] = useSearchParams();
  const email = params.get('email') ?? '';
  const next = safeNext(params.get('next'));
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | string>('idle');
  usePageTitle(t.auth.checkEmail.title);

  const resend = async () => {
    setState('sending');
    const { error } = await authClient.sendVerificationEmail({ email, callbackURL: next });
    setState(error ? authErrorMessage(error, t, errors) : 'sent');
  };

  return (
    <div className="auth-form">
      <div className="auth-form__head">
        <h1 className="t-h1">{t.auth.checkEmail.title}</h1>
        <p className="t-body-lg">{t.auth.checkEmail.body(email)}</p>
      </div>
      {state === 'sent' && <Alert tone="success">{t.auth.checkEmail.resent}</Alert>}
      {!['idle', 'sending', 'sent'].includes(state) && <Alert tone="danger">{state}</Alert>}
      {email && (
        <Button variant="secondary" block loading={state === 'sending'} onClick={resend}>
          {t.auth.checkEmail.resend}
        </Button>
      )}
      <p className="auth-form__foot">
        <Link to={paths.login}>{t.auth.signup.toLogin}</Link>
      </p>
    </div>
  );
}
