import { Navigate, createBrowserRouter, createHashRouter, type RouteObject } from "react-router";
import { ADMIN_ENABLED, IS_TAURI } from "@/config/env";
import { AppLayout } from "@/layout/app-layout";
import { CallbackPage } from "@/auth/callback-page";
import { RequireAuth } from "@/auth/require-auth";
import { UserMenu } from "@/auth/user-menu";
import { SignPage } from "@/pages/agent/sign-page";
import { ValidatePage } from "@/pages/agent/validate-page";
import { SettingsPage } from "@/pages/settings/settings-page";
import { NotFoundPage } from "@/pages/not-found-page";
import { HomePage } from "@/pages/home-page";
import { SystemsPage } from "@/pages/systems/systems-page";
import { SystemDetailPage } from "@/pages/systems/system-detail-page";
import { CertificatesPage } from "@/pages/certificates/certificates-page";
import { ProfilesPage } from "@/pages/profiles/profiles-page";
import { AuditPage } from "@/pages/audit/audit-page";

const adminPages: RouteObject[] = [
  { index: true, element: <HomePage /> },
  { path: "system", element: <SystemsPage /> },
  { path: "system/:slug", element: <SystemDetailPage /> },
  { path: "profile", element: <ProfilesPage /> },
  { path: "certificate", element: <CertificatesPage /> },
  { path: "audit", element: <AuditPage /> },
];

const adminRoutes: RouteObject[] = [{ element: <RequireAuth />, children: adminPages }];

const routes: RouteObject[] = [
  ...(ADMIN_ENABLED ? [{ path: "/callback", element: <CallbackPage /> }] : []),
  {
    element: <AppLayout headerEnd={ADMIN_ENABLED ? <UserMenu /> : undefined} />,
    children: [
      ...(ADMIN_ENABLED ? adminRoutes : [{ index: true, element: <Navigate to="/sign" replace /> }]),
      { path: "sign", element: <SignPage /> },
      { path: "validate", element: <ValidatePage /> },
      { path: "settings", element: <SettingsPage /> },
      { path: "*", element: <NotFoundPage /> },
    ],
  },
];

// Tauri serves static files with no SPA fallback, so desktop uses hash routing.
export const router = IS_TAURI ? createHashRouter(routes) : createBrowserRouter(routes);
