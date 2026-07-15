// Helpers de data — tudo em hora LOCAL, com datas no formato "YYYY-MM-DD".
// O app roda na máquina do usuário, então a hora local do servidor é a hora dele.

export const DIAS_PLANEJADOS = [1, 3, 5]; // seg, qua, sex (getDay: 0=dom)

export const NOMES_DIAS = [
  "Domingo",
  "Segunda",
  "Terça",
  "Quarta",
  "Quinta",
  "Sexta",
  "Sábado",
];

export const NOMES_DIAS_CURTOS = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

export const NOMES_MESES = [
  "Janeiro",
  "Fevereiro",
  "Março",
  "Abril",
  "Maio",
  "Junho",
  "Julho",
  "Agosto",
  "Setembro",
  "Outubro",
  "Novembro",
  "Dezembro",
];

export function paraISO(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const dia = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${dia}`;
}

export function deISO(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
}

export function hojeISO(): string {
  return paraISO(new Date());
}

export function addDias(iso: string, n: number): string {
  const d = deISO(iso);
  d.setDate(d.getDate() + n);
  return paraISO(d);
}

export function diaSemana(iso: string): number {
  return deISO(iso).getDay();
}

export function nomeDiaSemana(iso: string): string {
  return NOMES_DIAS[diaSemana(iso)];
}

export function ehDiaPlanejado(iso: string): boolean {
  return DIAS_PLANEJADOS.includes(diaSemana(iso));
}

export function formatarCurto(iso: string): string {
  const [, m, d] = iso.split("-");
  return `${d}/${m}`;
}

export function formatarLongo(iso: string): string {
  const [y, m, d] = iso.split("-");
  return `${d}/${m}/${y}`;
}

/** Segunda-feira da semana que contém a data. */
export function inicioSemana(iso: string): string {
  const dow = diaSemana(iso);
  const offset = dow === 0 ? -6 : 1 - dow;
  return addDias(iso, offset);
}

/** Datas planejadas (seg/qua/sex) da semana que contém a data. */
export function planejadosDaSemana(iso: string): string[] {
  const seg = inicioSemana(iso);
  return [seg, addDias(seg, 2), addDias(seg, 4)];
}

/** Hoje, se for dia de treino; senão o próximo seg/qua/sex. */
export function proximoDiaPlanejado(iso: string): string {
  let d = iso;
  for (let i = 0; i < 7; i++) {
    if (ehDiaPlanejado(d)) return d;
    d = addDias(d, 1);
  }
  return d;
}

/** Dias planejados de um mês ("YYYY-MM"), do dia 1 até o fim do mês. */
export function planejadosDoMes(mesISO: string): string[] {
  const [y, m] = mesISO.split("-").map(Number);
  const dias: string[] = [];
  const ultimo = new Date(y, m, 0).getDate();
  for (let d = 1; d <= ultimo; d++) {
    const iso = paraISO(new Date(y, m - 1, d));
    if (ehDiaPlanejado(iso)) dias.push(iso);
  }
  return dias;
}

/**
 * Streak: quantos dias planejados consecutivos foram treinados, olhando pra
 * trás a partir de hoje. Um dia planejado ainda em aberto (hoje sem treino
 * concluído) não quebra a sequência.
 */
export function calcularStreak(diasFeitos: Set<string>, hoje: string): number {
  let streak = 0;
  let d = hoje;
  let primeiro = true;
  // limite de 2 anos pra nunca entrar em loop infinito
  for (let i = 0; i < 730; i++) {
    if (ehDiaPlanejado(d)) {
      if (diasFeitos.has(d)) {
        streak++;
      } else if (primeiro && d === hoje) {
        // hoje é dia de treino mas ainda não foi concluído — não quebra
      } else {
        break;
      }
      primeiro = false;
    }
    d = addDias(d, -1);
  }
  return streak;
}
