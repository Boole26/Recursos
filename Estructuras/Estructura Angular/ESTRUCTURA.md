# Estructura Angular

Árbol de carpetas de un proyecto con esta estructura. Las reglas para trabajar en él están en `AGENTS.md` (esta misma carpeta), que se copia a la raíz de cada proyecto.

```text
Proyecto Angular/
│
├── public/
│   ├── assets/
│   │   ├── images/
│   │   ├── icons/
│   │   └── fonts/
│   └── config.json
│
├── src/
│   ├── app/
│   │   │
│   │   ├── core/
│   │   │   ├── auth/
│   │   │   │   ├── auth.service.ts
│   │   │   │   ├── session.service.ts
│   │   │   │   └── auth.model.ts
│   │   │   │
│   │   │   ├── guards/
│   │   │   │   ├── auth.guard.ts
│   │   │   │   └── guest.guard.ts
│   │   │   │
│   │   │   ├── interceptors/
│   │   │   │   ├── auth.interceptor.ts
│   │   │   │   └── error.interceptor.ts
│   │   │   │
│   │   │   ├── services/
│   │   │   │   ├── notification.service.ts
│   │   │   │   └── loading.service.ts
│   │   │   │
│   │   │   ├── config/
│   │   │   │   ├── app-config.model.ts
│   │   │   │   ├── app-config.service.ts
│   │   │   │   └── app-config.initializer.ts
│   │   │   │
│   │   │   └── constants/
│   │   │       └── app.constants.ts
│   │   │
│   │   ├── shared/
│   │   │   ├── components/
│   │   │   │   ├── button/
│   │   │   │   │   ├── button.ts
│   │   │   │   │   ├── button.html
│   │   │   │   │   └── button.scss
│   │   │   │   │
│   │   │   │   ├── modal/
│   │   │   │   │   ├── modal.ts
│   │   │   │   │   ├── modal.html
│   │   │   │   │   └── modal.scss
│   │   │   │   │
│   │   │   │   ├── loading/
│   │   │   │   │   ├── loading.ts
│   │   │   │   │   ├── loading.html
│   │   │   │   │   └── loading.scss
│   │   │   │   │
│   │   │   │   └── data-table/
│   │   │   │       ├── data-table.ts
│   │   │   │       ├── data-table.html
│   │   │   │       └── data-table.scss
│   │   │   │
│   │   │   ├── directives/
│   │   │   ├── pipes/
│   │   │   ├── validators/
│   │   │   ├── models/
│   │   │   │   ├── api-response.model.ts
│   │   │   │   └── pagination.model.ts
│   │   │   └── utils/
│   │   │
│   │   ├── layouts/
│   │   │   ├── main-layout/
│   │   │   │   ├── main-layout.ts
│   │   │   │   ├── main-layout.html
│   │   │   │   └── main-layout.scss
│   │   │   │
│   │   │   ├── auth-layout/
│   │   │   │   ├── auth-layout.ts
│   │   │   │   ├── auth-layout.html
│   │   │   │   └── auth-layout.scss
│   │   │   │
│   │   │   └── components/
│   │   │       ├── header/
│   │   │       ├── sidebar/
│   │   │       └── footer/
│   │   │
│   │   ├── features/
│   │   │   ├── auth/
│   │   │   │   ├── pages/
│   │   │   │   │   └── login/
│   │   │   │   │       ├── login.ts
│   │   │   │   │       ├── login.html
│   │   │   │   │       └── login.scss
│   │   │   │   └── auth.routes.ts
│   │   │   │
│   │   │   ├── dashboard/
│   │   │   │   ├── pages/
│   │   │   │   │   └── dashboard/
│   │   │   │   │       ├── dashboard.ts
│   │   │   │   │       ├── dashboard.html
│   │   │   │   │       └── dashboard.scss
│   │   │   │   └── dashboard.routes.ts
│   │   │   │
│   │   │   └── users/
│   │   │       ├── pages/
│   │   │       │   ├── users-list/
│   │   │       │   │   ├── users-list.ts
│   │   │       │   │   ├── users-list.html
│   │   │       │   │   └── users-list.scss
│   │   │       │   │
│   │   │       │   └── user-detail/
│   │   │       │       ├── user-detail.ts
│   │   │       │       ├── user-detail.html
│   │   │       │       └── user-detail.scss
│   │   │       │
│   │   │       ├── components/
│   │   │       │   └── user-form/
│   │   │       │       ├── user-form.ts
│   │   │       │       ├── user-form.html
│   │   │       │       └── user-form.scss
│   │   │       │
│   │   │       ├── services/
│   │   │       │   ├── users-api.service.ts
│   │   │       │   └── users-state.service.ts
│   │   │       │
│   │   │       ├── models/
│   │   │       │   ├── user.model.ts
│   │   │       │   └── user-request.model.ts
│   │   │       │
│   │   │       └── users.routes.ts
│   │   │
│   │   ├── app.ts
│   │   ├── app.html
│   │   ├── app.scss
│   │   ├── app.config.ts
│   │   └── app.routes.ts
│   │
│   ├── styles/
│   │   ├── _variables.scss
│   │   ├── _mixins.scss
│   │   └── _typography.scss
│   │
│   ├── styles.scss
│   ├── main.ts
│   └── index.html
│
├── docker/
│   ├── nginx.conf
│   └── entrypoint.sh
│
├── .github/
│   └── workflows/
│       └── ci.yml
│
├── docs/
│   ├── architecture.md
│   ├── coding-standards.md
│   └── deployment.md
│
├── AGENTS.md
├── .dockerignore
├── .editorconfig
├── .env.example
├── .gitignore
├── .prettierrc.json
├── eslint.config.js
├── Dockerfile
├── compose.yaml
├── angular.json
├── package.json
├── package-lock.json
├── tsconfig.json
└── README.md
```
