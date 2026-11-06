import { ClipboardList, FileCheck, FileSearch, Home, KeyRound, Settings, Stamp, type LucideIcon } from "lucide-react";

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

export const NAV_SECTIONS: NavSection[] = [
  {
    title: "Administración",
    items: [
      { to: "/", label: "Inicio", icon: Home, admin: true },
      { to: "/sistemas", label: "Sistemas", icon: KeyRound, admin: true },
      { to: "/perfiles", label: "Perfiles de firma", icon: Stamp, admin: true },
      { to: "/auditoria", label: "Auditoría", icon: ClipboardList, admin: true },
    ],
  },
  {
    title: "Agente local",
    items: [
      { to: "/firmar", label: "Firmar", icon: FileCheck, admin: false },
      { to: "/validar", label: "Validar", icon: FileSearch, admin: false },
    ],
  },
  {
    title: "Consola",
    items: [{ to: "/ajustes", label: "Ajustes", icon: Settings, admin: false }],
  },
];

export function visibleSections(adminEnabled: boolean): NavSection[] {
  return NAV_SECTIONS.map((s) => ({ ...s, items: s.items.filter((i) => adminEnabled || !i.admin) })).filter(
    (s) => s.items.length > 0
  );
}

/** Etiqueta de la página actual para la ruta del encabezado. */
export function currentNavLabel(pathname: string, adminEnabled: boolean): string {
  const item = visibleSections(adminEnabled)
    .flatMap((s) => s.items)
    .find((i) => (i.to === "/" ? pathname === "/" : pathname === i.to || pathname.startsWith(`${i.to}/`)));
  return item?.label ?? "No encontrado";
}
