import { Info } from 'lucide-react';
import type { JSX } from 'react';
import { cn } from '@/lib/utils';
import type { TenantsHelpProps } from '../types';

// How an entity with its own Zitadel is set up
export const TenantsHelp = ({ className }: TenantsHelpProps): JSX.Element => (
  <details className={cn('mb-4 rounded-lg border border-border bg-secondary/40 p-3 text-xs', className)}>
    <summary className="flex cursor-pointer items-center gap-2 font-medium">
      <Info size={14} className="text-brand" /> Cómo dar de alta una entidad
    </summary>
    <ol className="mt-2 list-decimal space-y-1 pl-5 text-muted-foreground">
      <li>En el Zitadel de la entidad: crea la app de su SGD (su client id va en «Audiencias») y guarda el DNI de cada usuario en sus metadatos (clave «dni», o la que indiques).</li>
      <li>Registra aquí la entidad con la URL de ese Zitadel (issuer).</li>
      <li>
        En la página de la entidad, pestaña <strong>SGD</strong>, crea su credencial (exige usuario de Zitadel) y pégala en el sgd-api. En <strong>Certificados</strong>, sube los .pfx de sus usuarios a la misma entidad.
      </li>
      <li>La API solo acepta tokens del Zitadel de la entidad: un usuario de otra entidad no ve ni usa estos certificados.</li>
      <li>Las credenciales y certificados sin entidad siguen usando el Zitadel global (el de esta consola).</li>
    </ol>
  </details>
);
