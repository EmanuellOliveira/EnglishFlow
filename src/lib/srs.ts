/**
 * SRS (Spaced Repetition System) — Algoritmo SM-2 Simplificado
 * 
 * Constantes:
 *   MIN_EASE = 1.3   (piso do fator de facilidade)
 *   MAX_EASE = 3.0   (teto do fator de facilidade)
 *   EASE_STEP = 0.15 (incremento/decremento por revisão)
 * 
 * Se ACERTOU:
 *   intervalDays = max(1, intervalDays × ease)
 *   ease = min(MAX_EASE, ease + EASE_STEP)
 * 
 * Se ERROU:
 *   intervalDays = 1
 *   ease = max(MIN_EASE, ease − EASE_STEP)
 * 
 * nextReviewAt = agora + intervalDays (em dias)
 */

export const SRS_CONSTANTS = {
  MIN_EASE: 1.3,
  MAX_EASE: 3.0,
  EASE_STEP: 0.15,
  DEFAULT_EASE: 2.5,
  DEFAULT_INTERVAL: 1,
} as const;

export interface SrsCard {
  intervalDays: number;
  ease: number;
}

export interface SrsResult {
  intervalDays: number;
  ease: number;
  nextReviewAt: Date;
}

/**
 * Calcula o próximo agendamento de revisão baseado no resultado.
 * @param card - O card com os campos SRS atuais
 * @param correct - Se o usuário acertou (true) ou errou (false)
 * @param now - Data atual (padrão: new Date())
 * @returns Novos valores de intervalDays, ease e nextReviewAt
 */
export function calculateNextReview(
  card: SrsCard,
  correct: boolean,
  now: Date = new Date()
): SrsResult {
  let { intervalDays, ease } = card;

  if (correct) {
    // Acertou: aumentar intervalo e facilidade
    intervalDays = Math.max(1, Math.round(intervalDays * ease * 10) / 10);
    ease = Math.min(SRS_CONSTANTS.MAX_EASE, Math.round((ease + SRS_CONSTANTS.EASE_STEP) * 100) / 100);
  } else {
    // Errou: resetar intervalo e reduzir facilidade
    intervalDays = 1;
    ease = Math.max(SRS_CONSTANTS.MIN_EASE, Math.round((ease - SRS_CONSTANTS.EASE_STEP) * 100) / 100);
  }

  // Calcular próxima revisão
  const nextReviewAt = new Date(now.getTime() + intervalDays * 24 * 60 * 60 * 1000);

  return { intervalDays, ease, nextReviewAt };
}
