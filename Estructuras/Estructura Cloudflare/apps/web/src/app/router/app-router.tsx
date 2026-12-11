import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import { CheckEmailPage } from '../../features/auth/pages/check-email/check-email';
import { ForgotPasswordPage } from '../../features/auth/pages/forgot-password/forgot-password';
import { LoginPage } from '../../features/auth/pages/login/login';
import { ResetPasswordPage } from '../../features/auth/pages/reset-password/reset-password';
import { SignupPage } from '../../features/auth/pages/signup/signup';
import { HomePage } from '../../features/dashboard/pages/home/home';
import { AcceptInvitationPage } from '../../features/invitations/pages/accept-invitation/accept-invitation';
import { NotFoundPage } from '../../features/not-found/not-found';
import { CreateBusinessPage } from '../../features/onboarding/pages/create-business/create-business';
import { BusinessSettingsPage } from '../../features/settings/pages/business/business-settings';
import { ProfileSettingsPage } from '../../features/settings/pages/profile/profile-settings';
import { TeamSettingsPage } from '../../features/settings/pages/team/team-settings';
import { AppLayout } from '../../layouts/app-layout/app-layout';
import { AuthLayout } from '../../layouts/auth-layout/auth-layout';
import { GuestOnly, RequireAuth, RequireBusiness } from './guards';
import { paths } from './routes';

const router = createBrowserRouter([
  {
    element: <AuthLayout />,
    children: [
      {
        path: paths.login,
        element: (
          <GuestOnly>
            <LoginPage />
          </GuestOnly>
        ),
      },
      {
        path: paths.signup,
        element: (
          <GuestOnly>
            <SignupPage />
          </GuestOnly>
        ),
      },
      { path: paths.checkEmail, element: <CheckEmailPage /> },
      { path: paths.forgotPassword, element: <ForgotPasswordPage /> },
      { path: paths.resetPassword, element: <ResetPasswordPage /> },
      { path: paths.invitation(), element: <AcceptInvitationPage /> },
      {
        path: paths.onboarding,
        element: (
          <RequireAuth>
            <CreateBusinessPage />
          </RequireAuth>
        ),
      },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
  {
    element: (
      <RequireAuth>
        <RequireBusiness>
          <AppLayout />
        </RequireBusiness>
      </RequireAuth>
    ),
    children: [
      { path: paths.home, element: <HomePage /> },
      { path: paths.settingsTeam, element: <TeamSettingsPage /> },
      { path: paths.settingsBusiness, element: <BusinessSettingsPage /> },
      { path: paths.settingsProfile, element: <ProfileSettingsPage /> },
    ],
  },
]);

export function AppRouter() {
  return <RouterProvider router={router} />;
}
