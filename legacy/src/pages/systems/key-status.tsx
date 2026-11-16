import { Badge } from "@/components/ui/badge";
import type { ApiKey } from "@/api";

export type KeyStatus = "active" | "revoked" | "expired";

export function keyStatus(key: ApiKey, now = new Date()): KeyStatus {
  if (!key.is_active) return "revoked";
  if (key.expires_at && new Date(key.expires_at) <= now) return "expired";
  return "active";
}

const LABELS: Record<KeyStatus, { label: string; variant: "success" | "warning" | "destructive" }> = {
  active: { label: "Activa", variant: "success" },
  expired: { label: "Vencida", variant: "warning" },
  revoked: { label: "Revocada", variant: "destructive" },
};

export function KeyStatusBadge({ apiKey }: { apiKey: ApiKey }) {
  const { label, variant } = LABELS[keyStatus(apiKey)];
  return <Badge variant={variant}>{label}</Badge>;
}
