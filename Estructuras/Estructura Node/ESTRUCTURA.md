# Estructura Node

Árbol de carpetas de un proyecto con esta estructura. Las reglas para trabajar en él están en `AGENTS.md` (esta misma carpeta), que se copia a la raíz de cada proyecto.

```text
Proyecto Node/
├── src/
│   ├── app.js
│   ├── server.js
│   ├── config/
│   │   ├── env.js
│   │   ├── database.js
│   │   ├── cors.js
│   │   └── logger.js
│   ├── routes/
│   │   └── index.routes.js
│   ├── modules/
│   │   ├── auth/
│   │   │   ├── auth.routes.js
│   │   │   ├── auth.controller.js
│   │   │   ├── auth.service.js
│   │   │   ├── auth.repository.js
│   │   │   ├── auth.model.js
│   │   │   └── auth.validator.js
│   │   ├── users/
│   │   │   ├── users.routes.js
│   │   │   ├── users.controller.js
│   │   │   ├── users.service.js
│   │   │   ├── users.repository.js
│   │   │   ├── users.model.js
│   │   │   └── users.validator.js
│   │   └── products/
│   │       ├── products.routes.js
│   │       ├── products.controller.js
│   │       ├── products.service.js
│   │       ├── products.repository.js
│   │       ├── products.model.js
│   │       └── products.validator.js
│   ├── middlewares/
│   │   ├── auth.middleware.js
│   │   ├── error.middleware.js
│   │   ├── not-found.middleware.js
│   │   ├── validate.middleware.js
│   │   └── rate-limit.middleware.js
│   ├── utils/
│   │   ├── api-error.js
│   │   ├── async-handler.js
│   │   └── pagination.js
│   ├── constants/
│   │   └── http-status.js
│   └── jobs/
├── database/
│   ├── migrations/
│   └── seeds/
├── tests/
│   ├── unit/
│   └── integration/
├── docker/
├── docs/
│   ├── architecture.md
│   ├── api.md
│   └── deployment.md
├── .github/
│   └── workflows/
│       └── ci.yml
├── AGENTS.md
├── .dockerignore
├── .editorconfig
├── .env.example
├── .gitignore
├── .prettierrc.json
├── eslint.config.js
├── Dockerfile
├── compose.yaml
├── package.json
├── package-lock.json
└── README.md
```
