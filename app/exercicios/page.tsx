import { prisma } from "@/lib/prisma";
import {
  criarExercicio,
  atualizarExercicio,
  excluirExercicio,
} from "@/app/actions";
import { MediaExercicio } from "@/components/MediaExercicio";
import { BotaoSalvar } from "@/components/BotaoSalvar";
import { BotaoExcluir } from "@/components/BotaoExcluir";

export const dynamic = "force-dynamic";

const estiloInput =
  "mt-1 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-2 py-2 text-sm text-white";

function CamposExercicio({
  ex,
}: {
  ex?: {
    nome: string;
    grupoMuscular: string;
    seriesAlvo: number;
    repsAlvo: number;
    descansoAlvo: string;
    gifUrl: string | null;
    observacao: string | null;
    ordem: number;
  };
}) {
  return (
    <div className="space-y-2">
      <label className="block text-xs text-zinc-400">
        Nome
        <input name="nome" defaultValue={ex?.nome ?? ""} required className={estiloInput} />
      </label>
      <div className="grid grid-cols-2 gap-2">
        <label className="block text-xs text-zinc-400">
          Grupo muscular
          <input name="grupoMuscular" defaultValue={ex?.grupoMuscular ?? ""} className={estiloInput} />
        </label>
        <label className="block text-xs text-zinc-400">
          Descanso alvo
          <input name="descansoAlvo" defaultValue={ex?.descansoAlvo ?? "60-90s"} className={estiloInput} />
        </label>
      </div>
      <div className="grid grid-cols-3 gap-2">
        <label className="block text-xs text-zinc-400">
          Séries alvo
          <input name="seriesAlvo" type="text" inputMode="numeric" defaultValue={ex?.seriesAlvo ?? 3} className={estiloInput} />
        </label>
        <label className="block text-xs text-zinc-400">
          Reps alvo
          <input name="repsAlvo" type="text" inputMode="numeric" defaultValue={ex?.repsAlvo ?? 12} className={estiloInput} />
        </label>
        <label className="block text-xs text-zinc-400">
          Ordem
          <input name="ordem" type="text" inputMode="numeric" defaultValue={ex?.ordem ?? 0} className={estiloInput} />
        </label>
      </div>
      <label className="block text-xs text-zinc-400">
        URL do GIF / vídeo (link direto .gif ou .mp4 aparece embutido)
        <input name="gifUrl" defaultValue={ex?.gifUrl ?? ""} className={estiloInput} />
      </label>
      <label className="block text-xs text-zinc-400">
        Observação
        <input name="observacao" defaultValue={ex?.observacao ?? ""} className={estiloInput} />
      </label>
    </div>
  );
}

export default async function PaginaExercicios() {
  const exercicios = await prisma.exercicio.findMany({
    orderBy: { ordem: "asc" },
  });

  return (
    <div className="space-y-4">
      <header>
        <h1 className="text-2xl font-bold">Exercícios</h1>
        <p className="text-sm text-zinc-400">
          Sua biblioteca — edite metas, troque exercícios e cole links de GIF.
        </p>
      </header>

      <details className="rounded-2xl border border-emerald-800 bg-zinc-900/60 p-3">
        <summary className="cursor-pointer font-semibold text-emerald-400">
          + Adicionar exercício
        </summary>
        <form action={criarExercicio} className="mt-3 space-y-3">
          <CamposExercicio />
          <BotaoSalvar>Adicionar</BotaoSalvar>
        </form>
      </details>

      {exercicios.map((ex) => (
        <details
          key={ex.id}
          className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-3"
        >
          <summary className="cursor-pointer">
            <span className="font-semibold">{ex.nome}</span>{" "}
            <span className="text-xs text-zinc-400">
              · {ex.grupoMuscular} · {ex.seriesAlvo}×{ex.repsAlvo} ·{" "}
              {ex.descansoAlvo}
            </span>
          </summary>

          <div className="mt-3 space-y-3">
            <MediaExercicio url={ex.gifUrl} nome={ex.nome} />
            <form action={atualizarExercicio} className="space-y-3">
              <input type="hidden" name="id" value={ex.id} />
              <CamposExercicio ex={ex} />
              <div className="flex justify-end">
                <BotaoSalvar>Salvar alterações</BotaoSalvar>
              </div>
            </form>
            <form action={excluirExercicio} className="flex justify-end">
              <input type="hidden" name="id" value={ex.id} />
              <BotaoExcluir
                mensagem={`Excluir "${ex.nome}"? Isso apaga também todo o histórico de cargas dele.`}
              />
            </form>
          </div>
        </details>
      ))}
    </div>
  );
}
