# Estructura React

Árbol de carpetas de un proyecto con esta estructura. Las reglas para trabajar en él están en `AGENTS.md` (esta misma carpeta), que se copia a la raíz de cada proyecto.

```text
Proyecto React/
├── public/
│   ├── assets/
│   │   ├── images/
│   │   ├── icons/
│   │   └── fonts/
│   └── config.json
├── src/
│   ├── app/
│   │   ├── providers/
│   │   ├── router/
│   │   │   ├── app-router.tsx
│   │   │   ├── protected-route.tsx
│   │   │   └── routes.ts
│   │   └── app.tsx
│   ├── core/
│   │   ├── api/
│   │   │   ├── http-client.ts
│   │   │   └── api-error.ts
│   │   ├── auth/
│   │   │   ├── auth.service.ts
│   │   │   ├── auth.context.tsx
│   │   │   └── auth.types.ts
│   │   ├── config/
│   │   │   ├── app-config.ts
│   │   │   └── config.types.ts
│   │   ├── services/
│   │   │   └── notification.service.ts
│   │   └── constants/
│   ├── shared/
│   │   ├── components/
│   │   │   ├── button/
│   │   │   │   ├── button.tsx
│   │   │   │   ├── button.scss
│   │   │   │   └── button.test.tsx
│   │   │   ├── modal/
│   │   │   ├── loading/
│   │   │   └── data-table/
│   │   ├── hooks/
│   │   ├── utils/
│   │   ├── validators/
│   │   └── types/
│   ├── layouts/
│   │   ├── main-layout/
│   │   │   ├── main-layout.tsx
│   │   │   └── main-layout.scss
│   │   ├── auth-layout/
│   │   └── components/
│   │       ├── header/
│   │       ├── sidebar/
│   │       └── footer/
│   ├── features/
│   │   ├── auth/
│   │   │   ├── pages/
│   │   │   │   └── login/
│   │   │   │       ├── login.tsx
│   │   │   │       └── login.scss
│   │   │   ├── services/
│   │   │   ├── hooks/
│   │   │   ├── types/
│   │   │   └── auth.routes.tsx
│   │   ├── dashboard/
│   │   │   ├── pages/
│   │   │   │   └── dashboard/
│   │   │   └── dashboard.routes.tsx
│   │   └── users/
│   │       ├── pages/
│   │       │   ├── users-list/
│   │       │   │   ├── users-list.tsx
│   │       │   │   ├── users-list.scss
│   │       │   │   └── users-list.test.tsx
│   │       │   └── user-detail/
│   │       ├── components/
│   │       │   └── user-form/
│   │       │       ├── user-form.tsx
│   │       │       └── user-form.scss
│   │       ├── hooks/
│   │       │   └── use-users.ts
│   │       ├── services/
│   │       │   └── users-api.service.ts
│   │       ├── types/
│   │       │   └── user.types.ts
│   │       └── users.routes.tsx
│   ├── styles/
│   │   ├── _variables.scss
│   │   ├── _mixins.scss
│   │   └── _typography.scss
│   ├── main.tsx
│   └── index.scss
├── docker/
│   ├── nginx.conf
│   └── entrypoint.sh
├── .github/
│   └── workflows/
│       └── ci.yml
├── docs/
│   ├── architecture.md
│   ├── coding-standards.md
│   └── deployment.md
├── AGENTS.md
├── .dockerignore
├── .editorconfig
├── .env.example
├── .gitignore
├── .prettierrc.json
├── eslint.config.js
├── Dockerfile
├── compose.yaml
├── index.html
├── package.json
├── package-lock.json
├── tsconfig.json
├── tsconfig.app.json
├── tsconfig.node.json
├── vite.config.ts
└── README.md
```
