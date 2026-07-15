import { prisma } from "@/lib/prisma";
import {
  hojeISO,
  nomeDiaSemana,
  formatarLongo,
  ehDiaPlanejado,
} from "@/lib/datas";
import { salvarRegistro, concluirTreino } from "@/app/actions";
import { MediaExercicio } from "@/components/MediaExercicio";
import { BotaoSalvar } from "@/components/BotaoSalvar";

export const dynamic = "force-dynamic";

export default async function PaginaTreino() {
  const hoje = hojeISO();

  const [exercicios, treino] = await Promise.all([
    prisma.exercicio.findMany({ orderBy: { ordem: "asc" } }),
    prisma.treino.findUnique({
      where: { data: hoje },
      include: { registros: true },
    }),
  ]);

  // última carga registrada de cada exercício (antes de hoje), pra referência
  const ultimos = new Map<number, { cargaKg: number | null; data: string }>();
  const registrosAnteriores = await prisma.registroExercicio.findMany({
    where: { treino: { data: { lt: hoje } }, cargaKg: { not: null } },
    include: { treino: { select: { data: true } } },
    orderBy: { treino: { data: "desc" } },
  });
  for (const r of registrosAnteriores) {
    if (!ultimos.has(r.exercicioId)) {
      ultimos.set(r.exercicioId, { cargaKg: r.cargaKg, data: r.treino.data });
    }
  }

  const registroDe = (exercicioId: number) =>
    treino?.registros.find((r) => r.exercicioId === exercicioId);

  const feito = treino?.status === "feito";

  return (
    <div className="space-y-4">
      <header>
        <h1 className="text-2xl font-bold">Treino de hoje</h1>
        <p className="text-sm text-zinc-400">
          {nomeDiaSemana(hoje)}, {formatarLongo(hoje)}
          {!ehDiaPlanejado(hoje) && (
            <span className="ml-2 rounded bg-amber-900/60 px-1.5 py-0.5 text-xs text-amber-300">
              fora do plano seg/qua/sex — conta mesmo assim 💪
            </span>
          )}
        </p>
      </header>

      {feito && (
        <div className="rounded-xl border border-emerald-800 bg-emerald-950/60 p-3 text-sm text-emerald-300">
          ✅ Treino concluído. Bom trabalho!
        </div>
      )}

      {exercicios.map((ex) => {
        const reg = registroDe(ex.id);
        const ultimo = ultimos.get(ex.id);
        return (
          <section
            key={ex.id}
            className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-3"
          >
            <MediaExercicio url={ex.gifUrl} nome={ex.nome} />

            <div className="mt-3 flex items-baseline justify-between gap-2">
              <h2 className="font-semibold">{ex.nome}</h2>
              <span className="shrink-0 rounded bg-zinc-800 px-1.5 py-0.5 text-[11px] text-zinc-300">
                {ex.grupoMuscular}
              </span>
            </div>
            <p className="text-sm text-zinc-400">
              Alvo: {ex.seriesAlvo}×{ex.repsAlvo} · descanso {ex.descansoAlvo}
              {ultimo?.cargaKg != null && (
                <span className="ml-2 text-emerald-400">
                  último: {ultimo.cargaKg}kg
                </span>
              )}
            </p>
            {ex.observacao && (
              <p className="mt-1 text-xs text-zinc-500">{ex.observacao}</p>
            )}

            <form action={salvarRegistro} className="mt-3 space-y-2">
              <input type="hidden" name="data" value={hoje} />
              <input type="hidden" name="exercicioId" value={ex.id} />

              <div className="grid grid-cols-3 gap-2">
                <label className="text-xs text-zinc-400">
                  Carga (kg)
                  <input
                    name="cargaKg"
                    type="text"
                    inputMode="decimal"
                    defaultValue={reg?.cargaKg ?? ""}
                    placeholder={
                      ultimo?.cargaKg != null ? String(ultimo.cargaKg) : "—"
                    }
                    className="mt-1 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-2 py-2 text-center text-white"
                  />
                </label>
                <label className="text-xs text-zinc-400">
                  Séries
                  <input
                    name="seriesRealizadas"
                    type="text"
                    inputMode="numeric"
                    defaultValue={reg?.seriesRealizadas ?? ""}
                    placeholder={String(ex.seriesAlvo)}
                    className="mt-1 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-2 py-2 text-center text-white"
                  />
                </label>
                <label className="text-xs text-zinc-400">
                  Reps
                  <input
                    name="repsRealizadas"
                    type="text"
                    inputMode="numeric"
                    defaultValue={reg?.repsRealizadas ?? ""}
                    placeholder={String(ex.repsAlvo)}
                    className="mt-1 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-2 py-2 text-center text-white"
                  />
                </label>
              </div>

              <div className="flex gap-2">
                <select
                  name="rpe"
                  defaultValue={reg?.rpe ?? ""}
                  className="min-w-0 flex-1 rounded-lg border border-zinc-700 bg-zinc-950 px-2 py-2 text-sm text-white"
                >
                  <option value="">Sensação…</option>
                  <option value="leve">🟢 Leve</option>
                  <option value="media">🟡 Média</option>
                  <option value="pesada">🔴 Pesada</option>
                </select>
                <input
                  name="observacao"
                  type="text"
                  defaultValue={reg?.observacao ?? ""}
                  placeholder="Nota rápida"
                  className="min-w-0 flex-[2] rounded-lg border border-zinc-700 bg-zinc-950 px-2 py-2 text-sm text-white"
                />
              </div>

              <div className="flex items-center justify-between">
                {reg ? (
                  <span className="text-xs text-emerald-400">✓ registrado</span>
                ) : (
                  <span className="text-xs text-zinc-500">sem registro hoje</span>
                )}
                <BotaoSalvar>Salvar</BotaoSalvar>
              </div>
            </form>
          </section>
        );
      })}

      <form action={concluirTreino}>
        <input type="hidden" name="data" value={hoje} />
        <BotaoSalvar
          className={`w-full rounded-xl py-3 text-base font-bold ${
            feito
              ? "border border-zinc-700 bg-zinc-900 text-zinc-300"
              : "bg-emerald-600 text-white active:bg-emerald-700"
          } disabled:opacity-50`}
        >
          {feito ? "Desmarcar treino" : "Concluir treino ✅"}
        </BotaoSalvar>
      </form>
    </div>
  );
}
