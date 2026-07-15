# 🏋️ Treino — acompanhamento pessoal de academia

App web local, mobile-first, pra registrar treinos full body (seg/qua/sex),
lançar carga/séries/reps entre as séries, acompanhar assiduidade e ver a
evolução de carga e do peso corporal.

**Stack:** Next.js (App Router) + SQLite via Prisma. Single user, sem login.

## Como rodar

```bash
npm install
npm run db:setup   # cria o banco SQLite e popula os 6 exercícios do treino
npm run dev
```

Abra http://localhost:3000 — no celular, acesse pelo IP da sua máquina na
rede local (ex.: `http://192.168.0.10:3000`, rodando `npm run dev -- -H 0.0.0.0`).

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
  e `PesoCorporal`.
- O arquivo do banco (`prisma/dev.db`) fica fora do git.
- `npm run db:studio` abre o Prisma Studio pra inspecionar/editar os dados.
- Datas são salvas como texto `YYYY-MM-DD` na hora local da sua máquina.

## Scripts

| Script | O que faz |
|---|---|
| `npm run dev` | sobe o app em modo dev |
| `npm run db:setup` | `prisma db push` + seed dos 6 exercícios |
| `npm run db:seed` | roda só o seed (não duplica se já houver exercícios) |
| `npm run db:studio` | abre o Prisma Studio |
| `npm run build` / `start` | build e execução de produção |
