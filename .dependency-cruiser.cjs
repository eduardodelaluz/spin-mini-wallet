/**
 * Configuración de restricciones arquitectónicas.
 *
 * @remarks
 * Define dependencias prohibidas entre las capas
 * del sistema y detecta dependencias circulares.
 *
 * @type {import('dependency-cruiser').IConfiguration}
 */
module.exports = {
  forbidden: [
    {
      name: 'no-circular-dependencies',
      comment: 'Evita dependencias circulares entre módulos.',
      severity: 'error',
      from: {},
      to: {
        circular: true,
      },
    },
    {
      name: 'no-unresolved-dependencies',
      comment: 'Detecta importaciones que no pueden resolverse.',
      severity: 'error',
      from: {},
      to: {
        couldNotResolve: true,
      },
    },
    {
      name: 'domain-must-be-independent',
      comment: 'El dominio no debe depender de capas externas.',
      severity: 'error',
      from: {
        path: '^app/(modules/[^/]+|shared)/domain/',
      },
      to: {
        path:
          '^app/(modules/[^/]+|shared)/' +
          '(application|infrastructure|presentation)/' +
          '|^app/(app|composition|config)/' +
          '|^node_modules/',
      },
    },
    {
      name: 'application-must-not-depend-on-adapters',
      comment: 'Los casos de uso no deben depender de adaptadores.',
      severity: 'error',
      from: {
        path: '^app/(modules/[^/]+|shared)/application/',
      },
      to: {
        path:
          '^app/(modules/[^/]+|shared)/' +
          '(infrastructure|presentation)/' +
          '|^app/(app|composition)/',
      },
    },
    {
      name: 'shared-must-not-depend-on-business-modules',
      comment: 'Los elementos compartidos deben ser independientes.',
      severity: 'error',
      from: {
        path: '^app/shared/',
      },
      to: {
        path: '^app/modules/',
      },
    },
    {
      name: 'no-cross-module-domain-dependencies',
      comment: 'Evita dependencias directas entre dominios de módulos diferentes.',
      severity: 'error',
      from: {
        path: '^app/modules/([^/]+)/domain/',
      },
      to: {
        path: '^app/modules/([^/]+)/',
        pathNot: '^app/modules/$1/',
      },
    },
  ],
  options: {
    doNotFollow: {
      path: 'node_modules',
    },
    exclude: {
      path: '\\.test\\.[cm]?[jt]sx?$',
    },
    tsConfig: {
      fileName: 'tsconfig.json',
    },
    tsPreCompilationDeps: true,
    enhancedResolveOptions: {
      exportsFields: ['exports'],
      conditionNames: ['import', 'require', 'node', 'default'],
    },
  },
};
