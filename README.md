# 🏋️ Treino — acompanhamento pessoal de academia

App web mobile-first pra registrar treinos full body (seg/qua/sex),
lançar carga/séries/reps entre as séries, acompanhar assiduidade e ver a
evolução de carga e do peso corporal.

**Stack:** Next.js (App Router) + PostgreSQL via Prisma. Single user, sem login
(protegido por senha via `APP_PASSWORD` quando publicado).

## Como rodar

Precisa de uma connection string de Postgres. O mais simples é criar um banco
grátis no [Neon](https://neon.tech) (ou usar o Postgres da Vercel) e apontar
tanto o local quanto o deploy pra ele — assim PC e celular veem os mesmos dados.

```bash
npm install
cp .env.example .env         # cole sua DATABASE_URL do Neon no .env
npm run db:setup             # cria as tabelas e popula os 6 exercícios
npm run dev
```

Abra http://localhost:3000.

## Publicar na Vercel (acessar do celular de qualquer lugar)

1. Crie um Postgres grátis no [Neon](https://neon.tech) e copie a connection
   string (com `?sslmode=require`).
2. Importe este repositório na [Vercel](https://vercel.com/new).
3. Em **Settings → Environment Variables**, adicione:
   - `DATABASE_URL` = a connection string do Neon
   - `APP_PASSWORD` = uma senha sua (o navegador vai pedir ao abrir o app)
4. Faça o deploy. O build (`vercel-build`) já cria as tabelas e roda o seed.
5. Abra a URL da Vercel no celular, digite a senha e adicione à tela inicial
   ("Adicionar à Tela de Início") pra usar como um app.

## Telas

- **Início** (`/`): resumo da semana (seg/qua/sex), próximo treino, streak,
  adesão do mês e registro rápido de peso corporal.
- **Treino** (`/treino`): os 6 exercícios do dia em cards com a demonstração,
  metas de séries/reps/descanso, campos de carga/séries/reps/sensação/nota
  (salva por exercício) e botão de concluir treino.
- **Histórico** (`/historico`): calendário do mês (treinou / faltou /
  planejado), streak e % de adesão, com a lista dos treinos e cargas do mês.
- **Evolução** (`/evolucao`): gráfico de linha da carga por exercício ao longo
  das semanas, mais o gráfico do peso corporal.
- **Exercícios** (`/exercicios`): biblioteca com CRUD — edite nome, grupo,
  metas, descanso, observação e o link do GIF.

## Sobre os GIFs

O card embute a mídia quando a URL é um **arquivo direto** (`.gif`, `.mp4`,
`.webm` — toca em loop, sem som). URLs de páginas (como as do MuscleWiki que
vieram no seed) aparecem como link "Ver demonstração ↗", porque o MuscleWiki
não permite embutir a página. Pra ver o movimento direto no card, abra a
página do exercício, copie o endereço do vídeo/GIF (toque longo → copiar
endereço da mídia) e cole no campo de URL na tela **Exercícios**.

## Banco de dados

- `prisma/schema.prisma` — modelos `Exercicio`, `Treino`, `RegistroExercicio`
  e `PesoCorporal` (PostgreSQL).
- A `DATABASE_URL` fica no `.env` (fora do git) — use um Postgres do Neon/Vercel.
- `npm run db:studio` abre o Prisma Studio pra inspecionar/editar os dados.
- Datas são salvas como texto `YYYY-MM-DD` na hora local.

## Scripts

| Script | O que faz |
|---|---|
| `npm run dev` | sobe o app em modo dev |
| `npm run db:setup` | `prisma db push` + seed dos 6 exercícios |
| `npm run db:seed` | roda só o seed (não duplica se já houver exercícios) |
| `npm run db:studio` | abre o Prisma Studio |
| `npm run build` / `start` | build e execução de produção |
