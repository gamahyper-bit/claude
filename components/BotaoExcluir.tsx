"use client";

export function BotaoExcluir({ mensagem }: { mensagem: string }) {
  return (
    <button
      type="submit"
      onClick={(e) => {
        if (!confirm(mensagem)) e.preventDefault();
      }}
      className="rounded-lg border border-red-900 px-3 py-2 text-sm text-red-400 active:bg-red-950"
    >
      Excluir
    </button>
  );
}
