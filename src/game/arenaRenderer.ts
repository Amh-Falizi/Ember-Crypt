import {
  BIOME_DEFS,
  BiomeId,
  GAME_H,
  GAME_W,
  getShapeTile,
  isAreaWalkable,
  ROOM_BOTTOM,
  ROOM_GRID_COLS,
  ROOM_GRID_ROWS,
  ROOM_LEFT,
  ROOM_RIGHT,
  ROOM_SHAPE_DEFS,
  ROOM_TOP,
  RoomShapeId,
  TILE,
} from './rules';

export interface ArenaBackgroundSprites {
  wallTop: HTMLCanvasElement;
  wallFront: HTMLCanvasElement;
  wallBrick: HTMLCanvasElement;
  floors: HTMLCanvasElement[];
}

function drawChasmTile(
  c: CanvasRenderingContext2D,
  biome: (typeof BIOME_DEFS)[BiomeId],
  tx: number,
  ty: number,
  col: number,
  row: number,
  shapeId: RoomShapeId
): void {
  const baseColor =
    biome.id === 'magma'
      ? '#14090e'
      : biome.id === 'moss'
        ? '#081410'
        : biome.id === 'frost'
          ? '#08131d'
          : '#09060e';
  const bandColor =
    biome.id === 'magma'
      ? '#1f0c11'
      : biome.id === 'moss'
        ? '#0c1f18'
        : biome.id === 'frost'
          ? '#0e2030'
          : '#100a18';

  c.fillStyle = baseColor;
  c.fillRect(tx, ty, TILE, TILE);

  const hash = (row * 29 + col * 19) % 13;
  c.fillStyle = bandColor;
  c.fillRect(tx, ty + (hash % 3) * 4 + 2, TILE, 2);

  const northTile = getShapeTile(shapeId, col, row - 1);
  if (northTile !== 'chasm') {
    c.fillStyle = northTile === 'floor' ? biome.wallBrick : biome.wallShadow;
    c.fillRect(tx, ty, TILE, 5);
    c.fillStyle = biome.wallShadow;
    c.fillRect(tx, ty + 5, TILE, 3);
    c.fillStyle = 'rgba(0, 0, 0, 0.35)';
    c.fillRect(tx, ty + 4, TILE, 1);
    for (let bx = tx + 5; bx < tx + TILE - 1; bx += 6) {
      c.fillRect(bx, ty, 1, 4);
    }
    if (northTile === 'floor') {
      c.fillStyle = biome.wallHighlight;
      c.fillRect(tx, ty, TILE, 1);
    }
  }

  if (getShapeTile(shapeId, col - 1, row) !== 'chasm') {
    c.fillStyle = 'rgba(0, 0, 0, 0.42)';
    c.fillRect(tx, ty, 2, TILE);
  }
  if (getShapeTile(shapeId, col + 1, row) !== 'chasm') {
    c.fillStyle = 'rgba(0, 0, 0, 0.42)';
    c.fillRect(tx + TILE - 2, ty, 2, TILE);
  }

  if (biome.id === 'magma') {
    if (hash < 5) {
      c.fillStyle = 'rgba(201, 42, 62, 0.38)';
      c.fillRect(tx + 2, ty + 10, 6, 1);
      c.fillRect(tx + 7, ty + 11, 5, 1);
      c.fillStyle = 'rgba(232, 106, 36, 0.58)';
      c.fillRect(tx + 4, ty + 10, 3, 1);
    } else if (hash === 7 || hash === 11) {
      c.fillStyle = 'rgba(247, 207, 79, 0.25)';
      c.fillRect(tx + 9, ty + 9, 2, 1);
    }
  } else if (biome.id === 'moss') {
    if (hash < 5) {
      c.fillStyle = 'rgba(44, 140, 79, 0.28)';
      c.fillRect(tx + 2, ty + 10, 10, 2);
      c.fillStyle = 'rgba(109, 224, 88, 0.22)';
      c.fillRect(tx + 4, ty + 10, 5, 1);
    }
  } else if (biome.id === 'frost') {
    if (hash < 6) {
      c.fillStyle = 'rgba(56, 182, 214, 0.24)';
      c.fillRect(tx + 3, ty + 9, 7, 1);
      c.fillRect(tx + 8, ty + 10, 2, 3);
      c.fillStyle = 'rgba(217, 244, 255, 0.32)';
      c.fillRect(tx + 5, ty + 9, 2, 1);
    }
  } else if (hash === 4 || hash === 9) {
    c.fillStyle = 'rgba(70, 57, 89, 0.28)';
    c.fillRect(tx + 6, ty + 11, 2, 1);
  }
}

