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
import { PlaceholderPage } from "@/pages/placeholder-page";
import { SystemsPage } from "@/pages/systems/systems-page";
import { ProfilesPage } from "@/pages/profiles/profiles-page";
import { AuditPage } from "@/pages/audit/audit-page";

const adminPages: RouteObject[] = [
  { index: true, element: <PlaceholderPage title="Inicio" /> },
  { path: "sistemas", element: <SystemsPage /> },
  { path: "perfiles", element: <ProfilesPage /> },
  { path: "auditoria", element: <AuditPage /> },
];

const adminRoutes: RouteObject[] = [{ element: <RequireAuth />, children: adminPages }];

const routes: RouteObject[] = [
  ...(ADMIN_ENABLED ? [{ path: "/callback", element: <CallbackPage /> }] : []),
  {
    element: <AppLayout sidebarFooter={ADMIN_ENABLED ? <UserMenu /> : undefined} />,
    children: [
      ...(ADMIN_ENABLED ? adminRoutes : [{ index: true, element: <Navigate to="/firmar" replace /> }]),
      { path: "firmar", element: <SignPage /> },
      { path: "validar", element: <ValidatePage /> },
      { path: "ajustes", element: <SettingsPage /> },
      { path: "*", element: <NotFoundPage /> },
    ],
  },
];

// Tauri sirve archivos estáticos sin fallback SPA: en escritorio se usa hash.
export const router = IS_TAURI ? createHashRouter(routes) : createBrowserRouter(routes);
