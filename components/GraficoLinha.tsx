"use client";

import { useState } from "react";
import { formatarCurto } from "@/lib/datas";

export type Ponto = { data: string; valor: number };

const COR_SERIE = "#059669"; // validada p/ contraste no fundo escuro

/**
 * Gráfico de linha simples em SVG, série única, mobile-first.
 * Toque/hover num ponto mostra o valor; tabela de dados embaixo.
 */
export function GraficoLinha({
  pontos,
  unidade,
  titulo,
}: {
  pontos: Ponto[];
  unidade: string;
  titulo: string;
}) {
  const [ativo, setAtivo] = useState<number | null>(null);

  if (pontos.length === 0) {
    return (
      <p className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-4 text-sm text-zinc-500">
        Sem registros ainda — salve uma carga na tela de treino e o gráfico
        aparece aqui.
      </p>
    );
  }

  const W = 360;
  const H = 200;
  const pad = { top: 16, right: 16, bottom: 24, left: 34 };

  const valores = pontos.map((p) => p.valor);
  let min = Math.min(...valores);
  let max = Math.max(...valores);
  if (min === max) {
    min -= 1;
    max += 1;
  }
  const folga = (max - min) * 0.1;
  min -= folga;
  max += folga;

  const x = (i: number) =>
    pontos.length === 1
      ? W / 2
      : pad.left + (i / (pontos.length - 1)) * (W - pad.left - pad.right);
  const y = (v: number) =>
    pad.top + (1 - (v - min) / (max - min)) * (H - pad.top - pad.bottom);

  const caminho = pontos
    .map((p, i) => `${i === 0 ? "M" : "L"}${x(i).toFixed(1)},${y(p.valor).toFixed(1)}`)
    .join(" ");

  // linhas de grade horizontais (3 valores redondos)
  const grades = [0.25, 0.5, 0.75].map((f) => {
    const v = min + f * (max - min);
    return { v: Math.round(v * 10) / 10, y: y(min + f * (max - min)) };
  });

  const iMax = valores.indexOf(Math.max(...valores));
  const iUlt = pontos.length - 1;

  return (
    <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-3">
      <h3 className="mb-1 text-sm font-semibold text-zinc-200">{titulo}</h3>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full touch-manipulation"
        role="img"
        aria-label={`${titulo}: ${pontos.length} registros, último ${pontos[iUlt].valor}${unidade}`}
        onMouseLeave={() => setAtivo(null)}
      >
        {grades.map((g, i) => (
          <g key={i}>
            <line
              x1={pad.left}
              x2={W - pad.right}
              y1={g.y}
              y2={g.y}
              stroke="#27272a"
              strokeWidth="1"
            />
            <text x={pad.left - 5} y={g.y + 3} textAnchor="end" fontSize="9" fill="#71717a">
              {g.v}
            </text>
          </g>
        ))}

        <path d={caminho} fill="none" stroke={COR_SERIE} strokeWidth="2" strokeLinejoin="round" />

        {pontos.map((p, i) => (
          <g key={p.data}>
            {/* alvo de toque maior que o ponto */}
            <circle
              cx={x(i)}
              cy={y(p.valor)}
              r="14"
              fill="transparent"
              onClick={() => setAtivo(ativo === i ? null : i)}
              onMouseEnter={() => setAtivo(i)}
            />
            <circle
              cx={x(i)}
              cy={y(p.valor)}
              r={ativo === i ? 5.5 : 4}
              fill={COR_SERIE}
              stroke="#09090b"
              strokeWidth="2"
              pointerEvents="none"
            />
            {/* rótulos seletivos: máximo e último */}
            {ativo === null && (i === iMax || i === iUlt) && (
              <text
                x={x(i)}
                y={y(p.valor) - 9}
                textAnchor="middle"
                fontSize="10"
                fontWeight="600"
                fill="#d4d4d8"
                pointerEvents="none"
              >
                {p.valor}
                {unidade}
              </text>
            )}
          </g>
        ))}

        {/* eixo x: primeira e última data */}
        <text x={pad.left} y={H - 6} fontSize="9" fill="#71717a">
          {formatarCurto(pontos[0].data)}
        </text>
        <text x={W - pad.right} y={H - 6} textAnchor="end" fontSize="9" fill="#71717a">
          {formatarCurto(pontos[iUlt].data)}
        </text>

        {/* tooltip do ponto ativo */}
        {ativo !== null && (
          <g pointerEvents="none">
            <rect
              x={Math.min(Math.max(x(ativo) - 38, 2), W - 78)}
              y={Math.max(y(pontos[ativo].valor) - 34, 2)}
              width="76"
              height="24"
              rx="6"
              fill="#18181b"
              stroke="#3f3f46"
            />
            <text
              x={Math.min(Math.max(x(ativo) - 38, 2), W - 78) + 38}
              y={Math.max(y(pontos[ativo].valor) - 34, 2) + 15}
              textAnchor="middle"
              fontSize="10"
              fill="#f4f4f5"
            >
              {formatarCurto(pontos[ativo].data)} · {pontos[ativo].valor}
              {unidade}
            </text>
          </g>
        )}
      </svg>

      <details className="mt-2">
        <summary className="cursor-pointer text-xs text-zinc-500">
          Ver dados em tabela
        </summary>
        <table className="mt-2 w-full text-left text-xs text-zinc-300">
          <thead>
            <tr className="text-zinc-500">
              <th className="py-1 font-normal">Data</th>
              <th className="py-1 font-normal">Valor ({unidade})</th>
            </tr>
          </thead>
          <tbody>
            {pontos.map((p) => (
              <tr key={p.data} className="border-t border-zinc-800">
                <td className="py-1">{formatarCurto(p.data)}</td>
                <td className="py-1">{p.valor}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </div>
  );
}
