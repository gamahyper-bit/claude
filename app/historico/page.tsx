import Link from "next/link";
import { prisma } from "@/lib/prisma";
import {
  hojeISO,
  paraISO,
  ehDiaPlanejado,
  planejadosDoMes,
  calcularStreak,
  formatarCurto,
  NOMES_MESES,
  NOMES_DIAS_CURTOS,
} from "@/lib/datas";

export const dynamic = "force-dynamic";

function mesValido(m: string | undefined): string {
  if (m && /^\d{4}-\d{2}$/.test(m)) return m;
  return hojeISO().slice(0, 7);
}

function mesVizinho(mesISO: string, delta: number): string {
  const [y, m] = mesISO.split("-").map(Number);
  const d = new Date(y, m - 1 + delta, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

export default async function PaginaHistorico({
  searchParams,
}: {
  searchParams: Promise<{ m?: string }>;
}) {
  const { m } = await searchParams;
  const mes = mesValido(m);
  const hoje = hojeISO();
  const [ano, mesNum] = mes.split("-").map(Number);

  const treinosFeitos = await prisma.treino.findMany({
    where: { status: "feito" },
    select: { data: true },
  });
  const diasFeitos = new Set(treinosFeitos.map((t) => t.data));

  const streak = calcularStreak(diasFeitos, hoje);

  // adesão do mês exibido: planejados até hoje (ou o mês todo, se já passou)
  const planejados = planejadosDoMes(mes).filter((d) => d <= hoje);
  const feitosNoPlano = planejados.filter((d) => diasFeitos.has(d)).length;
  const adesao =
    planejados.length > 0
      ? Math.round((feitosNoPlano / planejados.length) * 100)
      : null;

  // grade do calendário
  const primeiroDia = new Date(ano, mesNum - 1, 1);
  const totalDias = new Date(ano, mesNum, 0).getDate();
  const offsetInicio = primeiroDia.getDay(); // domingo = 0
  const celulas: (string | null)[] = [
    ...Array(offsetInicio).fill(null),
    ...Array.from({ length: totalDias }, (_, i) =>
      paraISO(new Date(ano, mesNum - 1, i + 1)),
    ),
  ];

  const treinosDoMes = await prisma.treino.findMany({
    where: { data: { startsWith: mes }, status: "feito" },
    include: { registros: { include: { exercicio: true } } },
    orderBy: { data: "desc" },
  });

  return (
    <div className="space-y-4">
      <header>
        <h1 className="text-2xl font-bold">Histórico</h1>
        <p className="text-sm text-zinc-400">Plano: segunda, quarta e sexta.</p>
      </header>

      <div className="grid grid-cols-2 gap-2">
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-3 text-center">
          <div className="text-3xl font-bold text-emerald-400">
            {streak} <span className="text-base">🔥</span>
          </div>
          <div className="text-xs text-zinc-400">streak (treinos seguidos)</div>
        </div>
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-3 text-center">
          <div className="text-3xl font-bold text-emerald-400">
            {adesao === null ? "—" : `${adesao}%`}
          </div>
          <div className="text-xs text-zinc-400">
            adesão no mês ({feitosNoPlano}/{planejados.length})
          </div>
        </div>
      </div>

      <section className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-3">
        <div className="mb-2 flex items-center justify-between">
          <Link
            href={`/historico?m=${mesVizinho(mes, -1)}`}
            className="rounded-lg px-3 py-1 text-zinc-300 active:bg-zinc-800"
          >
            ←
          </Link>
          <h2 className="font-semibold">
            {NOMES_MESES[mesNum - 1]} {ano}
          </h2>
          <Link
            href={`/historico?m=${mesVizinho(mes, 1)}`}
            className="rounded-lg px-3 py-1 text-zinc-300 active:bg-zinc-800"
          >
            →
          </Link>
        </div>

        <div className="grid grid-cols-7 gap-1 text-center text-[11px] text-zinc-500">
          {NOMES_DIAS_CURTOS.map((d) => (
            <div key={d} className="py-1">
              {d}
            </div>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-1">
          {celulas.map((dia, i) => {
            if (!dia) return <div key={`v-${i}`} />;
            const feito = diasFeitos.has(dia);
            const planejado = ehDiaPlanejado(dia);
            const passado = dia < hoje;
            const ehHoje = dia === hoje;

            let estilo = "text-zinc-500"; // dia comum
            if (feito) estilo = "bg-emerald-600 font-bold text-white";
            else if (planejado && passado)
              estilo = "bg-red-950 text-red-400 line-through";
            else if (planejado)
              estilo = "border border-dashed border-zinc-600 text-zinc-300";

            return (
              <div
                key={dia}
                className={`flex aspect-square items-center justify-center rounded-lg text-sm ${estilo} ${
                  ehHoje ? "ring-2 ring-emerald-400" : ""
                }`}
              >
                {Number(dia.slice(8))}
              </div>
            );
          })}
        </div>

        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-zinc-400">
          <span>
            <span className="mr-1 inline-block h-3 w-3 rounded bg-emerald-600 align-middle" />
            treinou
          </span>
          <span>
            <span className="mr-1 inline-block h-3 w-3 rounded bg-red-950 align-middle" />
            planejado, faltou
          </span>
          <span>
            <span className="mr-1 inline-block h-3 w-3 rounded border border-dashed border-zinc-600 align-middle" />
            planejado
          </span>
        </div>
      </section>

      <section className="space-y-2">
        <h2 className="font-semibold">Treinos do mês</h2>
        {treinosDoMes.length === 0 && (
          <p className="text-sm text-zinc-500">Nenhum treino concluído neste mês.</p>
        )}
        {treinosDoMes.map((t) => (
          <details
            key={t.id}
            className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-3"
          >
            <summary className="cursor-pointer text-sm">
              <span className="font-semibold">
                {t.diaSemana}, {formatarCurto(t.data)}
              </span>{" "}
              <span className="text-zinc-400">
                · {t.registros.length} exercício(s) registrado(s)
              </span>
            </summary>
            <ul className="mt-2 space-y-1 text-sm text-zinc-300">
              {t.registros.map((r) => (
                <li key={r.id}>
                  {r.exercicio.nome}:{" "}
                  <span className="text-emerald-400">
                    {r.cargaKg != null ? `${r.cargaKg}kg` : "—"}
                  </span>
                  {r.seriesRealizadas != null && ` · ${r.seriesRealizadas} séries`}
                  {r.repsRealizadas && ` · ${r.repsRealizadas} reps`}
                  {r.rpe && ` · ${r.rpe}`}
                  {r.observacao && (
                    <span className="text-zinc-500"> — {r.observacao}</span>
                  )}
                </li>
              ))}
              {t.registros.length === 0 && (
                <li className="text-zinc-500">sem registros de carga</li>
              )}
            </ul>
          </details>
        ))}
      </section>
    </div>
  );
}