function drawRockTile(
  c: CanvasRenderingContext2D,
  biome: (typeof BIOME_DEFS)[BiomeId],
  tx: number,
  ty: number,
  col: number,
  row: number,
  shapeId: RoomShapeId
): void {
  const northFloorOrChasm = getShapeTile(shapeId, col, row - 1) !== 'rock';
  const southFloorOrChasm = getShapeTile(shapeId, col, row + 1) !== 'rock';
  const westFloorOrChasm = getShapeTile(shapeId, col - 1, row) !== 'rock';
  const eastFloorOrChasm = getShapeTile(shapeId, col + 1, row) !== 'rock';
  const hash = (row * 23 + col * 13) % 11;

  c.fillStyle = biome.wallShadow;
  c.fillRect(tx, ty, TILE, TILE);

  const padL = westFloorOrChasm ? 1 : 0;
  const padR = eastFloorOrChasm ? 1 : 0;
  const padT = northFloorOrChasm ? 1 : 0;
  const faceH = southFloorOrChasm ? 10 : TILE - padT;
  c.fillStyle = biome.wallTop;
  c.fillRect(tx + padL, ty + padT, TILE - padL - padR, Math.max(4, faceH));

  c.fillStyle = biome.wallHighlight;
  if (northFloorOrChasm) {
    c.fillRect(tx + padL, ty + 1, TILE - padL - padR, 1);
  }
  if (westFloorOrChasm) {
    c.fillRect(tx + 1, ty + padT, 1, Math.max(4, faceH));
  }
  if (eastFloorOrChasm) {
    c.fillRect(tx + TILE - 2, ty + padT, 1, Math.max(4, faceH));
  }
  if (southFloorOrChasm) {
    c.fillRect(tx + padL, ty + 10, TILE - padL - padR, 1);
    c.fillStyle = biome.wallBrick;
    c.fillRect(tx + padL, ty + 11, TILE - padL - padR, 4);
    c.fillStyle = biome.wallShadow;
    for (let bx = tx + 6; bx < tx + TILE - 2; bx += 6) {
      c.fillRect(bx, ty + 11, 1, 4);
    }
    if (getShapeTile(shapeId, col, row + 1) === 'floor') {
      c.fillStyle = 'rgba(13, 8, 20, 0.42)';
      c.fillRect(tx, ty + TILE, TILE, 4);
    }
  }

  c.fillStyle = 'rgba(0, 0, 0, 0.22)';
  if (hash < 4) {
    c.fillRect(tx + 4, ty + 4, 4, 1);
    c.fillRect(tx + 7, ty + 5, 1, 3);
  } else if (hash > 7) {
    c.fillRect(tx + 10, ty + 6, 3, 1);
  }

  if (biome.id === 'magma' && southFloorOrChasm) {
    c.fillStyle = 'rgba(232, 106, 36, 0.52)';
    c.fillRect(tx + 4, ty + 12, 2, 1);
  } else if (biome.id === 'moss' && (northFloorOrChasm || southFloorOrChasm)) {
    c.fillStyle = 'rgba(109, 224, 88, 0.48)';
    c.fillRect(tx + 2, ty + 2, 4, 2);
    c.fillRect(tx + 10, ty + 8, 3, 2);
  } else if (biome.id === 'frost' && northFloorOrChasm) {
    c.fillStyle = 'rgba(217, 244, 255, 0.54)';
    c.fillRect(tx + 2, ty + 1, 6, 1);
    c.fillRect(tx + 10, ty + 3, 2, 2);
  }
}

