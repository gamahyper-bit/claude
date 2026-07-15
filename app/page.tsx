import Link from "next/link";
import { prisma } from "@/lib/prisma";
import {
  hojeISO,
  planejadosDaSemana,
  proximoDiaPlanejado,
  nomeDiaSemana,
  formatarCurto,
  formatarLongo,
  calcularStreak,
  planejadosDoMes,
  NOMES_DIAS_CURTOS,
  diaSemana,
} from "@/lib/datas";
import { registrarPeso } from "@/app/actions";
import { BotaoSalvar } from "@/components/BotaoSalvar";

export const dynamic = "force-dynamic";

export default async function Dashboard() {
  const hoje = hojeISO();
  const semana = planejadosDaSemana(hoje);

  const [treinosFeitos, ultimoPeso] = await Promise.all([
    prisma.treino.findMany({ where: { status: "feito" }, select: { data: true } }),
    prisma.pesoCorporal.findFirst({ orderBy: { data: "desc" } }),
  ]);
  const diasFeitos = new Set(treinosFeitos.map((t) => t.data));

  const feitosNaSemana = semana.filter((d) => diasFeitos.has(d)).length;
  const proximo = proximoDiaPlanejado(hoje);
  const ehHoje = proximo === hoje;
  const streak = calcularStreak(diasFeitos, hoje);

  const mes = hoje.slice(0, 7);
  const planejadosMes = planejadosDoMes(mes).filter((d) => d <= hoje);
  const feitosMes = planejadosMes.filter((d) => diasFeitos.has(d)).length;
  const adesao =
    planejadosMes.length > 0
      ? Math.round((feitosMes / planejadosMes.length) * 100)
      : null;

  return (
    <div className="space-y-4">
      <header>
        <h1 className="text-2xl font-bold">Fala, monstro 💪</h1>
        <p className="text-sm text-zinc-400">
          {nomeDiaSemana(hoje)}, {formatarLongo(hoje)}
        </p>
      </header>

      <Link
        href="/treino"
        className="block rounded-2xl bg-emerald-600 p-4 text-white active:bg-emerald-700"
      >
        <div className="text-sm opacity-90">
          {ehHoje
            ? diasFeitos.has(hoje)
              ? "Treino de hoje concluído ✅"
              : "Hoje é dia de treino!"
            : `Próximo treino: ${nomeDiaSemana(proximo)} (${formatarCurto(proximo)})`}
        </div>
        <div className="text-lg font-bold">
          {ehHoje && !diasFeitos.has(hoje)
            ? "Ir pro treino →"
            : "Abrir tela de treino →"}
        </div>
      </Link>

      <section className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-3">
        <h2 className="mb-2 text-sm font-semibold text-zinc-300">
          Esta semana · {feitosNaSemana}/3 treinos
        </h2>
        <div className="flex gap-2">
          {semana.map((d) => {
            const feito = diasFeitos.has(d);
            const passado = d < hoje && !feito;
            return (
              <div
                key={d}
                className={`flex flex-1 flex-col items-center rounded-xl border p-2 ${
                  feito
                    ? "border-emerald-700 bg-emerald-950/60 text-emerald-300"
                    : passado
                      ? "border-red-900 bg-red-950/40 text-red-400"
                      : "border-zinc-700 text-zinc-300"
                } ${d === hoje ? "ring-2 ring-emerald-400" : ""}`}
              >
                <span className="text-xs">{NOMES_DIAS_CURTOS[diaSemana(d)]}</span>
                <span className="text-lg">{feito ? "✅" : passado ? "✗" : "·"}</span>
                <span className="text-[10px] text-zinc-500">{formatarCurto(d)}</span>
              </div>
            );
          })}
        </div>
      </section>

      <div className="grid grid-cols-2 gap-2">
        <Link
          href="/historico"
          className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-3 text-center"
        >
          <div className="text-2xl font-bold text-emerald-400">{streak} 🔥</div>
          <div className="text-xs text-zinc-400">streak</div>
        </Link>
        <Link
          href="/historico"
          className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-3 text-center"
        >
          <div className="text-2xl font-bold text-emerald-400">
            {adesao === null ? "—" : `${adesao}%`}
          </div>
          <div className="text-xs text-zinc-400">adesão no mês</div>
        </Link>
      </div>

      <section className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-3">
        <h2 className="mb-1 text-sm font-semibold text-zinc-300">⚖️ Peso corporal</h2>
        {ultimoPeso ? (
          <p className="text-sm text-zinc-400">
            Último:{" "}
            <span className="text-lg font-bold text-white">
              {ultimoPeso.pesoKg} kg
            </span>{" "}
            em {formatarCurto(ultimoPeso.data)} ·{" "}
            <Link href="/evolucao?ex=peso" className="text-emerald-400 underline">
              ver gráfico
            </Link>
          </p>
        ) : (
          <p className="text-sm text-zinc-500">Nenhum peso registrado ainda.</p>
        )}
        <form action={registrarPeso} className="mt-2 flex gap-2">
          <input type="hidden" name="data" value={hoje} />
          <input
            name="pesoKg"
            type="text"
            inputMode="decimal"
            placeholder="Peso de hoje (kg)"
            required
            className="flex-1 rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-white"
          />
          <BotaoSalvar>Registrar</BotaoSalvar>
        </form>
      </section>
    </div>
  );
}
