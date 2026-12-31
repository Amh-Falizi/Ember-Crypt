// ============================================================
// TRIALS: harder levels, one opened by each win. They add up.
// ============================================================

export interface TrialDef {
  level: number;
  name: string;
  desc: string;
}

export const TRIAL_DEFS: readonly TrialDef[] = [
  { level: 1, name: 'THICK BLOOD', desc: 'Foes have 20% more health' },
  { level: 2, name: 'RESTLESS DEAD', desc: 'Foes are 12% faster' },
  { level: 3, name: 'ELITE GUARD', desc: 'One more elite in every wave' },
  { level: 4, name: 'COLD HEARTH', desc: 'Hearts drop half as often' },
  { level: 5, name: 'GREEDY MERCHANT', desc: 'The shop costs 50% more' },
  { level: 6, name: 'OLD KINGS', desc: 'Bosses have 30% more health' },
  { level: 7, name: 'WEAK FLAME', desc: 'You start with one heart less' },
  { level: 8, name: 'NO MERCY', desc: 'Less time to recover after a hit' },
];

export const MAX_TRIAL = TRIAL_DEFS.length;

export function sanitizeTrial(raw: unknown): number {
  return typeof raw === 'number' && Number.isFinite(raw)
    ? Math.max(0, Math.min(MAX_TRIAL, Math.floor(raw)))
    : 0;
}

export function getTrialEffects(trial: number) {
  return {
    enemyHpMult: trial >= 1 ? 1.2 : 1,
    speedMult: trial >= 2 ? 1.12 : 1,
    extraElites: trial >= 3 ? 1 : 0,
    heartMult: trial >= 4 ? 0.5 : 1,
    priceMult: trial >= 5 ? 1.5 : 1,
    bossHpMult: trial >= 6 ? 1.3 : 1,
    maxHpLoss: trial >= 7 ? 2 : 0,
    hitInvulnMult: trial >= 8 ? 0.7 : 1,
    scoreMult: 1 + trial * 0.1,
  };
}
