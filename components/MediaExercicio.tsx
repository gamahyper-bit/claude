/**
 * Mostra a demonstração do exercício.
 * - URL terminando em .gif → imagem embutida (gif já toca em loop)
 * - .mp4 / .webm → vídeo embutido em loop, sem som
 * - qualquer outra URL (ex.: página do MuscleWiki) → link "ver demonstração"
 */
export function MediaExercicio({
  url,
  nome,
}: {
  url: string | null;
  nome: string;
}) {
  if (!url) {
    return (
      <div className="flex h-40 items-center justify-center rounded-xl bg-zinc-900 text-4xl">
        🏋️
      </div>
    );
  }

  const limpa = url.split("?")[0].toLowerCase();

  if (limpa.endsWith(".gif") || limpa.endsWith(".webp") || limpa.endsWith(".png") || limpa.endsWith(".jpg") || limpa.endsWith(".jpeg")) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={url}
        alt={`Demonstração: ${nome}`}
        loading="lazy"
        className="h-40 w-full rounded-xl bg-zinc-900 object-contain"
      />
    );
  }

  if (limpa.endsWith(".mp4") || limpa.endsWith(".webm")) {
    return (
      <video
        src={url}
        autoPlay
        loop
        muted
        playsInline
        className="h-40 w-full rounded-xl bg-zinc-900 object-contain"
      />
    );
  }

  return (
    <a
      href={url}
      target="_blank"
      rel="noreferrer"
      className="flex h-40 flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-zinc-700 bg-zinc-900 text-zinc-300"
    >
      <span className="text-3xl">🎬</span>
      <span className="text-sm underline">Ver demonstração ↗</span>
      <span className="px-4 text-center text-[11px] text-zinc-500">
        Cole uma URL direta de .gif ou .mp4 na biblioteca pra ver embutido aqui
      </span>
    </a>
  );
}
