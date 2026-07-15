"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const abas = [
  { href: "/", rotulo: "Início", icone: "🏠" },
  { href: "/treino", rotulo: "Treino", icone: "🏋️" },
  { href: "/historico", rotulo: "Histórico", icone: "📅" },
  { href: "/evolucao", rotulo: "Evolução", icone: "📈" },
  { href: "/exercicios", rotulo: "Exercícios", icone: "📚" },
];

export function Nav() {
  const pathname = usePathname();
  return (
    <nav className="fixed inset-x-0 bottom-0 z-10 border-t border-zinc-800 bg-zinc-950/95 backdrop-blur">
      <div className="mx-auto flex max-w-lg items-stretch justify-between px-2 pb-[env(safe-area-inset-bottom)]">
        {abas.map((aba) => {
          const ativa =
            aba.href === "/" ? pathname === "/" : pathname.startsWith(aba.href);
          return (
            <Link
              key={aba.href}
              href={aba.href}
              className={`flex flex-1 flex-col items-center gap-0.5 py-2 text-[11px] ${
                ativa ? "text-emerald-400" : "text-zinc-400"
              }`}
            >
              <span className="text-lg leading-none">{aba.icone}</span>
              {aba.rotulo}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
