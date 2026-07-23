# Kit portável — Login Microsoft (SSO) com Auth.js v5 + Next.js

Recriação copiável da integração de login corporativo via **Microsoft Entra ID
(Azure AD)** com **Auth.js v5** (`next-auth`), baseada na doc do FarmaDesk.
Copie estes arquivos para o seu projeto Next.js (App Router) e siga o passo a passo.

> Além de reproduzir a doc original, este kit **corrige lacunas** que impediriam
> o código de compilar/rodar como estava. Veja a seção
> [Correções em relação à doc original](#correções-em-relação-à-doc-original).

## O que este kit entrega

- Login único via **"Entrar com conta Microsoft"** (OIDC), **sem senha**.
- **Sessão em JWT** (cookie `httpOnly`), sem tabelas de sessão no banco.
- **Provisionamento just-in-time**: primeiro login cria usuário `PENDING`
  (ou `ADMIN`/`ACTIVE` se estiver em `ADMIN_EMAIL`).
- **Restrição por domínio** de e-mail (`ALLOWED_EMAIL_DOMAIN`).
- Proteção em 2 camadas: proxy/middleware (otimista) + DAL (definitiva).

## Mapa de arquivos

| Arquivo | Papel |
|---|---|
| `app/lib/auth.config.ts` | Config base do provider + callback `authorized` (roda no proxy) |
| `app/lib/auth.ts` | Instância do Auth.js + callbacks de negócio (`signIn`/`jwt`) |
| `app/lib/prisma.ts` | Singleton do Prisma Client **(faltava na doc original)** |
| `app/lib/dal.ts` | `verifySession()` / `verifyAdmin()` para Server Components |
| `app/api/auth/[...nextauth]/route.ts` | Endpoints do Auth.js |
| `app/actions/auth.ts` | Server Action de logout |
| `app/(auth)/login/page.tsx` | Tela de login + tratamento de erros |
| `proxy.ts` | Proteção de rotas (Next 16; use `middleware.ts` em versões anteriores) |
| `types/next-auth.d.ts` | Augmentação de tipos **(faltava na doc original)** |
| `prisma/schema.prisma` | Model `User` com `role`/`status` |
| `.env.local.example` | Modelo das variáveis de ambiente |

## Passo a passo

### 1. Azure Portal (Entra ID)

1. [Azure Portal](https://portal.azure.com) → **Microsoft Entra ID** →
   **App registrations** → **New registration**.
2. Nome (ex.: `MeuApp`), tipo de conta: **single-tenant** (só este diretório).
3. **Redirect URI** → plataforma **Web**:
   - Produção: `https://SEU-DOMINIO/api/auth/callback/microsoft-entra-id`
   - Dev: `http://localhost:3000/api/auth/callback/microsoft-entra-id`
4. Anote **Application (client) ID** e **Directory (tenant) ID** (aba *Overview*).
5. **Certificates & secrets** → **New client secret** → copie o **Value** na hora
   (não é exibido de novo).
6. (Opcional) **API permissions** → confirme `User.Read` (Microsoft Graph, delegada).

### 2. Instalar dependências

```bash
npm i next-auth@beta        # Auth.js v5 (>= 5.0.0-beta.31)
npm i @prisma/client        # se ainda não tiver
npm i -D prisma
```

### 3. Copiar os arquivos

Copie o conteúdo desta pasta para a **raiz** do seu projeto, preservando a
estrutura (`app/lib/...`, `app/api/...`, `proxy.ts`, `types/...`).

> Os imports usam o alias `@/*`. Garanta no seu `tsconfig.json`:
> ```json
> "paths": { "@/*": ["./*"] }
> ```
> e que a pasta `types/` esteja no `include` (o padrão `"**/*.ts"` já cobre).

### 4. Variáveis de ambiente

Copie `.env.local.example` para `.env.local` e preencha. O `issuer` é:
```
https://login.microsoftonline.com/<Directory (tenant) ID>/v2.0
```

> ⚠️ A doc do FarmaDesk avisa que o `.env.example` do projeto original estava
> **desatualizado**. Use `.env.local.example` deste kit como referência.

### 5. Banco (Prisma)

Adicione o model `User` (arquivo `prisma/schema.prisma`) ao seu schema, depois:
```bash
npx prisma generate
npx prisma db push
```

### 6. Rotas protegidas

Crie as rotas que o fluxo referencia: `/dashboard` (usuário) e `/admin` (admin).
Nos layouts respectivos, chame a DAL como defesa em profundidade:
```ts
// app/(user)/layout.tsx
import { verifySession } from '@/app/lib/dal'
export default async function Layout({ children }) {
  await verifySession()
  return <>{children}</>
}
// app/(admin)/layout.tsx → use verifyAdmin()
```

## Fluxo (clique → sessão)

1. Rota protegida sem login → `proxy.ts` redireciona para `/login`.
2. Clique no botão → `signIn('microsoft-entra-id')` → tela da Microsoft
   (escopos `openid profile email User.Read`; MFA é controlado pelo tenant).
3. Callback `…/api/auth/callback/microsoft-entra-id` recebe o `code`.
4. Auth.js troca por tokens e roda os callbacks: `signIn` (valida domínio,
   provisiona/bloqueia) → `jwt` (grava `id`/`role`) → `session` (expõe na app).
5. Cookie `httpOnly` (JWT) é criado; redireciona para `/dashboard` ou `/admin`.
6. Logout: Server Action chama `signOut({ redirectTo: '/login' })`.

## Aprovação de novos usuários

Todo primeiro login (fora de `ADMIN_EMAIL`) cria registro `PENDING`. Um admin
precisa mudar o `status` para `ACTIVE` (ex.: painel `/admin`) antes do acesso.
Enquanto isso, a tela de login mostra "Aguardando aprovação do administrador."

## Correções em relação à doc original

A doc do FarmaDesk é boa, mas ao recriar tal e qual **não compilaria/rodaria**.
Ajustes aplicados neste kit:

1. **`types/next-auth.d.ts` (novo).** A doc usa `session.user.id/role` e
   `token.userId/role`, que **não existem** nos tipos padrão do Auth.js → erro de
   TypeScript. Adicionada a augmentação de tipos (declaration merging).
2. **`app/lib/prisma.ts` (novo).** `auth.ts` importa `./prisma`, mas a doc não
   mostrava esse arquivo. Incluído singleton (seguro para hot-reload).
3. **`AUTH_TRUST_HOST`.** A doc menciona que "pode ser necessário" atrás de
   proxy; incluído (comentado) no `.env.local.example` para não esquecer.
4. **`.filter(Boolean)` em `ADMIN_EMAIL`.** Evita que um valor vazio/vírgula
   sobrando vire um "e-mail" `""` na allowlist de admin.
5. **`searchParams` assíncrono.** Em Next.js 15/16 `searchParams` é `Promise`;
   a página de login já faz `await searchParams` (a doc não deixava explícito).
6. **`proxy.ts` vs `middleware.ts`.** Mantido o padrão Next 16 (`proxy`), com
   nota de como reverter para `middleware.ts` em versões anteriores.

## Observações de segurança

- **`AUTH_SECRET`** deve ser único por ambiente e nunca versionado; rotacioná-lo
  invalida todas as sessões ativas.
- A checagem do proxy é **otimista** (só lê o cookie). Se um usuário for
  `DISABLED` depois de logado, o cookie ainda vale até expirar — a DAL é quem
  barra de fato no acesso ao Server Component. Para revogação imediata, seria
  preciso checar o status no banco por requisição (custo maior).
- Confirme se o `matcher` do `proxy.ts` cobre as rotas do seu app e deixa
  `api/auth` de fora (senão o próprio fluxo de login é bloqueado).
