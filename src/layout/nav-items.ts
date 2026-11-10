import {
  ClipboardList,
  FileCheck,
  FileSearch,
  Home,
  KeyRound,
  Settings,
  ShieldCheck,
  Stamp,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  /** Requiere la API y el login de administrador. */
  admin: boolean;
}

export interface NavSection {
  title: string;
  items: NavItem[];
}

/** Vista principal: va sola, fuera de los grupos. */
export const HOME_ITEM: NavItem = { to: "/", label: "Inicio", icon: Home, admin: true };

export const NAV_SECTIONS: NavSection[] = [
  {
    title: "Administración",
    items: [
      { to: "/system", label: "Sistemas", icon: KeyRound, admin: true },
      { to: "/profile", label: "Perfiles de firma", icon: Stamp, admin: true },
      { to: "/certificate", label: "Certificados", icon: ShieldCheck, admin: true },
      { to: "/audit", label: "Auditoría", icon: ClipboardList, admin: true },
    ],
  },
  {
    title: "Agente local",
    items: [
      { to: "/sign", label: "Firmar", icon: FileCheck, admin: false },
      { to: "/validate", label: "Validar", icon: FileSearch, admin: false },
    ],
  },
  {
    title: "Consola",
    items: [{ to: "/settings", label: "Ajustes", icon: Settings, admin: false }],
  },
];

export function visibleSections(adminEnabled: boolean): NavSection[] {
  return NAV_SECTIONS.map((s) => ({ ...s, items: s.items.filter((i) => adminEnabled || !i.admin) })).filter(
    (s) => s.items.length > 0
  );
}

/** Etiqueta de la página actual para la ruta del encabezado. */
export function currentNavLabel(pathname: string, adminEnabled: boolean): string {
  if (adminEnabled && pathname === HOME_ITEM.to) return HOME_ITEM.label;
  const item = visibleSections(adminEnabled)
    .flatMap((s) => s.items)
    .find((i) => pathname === i.to || pathname.startsWith(`${i.to}/`));
  return item?.label ?? "No encontrado";
}
