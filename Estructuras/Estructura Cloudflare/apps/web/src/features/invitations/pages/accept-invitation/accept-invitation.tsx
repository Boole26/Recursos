// /invite/:token — el enlace del correo. Muestra la invitación y la acepta con la sesión
// de la persona invitada; si no tiene sesión, la lleva a entrar o crear cuenta y la regresa aquí.
import type { InvitationPreviewDto, MembershipDto } from '@app/shared';
import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ApiError, post } from '../../../../core/api/client';
import { useI18n } from '../../../../core/i18n/i18n';
import { useSession } from '../../../../core/session/session';
import { paths } from '../../../../app/router/routes';
import { Alert } from '../../../../shared/components/alert/alert';
import { Button } from '../../../../shared/components/button/button';
import { LoadingScreen } from '../../../../shared/components/loading/loading-screen';
import { useApi } from '../../../../shared/hooks/use-api';
import { usePageTitle } from '../../../../shared/hooks/use-page-title';

export function AcceptInvitationPage() {
  const { token = '' } = useParams();
  const { t, roles, errors } = useI18n();
  const { status, me, refresh, selectBusiness, signOut } = useSession();
  const navigate = useNavigate();
  const invitation = useApi<InvitationPreviewDto>(`/invitations/${encodeURIComponent(token)}`);
  const [accepting, setAccepting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  usePageTitle(invitation.data ? t.invitation.title(invitation.data.businessName) : '');

  if (invitation.loading || status === 'loading') return <LoadingScreen />;

  const inv = invitation.data;
  if (!inv || inv.status !== 'pending') {
    return (
      <div className="auth-form">
        <Alert tone="danger">{t.invitation.invalid}</Alert>
        <Button to={paths.home} variant="secondary" block>
          {t.notFound.cta}
        </Button>
      </div>
    );
  }

  const here = paths.invitation(token);
  const qs = `?next=${encodeURIComponent(here)}&email=${encodeURIComponent(inv.email)}`;
  const sameEmail = me?.user.email.toLowerCase() === inv.email.toLowerCase();

  const accept = async () => {
    setAccepting(true);
    setError(null);
    try {
      const membership = await post<MembershipDto>(
        `/invitations/${encodeURIComponent(token)}/accept`,
      );
      selectBusiness(membership.business.id);
      await refresh();
      navigate(paths.home, { replace: true });
    } catch (err) {
      setError(
        err instanceof ApiError && err.code !== 'network' ? errors[err.code] : t.errors.network,
      );
      setAccepting(false);
    }
  };

  return (
    <div className="auth-form">
      <div className="auth-form__head">
        <p className="t-overline" style={{ color: 'var(--coral-text)' }}>
          {roles[inv.role]}
        </p>
        <h1 className="t-h1">{t.invitation.title(inv.businessName)}</h1>
        <p className="t-body-lg">{t.invitation.body(inv.invitedByName, roles[inv.role])}</p>
        <p className="t-muted">{t.invitation.forEmail(inv.email)}</p>
      </div>
      {error && <Alert tone="danger">{error}</Alert>}

      {status === 'anonymous' && (
        <>
          <Alert tone="info">{t.invitation.loginFirst}</Alert>
          <Button to={`${paths.login}${qs}`} variant="accent" size="lg" block>
            {t.auth.login.submit}
          </Button>
          <Button to={`${paths.signup}${qs}`} variant="secondary" block>
            {t.auth.login.toSignup}
          </Button>
        </>
      )}

      {status === 'authenticated' && sameEmail && (
        <Button variant="accent" size="lg" block loading={accepting} onClick={accept}>
          {t.invitation.accept}
        </Button>
      )}

      {status === 'authenticated' && !sameEmail && (
        <>
          <Alert tone="warning">{t.invitation.wrongAccount(inv.email)}</Alert>
          <Button
            variant="secondary"
            block
            onClick={async () => {
              await signOut();
              navigate(`${paths.login}${qs}`);
            }}
          >
            {t.auth.logout}
          </Button>
        </>
      )}
    </div>
  );
}
