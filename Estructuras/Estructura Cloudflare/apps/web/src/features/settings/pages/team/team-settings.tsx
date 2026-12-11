import {
  inviteMemberSchema,
  MANAGER_ROLES,
  ROLES,
  type InvitationDto,
  type MemberDto,
  type Role,
} from '@app/shared';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ApiError, del, patch, post } from '../../../../core/api/client';
import { useI18n } from '../../../../core/i18n/i18n';
import { useSession } from '../../../../core/session/session';
import { paths } from '../../../../app/router/routes';
import { Alert } from '../../../../shared/components/alert/alert';
import { Button } from '../../../../shared/components/button/button';
import { SelectField, TextField } from '../../../../shared/components/field/field';
import { useForm } from '../../../../shared/forms/use-form';
import { useApi } from '../../../../shared/hooks/use-api';
import { usePageTitle } from '../../../../shared/hooks/use-page-title';
import './team-settings.scss';

export function TeamSettingsPage() {
  const { t, roles, errors, formatDate } = useI18n();
  const { me, active, refresh } = useSession();
  const navigate = useNavigate();
  const members = useApi<MemberDto[]>('/businesses/current/members');
  const canManage = !!active && MANAGER_ROLES.includes(active.role);
  const isOwner = active?.role === 'owner';
  const [notice, setNotice] = useState<{ tone: 'success' | 'danger'; text: string } | null>(null);
  usePageTitle(t.settings.team.title);

  const fail = (err: unknown) =>
    setNotice({
      tone: 'danger',
      text: err instanceof ApiError && err.code !== 'network' ? errors[err.code] : t.errors.network,
    });

  const changeRole = async (m: MemberDto, role: Role) => {
    setNotice(null);
    try {
      await patch(`/businesses/current/members/${m.id}`, { role });
      await members.reload();
      if (m.userId === me?.user.id) await refresh();
    } catch (err) {
      fail(err);
    }
  };

  const remove = async (m: MemberDto) => {
    const isSelf = m.userId === me?.user.id;
    if (
      !window.confirm(isSelf ? t.settings.team.confirmLeave : t.settings.team.confirmRemove(m.name))
    )
      return;
    setNotice(null);
    try {
      await del(`/businesses/current/members/${m.id}`);
      if (isSelf) {
        const fresh = await refresh();
        navigate(fresh?.memberships.length ? paths.home : paths.onboarding, { replace: true });
      } else {
        await members.reload();
      }
    } catch (err) {
      fail(err);
    }
  };

  const canRemove = (m: MemberDto) =>
    m.userId === me?.user.id || isOwner || (active?.role === 'admin' && m.role === 'member');

  if (!active || !me) return null;

  return (
    <div className="page team">
      <div className="page__head">
        <h1 className="t-h1">{t.settings.team.title}</h1>
        <p className="t-muted">{t.settings.team.subtitle}</p>
      </div>

      {notice && <Alert tone={notice.tone}>{notice.text}</Alert>}

      <section className="card">
        {members.error ? (
          <Alert tone="danger">{errors.internal_error}</Alert>
        ) : (
          <ul className="team__list">
            {(members.data ?? []).map((m) => {
              const isSelf = m.userId === me.user.id;
              return (
                <li key={m.id} className="team__row">
                  <div className="team__who">
                    <span className="team__avatar" aria-hidden="true">
                      {m.name.slice(0, 1).toUpperCase()}
                    </span>
                    <div>
                      <p className="t-label">
                        {m.name}{' '}
                        {isSelf && <span className="team__you">{t.settings.team.you}</span>}
                      </p>
                      <p className="t-small t-muted team__email">{m.email}</p>
                    </div>
                  </div>
                  <div className="team__controls">
                    {isOwner ? (
                      <select
                        aria-label={`${t.fields.role}: ${m.name}`}
                        value={m.role}
                        onChange={(e) => changeRole(m, e.target.value as Role)}
                      >
                        {ROLES.map((r) => (
                          <option key={r} value={r}>
                            {roles[r]}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <span className="team__role" title={t.settings.team.roleHelp[m.role]}>
                        {roles[m.role]}
                      </span>
                    )}
                    {canRemove(m) && (
                      <Button variant="danger" size="sm" onClick={() => remove(m)}>
                        {isSelf ? t.settings.team.leave : t.common.remove}
                      </Button>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
        <ul className="team__legend t-small t-muted">
          {ROLES.map((r) => (
            <li key={r}>
              <strong>{roles[r]}:</strong> {t.settings.team.roleHelp[r]}
            </li>
          ))}
        </ul>
      </section>

      {canManage && <Invitations isOwner={isOwner} onNotice={setNotice} formatDate={formatDate} />}
    </div>
  );
}

function Invitations({
  isOwner,
  onNotice,
  formatDate,
}: {
  isOwner: boolean;
  onNotice: (n: { tone: 'success' | 'danger'; text: string } | null) => void;
  formatDate: (iso: string) => string;
}) {
  const { t, roles, errors } = useI18n();
  const pending = useApi<InvitationDto[]>('/businesses/current/invitations');
  const roleOptions = ROLES.filter((r) => isOwner || r !== 'owner').map((r) => ({
    value: r,
    label: roles[r],
  }));

  const form = useForm<{ email: string; role: Role }>(
    inviteMemberSchema,
    { email: '', role: 'member' },
    async (v, f) => {
      onNotice(null);
      await post<InvitationDto>('/businesses/current/invitations', v);
      onNotice({ tone: 'success', text: t.settings.team.invite.sent(v.email) });
      f.set('email', '');
      await pending.reload();
    },
  );

  const act = async (fn: () => Promise<unknown>) => {
    onNotice(null);
    try {
      await fn();
      await pending.reload();
    } catch (err) {
      onNotice({
        tone: 'danger',
        text:
          err instanceof ApiError && err.code !== 'network' ? errors[err.code] : t.errors.network,
      });
    }
  };

  return (
    <>
      <form className="card" onSubmit={form.onSubmit} noValidate>
        <h2 className="t-h2">{t.settings.team.invite.title}</h2>
        {form.formError && <Alert tone="danger">{form.formError}</Alert>}
        <div className="team__invite">
          <TextField
            label={t.fields.email}
            type="email"
            autoComplete="off"
            value={form.values.email}
            onChange={(e) => form.set('email', e.target.value)}
            error={form.fieldErrors.email}
          />
          <SelectField
            label={t.fields.role}
            value={form.values.role}
            onChange={(e) => form.set('role', e.target.value as Role)}
            options={roleOptions}
            hint={t.settings.team.roleHelp[form.values.role]}
          />
        </div>
        <div className="card__actions">
          <Button type="submit" variant="accent" loading={form.submitting}>
            {t.settings.team.invite.submit}
          </Button>
        </div>
      </form>

      <section className="card">
        <h2 className="t-h2">{t.settings.team.pending.title}</h2>
        {pending.data?.length === 0 && <p className="t-muted">{t.settings.team.pending.empty}</p>}
        <ul className="team__list">
          {(pending.data ?? []).map((i) => (
            <li key={i.id} className="team__row">
              <div>
                <p className="t-label team__email">{i.email}</p>
                <p className="t-small t-muted">
                  {roles[i.role]} · {t.settings.team.pending.expires(formatDate(i.expiresAt))}
                </p>
              </div>
              <div className="team__controls">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() =>
                    act(() =>
                      post('/businesses/current/invitations', { email: i.email, role: i.role }),
                    )
                  }
                >
                  {t.settings.team.pending.resend}
                </Button>
                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => act(() => del(`/businesses/current/invitations/${i.id}`))}
                >
                  {t.settings.team.pending.revoke}
                </Button>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
