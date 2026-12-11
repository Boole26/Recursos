# SQL SERVER

Árbol de carpetas de un proyecto con esta estructura. Las reglas para trabajar en él están en `AGENTS.md` (esta misma carpeta), que se copia a la raíz de cada proyecto.

```text
SQL SERVER/
│
├── database/
│   ├── migrations/
│   │   ├── V001__create_users.sql
│   │   ├── V002__create_roles.sql
│   │   ├── V003__create_user_roles.sql
│   │   ├── V004__create_indexes.sql
│   │   └── V005__create_stored_procedures.sql
│   │
│   ├── seeds/
│   │   ├── 001_roles.sql
│   │   ├── 002_permissions.sql
│   │   └── 003_default_settings.sql
│   │
│   ├── scripts/
│   │   ├── init/
│   │   │   ├── 00_create_database.sql
│   │   │   └── 01_initialize.sql
│   │   │
│   │   ├── maintenance/
│   │   ├── diagnostics/
│   │   └── backups/
│   │
│   └── tests/
│
├── docker/
│   ├── compose.yaml
│   └── init/
│       └── wait-for-sql.sh
│
├── docs/
│   ├── architecture.md
│   ├── naming-conventions.md
│   ├── data-dictionary.md
│   └── er-diagram.md
│
├── .env.example
├── .gitignore
├── AGENTS.md
└── README.md
```