function drawFloorTile(
  c: CanvasRenderingContext2D,
  biomeId: BiomeId,
  biome: (typeof BIOME_DEFS)[BiomeId],
  tx: number,
  ty: number,
  col: number,
  row: number,
  shapeId: RoomShapeId,
  sprites: ArenaBackgroundSprites
): void {
  const hash = (row * 31 + col * 17) % 19;
  let tileIdx = 0;
  if (hash === 3 || hash === 11) tileIdx = 1;
  else if (hash === 7) tileIdx = 2;
  else if (hash === 15) tileIdx = 3;

  if (biomeId === 'crypt') {
    c.drawImage(sprites.floors[tileIdx], tx, ty);
  } else {
    c.fillStyle = biome.floorMortar;
    c.fillRect(tx, ty, TILE, TILE);
    c.fillStyle = biome.floorColors[tileIdx];
    c.fillRect(tx + 1, ty + 1, TILE - 2, TILE - 2);
    c.fillStyle = 'rgba(255, 255, 255, 0.05)';
    c.fillRect(tx + 1, ty + 1, TILE - 3, 1);
    c.fillRect(tx + 1, ty + 1, 1, TILE - 3);

    if (biomeId === 'magma' && (tileIdx === 3 || hash === 5)) {
      c.fillStyle = 'rgba(232, 106, 36, 0.42)';
      c.fillRect(tx + 4, ty + 7, 5, 1);
      c.fillRect(tx + 8, ty + 8, 3, 1);
    } else if (biomeId === 'moss' && (tileIdx === 2 || tileIdx === 3)) {
      c.fillStyle = 'rgba(109, 224, 88, 0.28)';
      c.fillRect(tx + 2, ty + 2, 3, 2);
      c.fillRect(tx + 10, ty + 11, 4, 2);
    } else if (biomeId === 'frost' && (tileIdx === 1 || tileIdx === 3)) {
      c.fillStyle = 'rgba(217, 244, 255, 0.22)';
      c.fillRect(tx + 3, ty + 4, 4, 1);
      c.fillRect(tx + 6, ty + 5, 1, 3);
      c.fillRect(tx + 11, ty + 10, 2, 1);
    }
  }

  if (getShapeTile(shapeId, col, row - 1) === 'chasm') {
    c.fillStyle = biome.wallHighlight;
    c.fillRect(tx, ty, TILE, 1);
    c.fillStyle = biome.wallShadow;
    c.fillRect(tx, ty + 1, TILE, 1);
  }
  if (getShapeTile(shapeId, col, row + 1) === 'chasm') {
    c.fillStyle = biome.wallHighlight;
    c.fillRect(tx, ty + TILE - 2, TILE, 1);
    c.fillStyle = biome.wallShadow;
    c.fillRect(tx, ty + TILE - 1, TILE, 1);
  }
  if (getShapeTile(shapeId, col - 1, row) === 'chasm') {
    c.fillStyle = biome.wallHighlight;
    c.fillRect(tx, ty, 1, TILE);
    c.fillStyle = biome.wallShadow;
    c.fillRect(tx + 1, ty, 1, TILE);
  }
  if (getShapeTile(shapeId, col + 1, row) === 'chasm') {
    c.fillStyle = biome.wallHighlight;
    c.fillRect(tx + TILE - 2, ty, 1, TILE);
    c.fillStyle = biome.wallShadow;
    c.fillRect(tx + TILE - 1, ty, 1, TILE);
  }

  if (getShapeTile(shapeId, col, row - 1) === 'rock') {
    c.fillStyle = 'rgba(13, 8, 20, 0.44)';
    c.fillRect(tx, ty, TILE, 4);
    c.fillStyle = 'rgba(13, 8, 20, 0.22)';
    c.fillRect(tx, ty + 4, TILE, 2);
  }
  if (getShapeTile(shapeId, col - 1, row) === 'rock') {
    c.fillStyle = 'rgba(13, 8, 20, 0.28)';
    c.fillRect(tx, ty, 2, TILE);
  }
  if (getShapeTile(shapeId, col + 1, row) === 'rock') {
    c.fillStyle = 'rgba(13, 8, 20, 0.28)';
    c.fillRect(tx + TILE - 2, ty, 2, TILE);
  }
}

