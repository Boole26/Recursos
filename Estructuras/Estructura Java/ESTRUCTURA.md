# Estructura Java

Árbol de carpetas de un proyecto con esta estructura. Las reglas para trabajar en él están en `AGENTS.md` (esta misma carpeta), que se copia a la raíz de cada proyecto.

```text
Proyecto Java & springboot/
├── src/
│   ├── main/
│   │   ├── java/com/company/app/
│   │   │   ├── Application.java
│   │   │   ├── shared/
│   │   │   │   ├── domain/
│   │   │   │   ├── exception/
│   │   │   │   └── util/
│   │   │   ├── modules/
│   │   │   │   ├── users/
│   │   │   │   │   ├── domain/
│   │   │   │   │   │   ├── model/User.java
│   │   │   │   │   │   ├── repository/UserRepository.java
│   │   │   │   │   │   └── exception/
│   │   │   │   │   ├── application/
│   │   │   │   │   │   ├── usecase/
│   │   │   │   │   │   │   ├── CreateUserUseCase.java
│   │   │   │   │   │   │   └── GetUserUseCase.java
│   │   │   │   │   │   ├── port/out/
│   │   │   │   │   │   └── dto/
│   │   │   │   │   └── infrastructure/
│   │   │   │   │       ├── web/
│   │   │   │   │       │   ├── UserController.java
│   │   │   │   │       │   ├── request/
│   │   │   │   │       │   ├── response/
│   │   │   │   │       │   └── UserWebMapper.java
│   │   │   │   │       └── persistence/
│   │   │   │   │           ├── UserJpaEntity.java
│   │   │   │   │           ├── UserJpaRepository.java
│   │   │   │   │           ├── UserRepositoryAdapter.java
│   │   │   │   │           └── UserPersistenceMapper.java
│   │   │   │   ├── auth/
│   │   │   │   └── products/
│   │   │   └── config/
│   │   │       ├── SecurityConfig.java
│   │   │       ├── CorsConfig.java
│   │   │       ├── OpenApiConfig.java
│   │   │       └── BeanConfig.java
│   │   └── resources/
│   │       ├── application.yml
│   │       ├── application-dev.yml
│   │       ├── application-prod.yml
│   │       └── db/migration/
│   │           └── V1__create_users.sql
│   └── test/
│       └── java/com/company/app/
│           ├── unit/
│           └── integration/
├── docker/
├── docs/
│   ├── architecture.md
│   ├── coding-standards.md
│   └── deployment.md
├── .github/workflows/ci.yml
├── AGENTS.md
├── .env.example
├── .gitignore
├── .dockerignore
├── Dockerfile
├── compose.yaml
├── pom.xml
├── mvnw
├── mvnw.cmd
└── README.md
```
