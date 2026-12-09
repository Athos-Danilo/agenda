import type { SomNotificacao } from "../tipos/dominio";

// Sintetiza timbres discretos no navegador para nao depender de arquivos de audio externos
export function tocarSomNotificacao(estilo: SomNotificacao | string): void {
  if (estilo === "silencioso") return;
  if (typeof window === "undefined") return;

  const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return;

  try {
    const contexto = new AudioCtx();
    const agora = contexto.currentTime;

    const tocarNota = (frequencia: number, inicio: number, duracao: number, ganhoMax: number) => {
      const oscilador = contexto.createOscillator();
      const ganho = contexto.createGain();
      oscilador.type = estilo === "cristal" ? "triangle" : "sine";
      oscilador.frequency.setValueAtTime(frequencia, inicio);

      ganho.gain.setValueAtTime(0.0001, inicio);
      ganho.gain.exponentialRampToValueAtTime(ganhoMax, inicio + 0.02);
      ganho.gain.exponentialRampToValueAtTime(0.0001, inicio + duracao);

      oscilador.connect(ganho);
      ganho.connect(contexto.destination);

      oscilador.start(inicio);
      oscilador.stop(inicio + duracao + 0.02);
    };

    if (estilo === "cristal") {
      tocarNota(659.25, agora, 0.18, 0.06);
      tocarNota(880, agora + 0.1, 0.28, 0.05);
    } else {
      tocarNota(523.25, agora, 0.24, 0.05);
    }

    setTimeout(() => {
      void contexto.close().catch(() => undefined);
    }, 600);
  } catch {
    // alguns navegadores bloqueiam audio antes da primeira interacao do usuario
  }
}
