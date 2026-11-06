import { Badge } from "@/components/ui/badge";
import type { ApiKey } from "@/api";

export type KeyStatus = "active" | "revoked" | "expired";

export function keyStatus(key: ApiKey, now = new Date()): KeyStatus {
  if (!key.is_active) return "revoked";
  if (key.expires_at && new Date(key.expires_at) <= now) return "expired";
  return "active";
}

const LABELS: Record<KeyStatus, { label: string; className: string }> = {
  active: { label: "Activa", className: "bg-green-600 text-white border-transparent" },
  expired: { label: "Vencida", className: "bg-amber-500 text-white border-transparent" },
  revoked: { label: "Revocada", className: "bg-destructive text-white border-transparent" },
};

export function KeyStatusBadge({ apiKey }: { apiKey: ApiKey }) {
  const { label, className } = LABELS[keyStatus(apiKey)];
  return <Badge className={className}>{label}</Badge>;
}
