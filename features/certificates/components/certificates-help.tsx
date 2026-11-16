import { Info } from 'lucide-react';
import type { JSX } from 'react';

// How systems (e.g. the SGD) sign with the certificates stored here
export const CertificatesHelp = (): JSX.Element => (
  <details className="mb-4 rounded-lg border border-border bg-secondary/40 p-3 text-xs">
    <summary className="flex cursor-pointer items-center gap-2 font-medium">
      <Info size={14} className="text-brand" /> Cómo firman los sistemas (p. ej. el SGD) con estos certificados
    </summary>
    <ol className="mt-2 list-decimal space-y-1 pl-5 text-muted-foreground">
      <li>Los .pfx de los usuarios viven aquí, cifrados. Los sistemas ya no guardan el .pfx ni su contraseña.</li>
      <li>
        El sistema pide los certificados del usuario con <code>GET /api/certificates</code> (su API key y el token de Zitadel del usuario en <code>X-Signer-Token</code>) y firma con <code>POST /api/sign</code> y <code>certificate_id</code>.
      </li>
      <li>Puede usarlo el usuario cuyo DNI es el del certificado, o los sujetos permitidos (p. ej. un certificado institucional).</li>
      <li>No hay PIN: cada firma exige que el usuario haya iniciado sesión en Zitadel con segundo factor hace poco. Si no, la API responde 403 (mfa_required o reauth_required) y el sistema debe volver a pedirle el inicio de sesión.</li>
    </ol>
  </details>
);
