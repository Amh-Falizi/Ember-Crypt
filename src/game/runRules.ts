import type { CurseId, EnemyKind, MerchantPedestal, SpawnModifier } from './rules';
import { getTrialEffects } from './trials';

/** Everything the trial and the curses change about a run, for solo and co-op alike. */
export function getRunRules(trial: number, curses: readonly CurseId[]) {
  const t = getTrialEffects(trial);
  const has = (id: CurseId) => curses.includes(id);
  return {
    enemyHpMult: t.enemyHpMult,
    bossHpMult: t.bossHpMult,
    speedMult: t.speedMult * (has('ember_tithe') ? 1.2 : 1),
    extraElites: t.extraElites + (has('gilded_gamble') ? 2 : 0),
    heartMult: has('hollow_heart') ? 0 : t.heartMult,
    priceMult: t.priceMult * (has('scholars_debt') ? 1.5 : 1),
    maxHpLoss: t.maxHpLoss + (has('blood_pact') ? 2 : 0),
    hitInvulnMult: t.hitInvulnMult * (has('open_wound') ? 0.7 : 1),
    clearHeal: has('hollow_heart') ? 2 : 0,
    xpMult: has('scholars_debt') ? 1.5 : 1,
    chargeMult: has('bound_fury') ? 1.6 : 1,
    scoreMult: t.scoreMult,
  };
}

/** Turns the first `count` plain foes of a wave into elites. */
export function promoteElites(spawns: readonly EnemyKind[], modifiers: SpawnModifier[], count: number): void {
  let left = count;
  for (let i = 0; i < modifiers.length && left > 0; i++) {
    if (spawns[i] === 'boss' || modifiers[i].isElite) continue;
    modifiers[i] = { ...modifiers[i], isElite: true };
    left -= 1;
  }
}

const SHOP_KINDS = new Set<MerchantPedestal['kind']>([
  'supply_heart',
  'supply_powerup',
  'supply_xp',
  'upgrade',
  'reroll',
]);

/** Raises what the shop asks for. */
export function raisePrices(pedestals: readonly MerchantPedestal[], mult: number): MerchantPedestal[] {
  return pedestals.map((pk) =>
    mult !== 1 && SHOP_KINDS.has(pk.kind) && !pk.purchased ? { ...pk, cost: Math.round(pk.cost * mult) } : pk
  );
}
