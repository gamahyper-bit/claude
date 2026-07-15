"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { hojeISO, nomeDiaSemana } from "@/lib/datas";

function num(v: FormDataEntryValue | null): number | null {
  if (v === null) return null;
  const s = String(v).trim().replace(",", ".");
  if (s === "") return null;
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
}

function texto(v: FormDataEntryValue | null): string | null {
  const s = v === null ? "" : String(v).trim();
  return s === "" ? null : s;
}

async function garantirTreino(data: string) {
  return prisma.treino.upsert({
    where: { data },
    update: {},
    create: { data, diaSemana: nomeDiaSemana(data), status: "planejado" },
  });
}

export async function salvarRegistro(formData: FormData) {
  const data = texto(formData.get("data")) ?? hojeISO();
  const exercicioId = Number(formData.get("exercicioId"));
  if (!Number.isInteger(exercicioId)) return;

  const treino = await garantirTreino(data);
  const valores = {
    cargaKg: num(formData.get("cargaKg")),
    seriesRealizadas: num(formData.get("seriesRealizadas")),
    repsRealizadas: texto(formData.get("repsRealizadas")),
    rpe: texto(formData.get("rpe")),
    observacao: texto(formData.get("observacao")),
  };

  await prisma.registroExercicio.upsert({
    where: { treinoId_exercicioId: { treinoId: treino.id, exercicioId } },
    update: valores,
    create: { treinoId: treino.id, exercicioId, ...valores },
  });

  revalidatePath("/treino");
  revalidatePath("/");
}

export async function concluirTreino(formData: FormData) {
  const data = texto(formData.get("data")) ?? hojeISO();
  const treino = await garantirTreino(data);
  await prisma.treino.update({
    where: { id: treino.id },
    data: { status: treino.status === "feito" ? "planejado" : "feito" },
  });
  revalidatePath("/treino");
  revalidatePath("/historico");
  revalidatePath("/");
}

export async function criarExercicio(formData: FormData) {
  const maiorOrdem = await prisma.exercicio.aggregate({ _max: { ordem: true } });
  await prisma.exercicio.create({
    data: {
      nome: texto(formData.get("nome")) ?? "Novo exercício",
      grupoMuscular: texto(formData.get("grupoMuscular")) ?? "",
      seriesAlvo: num(formData.get("seriesAlvo")) ?? 3,
      repsAlvo: num(formData.get("repsAlvo")) ?? 12,
      descansoAlvo: texto(formData.get("descansoAlvo")) ?? "60-90s",
      gifUrl: texto(formData.get("gifUrl")),
      observacao: texto(formData.get("observacao")),
      ordem: (maiorOrdem._max.ordem ?? 0) + 1,
    },
  });
  revalidatePath("/exercicios");
  revalidatePath("/treino");
}

export async function atualizarExercicio(formData: FormData) {
  const id = Number(formData.get("id"));
  if (!Number.isInteger(id)) return;
  await prisma.exercicio.update({
    where: { id },
    data: {
      nome: texto(formData.get("nome")) ?? "Exercício",
      grupoMuscular: texto(formData.get("grupoMuscular")) ?? "",
      seriesAlvo: num(formData.get("seriesAlvo")) ?? 3,
      repsAlvo: num(formData.get("repsAlvo")) ?? 12,
      descansoAlvo: texto(formData.get("descansoAlvo")) ?? "60-90s",
      gifUrl: texto(formData.get("gifUrl")),
      observacao: texto(formData.get("observacao")),
      ordem: num(formData.get("ordem")) ?? 0,
    },
  });
  revalidatePath("/exercicios");
  revalidatePath("/treino");
  revalidatePath("/evolucao");
}

export async function excluirExercicio(formData: FormData) {
  const id = Number(formData.get("id"));
  if (!Number.isInteger(id)) return;
  // onDelete: Cascade — apaga também os registros históricos deste exercício
  await prisma.exercicio.delete({ where: { id } });
  revalidatePath("/exercicios");
  revalidatePath("/treino");
  revalidatePath("/evolucao");
}

export async function registrarPeso(formData: FormData) {
  const pesoKg = num(formData.get("pesoKg"));
  if (pesoKg === null || pesoKg <= 0) return;
  const data = texto(formData.get("data")) ?? hojeISO();
  await prisma.pesoCorporal.upsert({
    where: { data },
    update: { pesoKg },
    create: { data, pesoKg },
  });
  revalidatePath("/");
}
