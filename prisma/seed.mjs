import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const exercicios = [
  {
    nome: "Agachamento livre / Leg Press",
    grupoMuscular: "Pernas",
    seriesAlvo: 3,
    repsAlvo: 12,
    descansoAlvo: "60-90s",
    gifUrl: "https://musclewiki.com/exercise/machine-leg-press",
    ordem: 1,
  },
  {
    nome: "Supino (Chest Press)",
    grupoMuscular: "Peito",
    seriesAlvo: 3,
    repsAlvo: 12,
    descansoAlvo: "60-90s",
    gifUrl: "https://musclewiki.com/exercise/machine-chest-press",
    ordem: 2,
  },
  {
    nome: "Puxada Frente (Pulldown)",
    grupoMuscular: "Costas",
    seriesAlvo: 3,
    repsAlvo: 12,
    descansoAlvo: "60-90s",
    gifUrl: "https://musclewiki.com/exercise/machine-pulldown",
    ordem: 3,
  },
  {
    nome: "Desenvolvimento de Ombro (máquina)",
    grupoMuscular: "Ombros",
    seriesAlvo: 3,
    repsAlvo: 12,
    descansoAlvo: "60-90s",
    gifUrl: "https://musclewiki.com/exercise/machine-overhand-overhead-press",
    ordem: 4,
  },
  {
    nome: "Remada Sentada",
    grupoMuscular: "Costas",
    seriesAlvo: 3,
    repsAlvo: 12,
    descansoAlvo: "60-90s",
    gifUrl: "https://musclewiki.com/exercise/machine-seated-cable-row",
    ordem: 5,
  },
  {
    nome: "Abdômen (Crunch)",
    grupoMuscular: "Core",
    seriesAlvo: 3,
    repsAlvo: 15,
    descansoAlvo: "45-60s",
    gifUrl: "https://musclewiki.com/exercise/crunches",
    ordem: 6,
  },
];

async function main() {
  const total = await prisma.exercicio.count();
  if (total > 0) {
    console.log(`Banco já tem ${total} exercícios — seed ignorado.`);
    return;
  }
  for (const ex of exercicios) {
    await prisma.exercicio.create({ data: ex });
  }
  console.log(`Seed concluído: ${exercicios.length} exercícios criados.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
