import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { GraficoLinha, type Ponto } from "@/components/GraficoLinha";

export const dynamic = "force-dynamic";

export default async function PaginaEvolucao({
  searchParams,
}: {
  searchParams: Promise<{ ex?: string }>;
}) {
  const { ex } = await searchParams;
  const exercicios = await prisma.exercicio.findMany({
    orderBy: { ordem: "asc" },
    select: { id: true, nome: true },
  });

  const ehPeso = ex === "peso";
  const exercicioId =
    !ehPeso && ex && exercicios.some((e) => e.id === Number(ex))
      ? Number(ex)
      : (exercicios[0]?.id ?? null);

  let pontos: Ponto[] = [];
  let titulo = "";
  let unidade = "kg";

  if (ehPeso) {
    const pesos = await prisma.pesoCorporal.findMany({ orderBy: { data: "asc" } });
    pontos = pesos.map((p) => ({ data: p.data, valor: p.pesoKg }));
    titulo = "Peso corporal";
  } else if (exercicioId !== null) {
    const registros = await prisma.registroExercicio.findMany({
      where: { exercicioId, cargaKg: { not: null } },
      include: { treino: { select: { data: true } } },
      orderBy: { treino: { data: "asc" } },
    });
    pontos = registros.map((r) => ({ data: r.treino.data, valor: r.cargaKg! }));
    titulo = exercicios.find((e) => e.id === exercicioId)?.nome ?? "";
  }

  const delta =
    pontos.length >= 2
      ? Math.round((pontos[pontos.length - 1].valor - pontos[0].valor) * 10) / 10
      : null;

  return (
    <div className="space-y-4">
      <header>
        <h1 className="text-2xl font-bold">Evolução</h1>
        <p className="text-sm text-zinc-400">
          Progressão de carga por exercício ao longo das semanas.
        </p>
      </header>

      <div className="flex flex-wrap gap-2">
        {exercicios.map((e) => (
          <Link
            key={e.id}
            href={`/evolucao?ex=${e.id}`}
            className={`rounded-full px-3 py-1.5 text-xs ${
              !ehPeso && e.id === exercicioId
                ? "bg-emerald-600 font-semibold text-white"
                : "border border-zinc-700 text-zinc-300"
            }`}
          >
            {e.nome}
          </Link>
        ))}
        <Link
          href="/evolucao?ex=peso"
          className={`rounded-full px-3 py-1.5 text-xs ${
            ehPeso
              ? "bg-emerald-600 font-semibold text-white"
              : "border border-zinc-700 text-zinc-300"
          }`}
        >
          ⚖️ Peso corporal
        </Link>
      </div>

      {delta !== null && (
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-3 text-center">
          <div
            className={`text-3xl font-bold ${
              // pra peso corporal, descer é bom; pra carga, subir é bom
              (ehPeso ? delta <= 0 : delta >= 0)
                ? "text-emerald-400"
                : "text-amber-400"
            }`}
          >
            {delta > 0 ? "+" : ""}
            {delta} kg
          </div>
          <div className="text-xs text-zinc-400">
            do primeiro ao último registro ({pontos[0].valor} →{" "}
            {pontos[pontos.length - 1].valor} kg)
          </div>
        </div>
      )}

      <GraficoLinha pontos={pontos} unidade="kg" titulo={titulo || unidade} />
    </div>
  );
}
