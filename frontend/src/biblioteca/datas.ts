import {
  addDays,
  endOfMonth,
  format,
  getDay,
  getDaysInMonth,
  isToday,
  isTomorrow,
  isYesterday,
  parseISO,
  startOfMonth,
  startOfWeek,
} from "date-fns";
import { ptBR } from "date-fns/locale";

import type { InicioSemana } from "../tipos/dominio";

function capitalizar(texto: string): string {
  if (!texto) return texto;
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

export function obterDataHojeIso(): string {
  return format(new Date(), "yyyy-MM-dd");
}

export function somarDiasIso(dataIso: string, deltaDias: number): string {
  const base = parseISO(dataIso);
  return format(addDays(base, deltaDias), "yyyy-MM-dd");
}

export function ehHojeIso(dataIso: string): boolean {
  return isToday(parseISO(dataIso));
}

export function formatarTituloDia(dataIso: string): string {
  const data = parseISO(dataIso);
  const dataCurta = capitalizar(format(data, "d MMM yyyy", { locale: ptBR }).replace(".", ""));

  if (isToday(data)) return `Hoje, ${dataCurta}`;
  if (isYesterday(data)) return `Ontem, ${dataCurta}`;
  if (isTomorrow(data)) return `Amanhã, ${dataCurta}`;

  const diaSemana = capitalizar(format(data, "EEE", { locale: ptBR }).replace(".", ""));
  return `${diaSemana}, ${dataCurta}`;
}

export function formatarDataCurta(dataIso: string): string {
  const data = parseISO(dataIso);
  return capitalizar(format(data, "d MMM", { locale: ptBR }).replace(".", ""));
}

export function formatarCabecalhoMobile(dataIso: string): string {
  const data = parseISO(dataIso);
  const diaSemana = capitalizar(format(data, "EEE", { locale: ptBR }).replace(".", ""));
  const diaMes = capitalizar(format(data, "d MMM", { locale: ptBR }).replace(".", ""));
  return `${diaSemana}, ${diaMes}`;
}

export function formatarMesAno(ano: number, mesBaseUm: number): string {
  const data = new Date(ano, mesBaseUm - 1, 1);
  return capitalizar(format(data, "MMMM yyyy", { locale: ptBR }));
}

export function obterNomesDiasSemana(inicioSemana: InicioSemana): string[] {
  if (inicioSemana === "domingo") {
    return ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
  }
  return ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"];
}

export interface CelulaCalendario {
  chave: string;
  diaNumero: number | null;
  dataIso: string | null;
}

export function gerarGradeMes(
  ano: number,
  mesBaseUm: number,
  inicioSemana: InicioSemana
): CelulaCalendario[] {
  const primeiroDia = startOfMonth(new Date(ano, mesBaseUm - 1, 1));
  const totalDias = getDaysInMonth(primeiroDia);
  const diaDaSemana = getDay(primeiroDia); // 0 = domingo ... 6 = sabado

  const deslocamento =
    inicioSemana === "domingo" ? diaDaSemana : (diaDaSemana + 6) % 7;

  const celulas: CelulaCalendario[] = [];

  for (let i = 0; i < deslocamento; i += 1) {
    celulas.push({ chave: `vazio-inicio-${i}`, diaNumero: null, dataIso: null });
  }

  for (let dia = 1; dia <= totalDias; dia += 1) {
    const mesTexto = String(mesBaseUm).padStart(2, "0");
    const diaTexto = String(dia).padStart(2, "0");
    const dataIso = `${ano}-${mesTexto}-${diaTexto}`;
    celulas.push({ chave: dataIso, diaNumero: dia, dataIso });
  }

  // completa a ultima linha para manter a grade uniforme
  const ultimoDia = endOfMonth(primeiroDia);
  const faltam = (7 - (celulas.length % 7)) % 7;
  for (let j = 0; j < faltam; j += 1) {
    celulas.push({
      chave: `vazio-fim-${ultimoDia.getDate()}-${j}`,
      diaNumero: null,
      dataIso: null,
    });
  }

  return celulas;
}

export interface DiaSemanaStrip {
  dataIso: string;
  sigla: string;
  diaNumero: number;
}

export function gerarTiraSemana(
  dataIso: string,
  inicioSemana: InicioSemana
): DiaSemanaStrip[] {
  const base = parseISO(dataIso);
  const weekStartsOn = inicioSemana === "domingo" ? 0 : 1;
  const inicio = startOfWeek(base, { weekStartsOn });

  const dias: DiaSemanaStrip[] = [];
  for (let i = 0; i < 7; i += 1) {
    const dia = addDays(inicio, i);
    const siglaBruta = format(dia, "EEE", { locale: ptBR }).replace(".", "");
    dias.push({
      dataIso: format(dia, "yyyy-MM-dd"),
      sigla: capitalizar(siglaBruta).slice(0, 3),
      diaNumero: dia.getDate(),
    });
  }
  return dias;
}

export function obterHorarioAtualMinutos(): number {
  const agora = new Date();
  return agora.getHours() * 60 + agora.getMinutes();
}

export function horarioParaMinutos(horario: string): number {
  const [hh, mm] = horario.split(":").map(Number);
  if (Number.isNaN(hh) || Number.isNaN(mm)) return 0;
  return hh * 60 + mm;
}

export function somarMinutosAoHorario(horario: string, minutosExtras: number): string {
  const total = horarioParaMinutos(horario) + minutosExtras;
  if (total === 24 * 60) {
    return "24:00";
  }
  const normalizado = ((total % (24 * 60)) + 24 * 60) % (24 * 60);
  const hh = Math.floor(normalizado / 60);
  const mm = normalizado % 60;
  return `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
}