export function renderRoomBackgroundCanvas(
  biomeId: BiomeId,
  shapeId: RoomShapeId,
  sprites: ArenaBackgroundSprites
): HTMLCanvasElement {
  const off = document.createElement('canvas');
  off.width = GAME_W;
  off.height = GAME_H;
  const c = off.getContext('2d')!;
  c.imageSmoothingEnabled = false;

  const biome = BIOME_DEFS[biomeId];
  const shape = ROOM_SHAPE_DEFS[shapeId];
  c.fillStyle = biome.wallShadow;
  c.fillRect(0, 0, GAME_W, GAME_H);

  if (biomeId === 'crypt') {
    for (let col = 0; col < 20; col++) {
      c.drawImage(sprites.wallTop, col * TILE, 0);
      c.drawImage(sprites.wallFront, col * TILE, TILE);
    }
    for (let col = 0; col < 20; col++) {
      c.drawImage(sprites.wallBrick, col * TILE, ROOM_BOTTOM);
      c.drawImage(sprites.wallTop, col * TILE, ROOM_BOTTOM + 4);
    }
    for (let row = 2; row < 10; row++) {
      c.drawImage(sprites.wallBrick, 0, row * TILE);
      c.drawImage(sprites.wallBrick, ROOM_RIGHT, row * TILE);
    }
  } else {
    c.fillStyle = biome.wallTop;
    c.fillRect(0, 0, GAME_W, TILE);
    c.fillStyle = biome.wallFront;
    c.fillRect(0, TILE, GAME_W, TILE);
    c.fillStyle = biome.wallHighlight;
    c.fillRect(0, TILE, GAME_W, 1);
    c.fillRect(0, TILE * 2 - 2, GAME_W, 1);
    for (let col = 0; col < 20; col++) {
      const bx = col * TILE;
      c.fillStyle = biome.wallShadow;
      c.fillRect(bx, TILE, 1, TILE);
      c.fillStyle = biome.wallBrick;
      c.fillRect(bx + 2, TILE + 3, TILE - 4, 5);
      c.fillRect(bx + 1, TILE + 10, TILE - 3, 4);
    }
    c.fillStyle = biome.wallBrick;
    c.fillRect(0, ROOM_TOP, ROOM_LEFT, ROOM_BOTTOM - ROOM_TOP);
    c.fillRect(ROOM_RIGHT, ROOM_TOP, TILE, ROOM_BOTTOM - ROOM_TOP);
    c.fillRect(0, ROOM_BOTTOM, GAME_W, GAME_H - ROOM_BOTTOM);
    c.fillStyle = biome.wallTop;
    c.fillRect(0, ROOM_BOTTOM + 6, GAME_W, GAME_H - ROOM_BOTTOM - 6);
    c.fillStyle = biome.wallHighlight;
    c.fillRect(ROOM_LEFT, ROOM_BOTTOM, ROOM_RIGHT - ROOM_LEFT, 1);
    c.fillRect(ROOM_LEFT - 1, ROOM_TOP, 1, ROOM_BOTTOM - ROOM_TOP);
    c.fillRect(ROOM_RIGHT, ROOM_TOP, 1, ROOM_BOTTOM - ROOM_TOP);
  }

  for (let row = 0; row < ROOM_GRID_ROWS; row++) {
    for (let col = 0; col < ROOM_GRID_COLS; col++) {
      const tx = ROOM_LEFT + col * TILE;
      const ty = ROOM_TOP + row * TILE;
      const tile = getShapeTile(shapeId, col, row);
      if (tile === 'chasm') {
        drawChasmTile(c, biome, tx, ty, col, row, shapeId);
      } else if (tile === 'floor') {
        drawFloorTile(c, biomeId, biome, tx, ty, col, row, shapeId, sprites);
      }
    }
  }

  for (let row = 0; row < ROOM_GRID_ROWS; row++) {
    for (let col = 0; col < ROOM_GRID_COLS; col++) {
      if (getShapeTile(shapeId, col, row) === 'rock') {
        drawRockTile(c, biome, ROOM_LEFT + col * TILE, ROOM_TOP + row * TILE, col, row, shapeId);
      }
    }
  }

  const ca = shape.centerAnchor;
  if (isAreaWalkable(shapeId, ca.x, ca.y, 1)) {
    const rx = Math.round(ca.x - 24);
    const ry = Math.round(ca.y - 24);
    c.fillStyle = biome.wallTop;
    c.fillRect(rx, ry, 48, 48);
    c.fillStyle = biome.rugPrimary;
    c.fillRect(rx + 2, ry + 2, 44, 44);
    c.fillStyle = biome.rugSecondary;
    c.fillRect(rx + 6, ry + 6, 36, 36);
    c.fillStyle = biome.rugPrimary;
    c.fillRect(rx + 8, ry + 8, 32, 32);
    c.fillStyle = biome.rugAccent;
    c.fillRect(rx + 3, ry + 3, 2, 2);
    c.fillRect(rx + 43, ry + 3, 2, 2);
    c.fillRect(rx + 3, ry + 43, 2, 2);
    c.fillRect(rx + 43, ry + 43, 2, 2);
    c.fillRect(rx + 22, ry + 16, 4, 16);
    c.fillRect(rx + 16, ry + 22, 16, 4);
    c.fillStyle = biome.accent;
    c.fillRect(rx + 22, ry + 22, 4, 4);
  }

  return off;
}
