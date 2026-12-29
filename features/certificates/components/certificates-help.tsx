import { Info } from 'lucide-react';
import type { JSX } from 'react';

// How systems (e.g. the SGD) sign with the certificates stored here
export const CertificatesHelp = (): JSX.Element => (
  <details className="mb-4 rounded-lg border border-border bg-muted/40 p-3 text-xs">
    <summary className="flex cursor-pointer items-center gap-2 font-medium">
      <Info size={14} className="text-brand" /> Cómo firma el SGD de cada entidad con estos certificados
    </summary>
    <ol className="mt-2 list-decimal space-y-1 pl-5 text-muted-foreground">
      <li>Los .pfx de los usuarios viven aquí, cifrados. El SGD ya no guarda el .pfx ni su contraseña.</li>
      <li>
        El SGD pide los certificados del usuario con <code>GET /api/certificates</code> (su API key y el token de Zitadel del usuario en <code>X-Signer-Token</code>) y firma con <code>POST /api/sign</code> y <code>certificate_id</code>.
      </li>
      <li>Puede usarlo el usuario cuyo DNI es el del certificado, o los sujetos permitidos (p. ej. un certificado institucional).</li>
      <li>Cada firma exige que el usuario haya iniciado sesión en Zitadel con segundo factor hace poco. Si no, la API responde 403 (mfa_required o reauth_required) y el SGD debe volver a pedirle el inicio de sesión.</li>
      <li>Si el certificado tiene clave, el SGD la pide en cada firma. Aquí solo se guarda su hash (Argon2id): si se olvida, edita el certificado y pon otra. Cinco claves incorrectas seguidas lo bloquean 15 minutos.</li>
    </ol>
  </details>
);
