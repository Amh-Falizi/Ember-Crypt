import type { ClassDef, ClassId } from './rules';

// ============================================================
// WEAPONS: every hero starts with one and can earn a second
// ============================================================

export type WeaponId =
  | 'broadsword'
  | 'warhammer'
  | 'daggers'
  | 'katana'
  | 'staff'
  | 'flame_staff'
  | 'longbow'
  | 'crossbow';

export interface WeaponDef {
  id: WeaponId;
  classId: ClassId;
  name: string;
  desc: string;
  /** What changes from the hero's usual numbers. */
  stats: Partial<ClassDef>;
}

export const WEAPON_DEFS: Record<WeaponId, WeaponDef> = {
  broadsword: {
    id: 'broadsword',
    classId: 'knight',
    name: 'BROADSWORD',
    desc: 'Wide, steady swings.',
    stats: {},
  },
  warhammer: {
    id: 'warhammer',
    classId: 'knight',
    name: 'WARHAMMER',
    desc: 'Slow and heavy. Smashes through shields and sends foes flying.',
    stats: {
      baseDamage: 31,
      attackCooldown: 0.54,
      slashRadius: 25,
      slashHalfArc: Math.PI * 0.36,
      knockback: 230,
      slashColor: '#ffb35c',
      breaksShields: true,
    },
  },
  daggers: {
    id: 'daggers',
    classId: 'rogue',
    name: 'DAGGERS',
    desc: 'Two quick cuts, up close.',
    stats: {},
  },
  katana: {
    id: 'katana',
    classId: 'rogue',
    name: 'KATANA',
    desc: 'One long cut. The first cut after a dash hits much harder.',
    stats: {
      baseDamage: 31,
      attackCooldown: 0.33,
      slashRadius: 27,
      slashHalfArc: Math.PI * 0.3,
      dualArc: false,
      knockback: 95,
      slashColor: '#e8edff',
      dashStrikeMult: 1.7,
    },
  },
  staff: {
    id: 'staff',
    classId: 'mage',
    name: 'STAFF',
    desc: 'Bolts that fly across the room.',
    stats: {},
  },
  flame_staff: {
    id: 'flame_staff',
    classId: 'mage',
    name: 'FLAME STAFF',
    desc: 'A short burst of fire that goes through foes and burns them.',
    stats: {
      baseDamage: 11,
      attackCooldown: 0.42,
      projectileStyle: 'flame',
      projectileSpeed: 205,
      projectilePierce: 3,
      projectileLife: 0.34,
      extraShots: 2,
      burnLevel: 1,
      slashColor: '#ff8a3b',
      knockback: 60,
    },
  },
  longbow: {
    id: 'longbow',
    classId: 'archer',
    name: 'LONGBOW',
    desc: 'Fast arrows that drop at the end of their flight.',
    stats: {},
  },
  crossbow: {
    id: 'crossbow',
    classId: 'archer',
    name: 'CROSSBOW',
    desc: 'Slow to load. One heavy bolt flies straight through three foes.',
    stats: {
      baseDamage: 41,
      attackCooldown: 0.68,
      projectileStyle: 'quarrel',
      projectileSpeed: 300,
      projectilePierce: 2,
      projectileDropStartDist: 0,
      projectileMaxDist: 0,
      knockback: 150,
    },
  },
};

/** The weapon a hero always has, then the one to earn. */
export const CLASS_WEAPONS: Record<ClassId, readonly [WeaponId, WeaponId]> = {
  knight: ['broadsword', 'warhammer'],
  rogue: ['daggers', 'katana'],
  mage: ['staff', 'flame_staff'],
  archer: ['longbow', 'crossbow'],
};

/** Falls back to the hero's first weapon for anything they cannot hold. */
export function sanitizeWeapon(classId: ClassId, raw: unknown): WeaponId {
  return CLASS_WEAPONS[classId].find((id) => id === raw) ?? CLASS_WEAPONS[classId][0];
}

export function isSecondWeapon(classId: ClassId, weapon?: WeaponId): boolean {
  return weapon === CLASS_WEAPONS[classId][1];
}

/** How long after a dash a katana cut still counts as one. */
export const DASH_STRIKE_SECONDS = 0.6;

/** How long the attack pictures play. */
export function getSwingSeconds(weapon?: WeaponId): number {
  switch (weapon) {
    case 'warhammer':
      return 0.38;
    case 'crossbow':
      return 0.34;
    case 'daggers':
    case 'longbow':
      return 0.2;
    case 'staff':
    case 'flame_staff':
      return 0.22;
    default:
      return 0.26;
  }
}
