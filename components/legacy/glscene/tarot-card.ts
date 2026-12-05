import * as THREE from "three";

export type CardThemeMode = "twilight" | "moonlit";

export type TarotCardTextures = {
  front: THREE.Texture;
  backMoonlit: THREE.Texture;
  /** Optional second back texture for the twilight/day theme; falls back to `backMoonlit`. */
  backTwilight?: THREE.Texture | null;
};

/**
 * Physical proportions of the 3D Tarot Card in scene world units.
 * Matches the legacy floating island's ~7.5–8.1 unit visual presence inside
 * `HOME_STATE` / `ABOUT_STATE` / `VALUES_STATE` / `CAREERS_STATE` / `PRIVACY_STATE` / `MENU_STATE`.
 */
export const CARD_WIDTH = 5.4;
export const CARD_HEIGHT = 8.1; // Exact 2:3 Tarot ratio (matches 1024x1536 textures)
export const CARD_CORNER_RADIUS = CARD_WIDTH * (92 / 1024); // 1:1 with processed texture mask
export const CARD_THICKNESS = 0.0933; // Edge thickness (0.28 -> 0.14 -> /1.5)
export const CARD_BEVEL_RADIUS = 0.022; // Smooth satin chamfer around both rims
/** Static backward lean: the back (shirt) tilts away, the face looks slightly up. */
export const CARD_TILT_BACK_DEG = 15;

/**
 * Scene lighting for the card (light rig, studio reflections, clearcoat).
 * `false` renders the card unlit: the artwork and rim show their true colours
 * with no highlights or blow-out. Flip to `true` to bring the lighting back —
 * the whole lit setup is kept intact.
 */
export const CARD_LIGHTING_ENABLED = false;

/**
 * Soft scene light on the card's edge (rim) only. The faces stay unlit
 * (`CARD_LIGHTING_ENABLED = false`) because their materials have zero
 * specular/diffuse response; the rim catches the key/kicker lights and the
 * studio reflections, giving the edge its satin shine.
 */
export const CARD_RIM_LIGHTING_ENABLED = true;

const CORNER_SEGMENTS = 24;
const BEVEL_SEGMENTS = 6;

type ThemeRimPalette = {
  color: number;
  emissive: number;
  emissiveIntensity: number;
  sheenColor: number;
};

const RIM_PALETTES: Record<CardThemeMode, ThemeRimPalette> = {
  // Light satin lavender (a couple of tones lighter) for the twilight (day) theme
  twilight: {
    color: 0xddd3ff,
    emissive: 0x9f8be6,
    emissiveIntensity: 0.26,
    sheenColor: 0xf1edff,
  },
  // Warm golden-yellow firefly glow for the moonlit (night) theme
  moonlit: {
    color: 0xf6c344,
    emissive: 0xb97b10,
    emissiveIntensity: 0.28,
    sheenColor: 0xfde68a,
  },
};

type PerimeterPoint = {
  x: number;
  y: number;
  nx: number;
  ny: number;
  u: number;
};

/**
 * Generates a CCW closed perimeter loop of an inner rounded rectangle
 * (inset by `bevelRadius`), storing exact outward unit normals for smooth
 * analytical bevel and side-wall shading around all four rounded corners.
 */
function buildInnerPerimeter(
  halfW: number,
  halfH: number,
  innerR: number,
): PerimeterPoint[] {
  const cx = halfW - innerR;
  const cy = halfH - innerR;

  const raw: Array<{ x: number; y: number; nx: number; ny: number }> = [];
  const corners: Array<{ ox: number; oy: number; startAngle: number }> = [
    { ox: cx, oy: cy, startAngle: 0 }, // Top-right: 0 -> π/2
    { ox: -cx, oy: cy, startAngle: Math.PI * 0.5 }, // Top-left: π/2 -> π
    { ox: -cx, oy: -cy, startAngle: Math.PI }, // Bottom-left: π -> 3π/2
    { ox: cx, oy: -cy, startAngle: Math.PI * 1.5 }, // Bottom-right: 3π/2 -> 2π
  ];

  for (const corner of corners) {
    for (let s = 0; s <= CORNER_SEGMENTS; s++) {
      const angle = corner.startAngle + (s / CORNER_SEGMENTS) * (Math.PI * 0.5);
      const nx = Math.cos(angle);
      const ny = Math.sin(angle);
      raw.push({
        x: corner.ox + nx * innerR,
        y: corner.oy + ny * innerR,
        nx,
        ny,
      });
    }
  }

  // Compute cumulative arc length for clean rim UV parameterization
  let totalLen = 0;
  const cumLen = new Array<number>(raw.length + 1);
  cumLen[0] = 0;
  for (let i = 0; i < raw.length; i++) {
    const a = raw[i];
    const b = raw[(i + 1) % raw.length];
    totalLen += Math.hypot(b.x - a.x, b.y - a.y);
    cumLen[i + 1] = totalLen;
  }

  const points: PerimeterPoint[] = raw.map((pt, i) => ({
    ...pt,
    u: totalLen > 0 ? cumLen[i] / totalLen : 0,
  }));
  // Append closing seam point with u = 1
  points.push({
    ...raw[0],
    u: 1,
  });

  return points;
}

/**
 * Builds a watertight volumetric 3D Tarot Card BufferGeometry with:
 * - Material group 0: Front flat rounded cap (+Z, The Star)
 * - Material group 1: Back flat rounded cap (-Z, Signature Back, non-mirrored UVs)
 * - Material group 2: Smoothly bevelled satin rim & physical thickness wall
 *
 * Every vertex on the front & back faces sits strictly inside the rounded
 * rectangle curve, completely eliminating rectangular corner triangles.
 */
export function createTarotCardGeometry(
  width = CARD_WIDTH,
  height = CARD_HEIGHT,
  cornerRadius = CARD_CORNER_RADIUS,
  thickness = CARD_THICKNESS,
  bevelRadius = CARD_BEVEL_RADIUS,
): THREE.BufferGeometry {
  const halfT = thickness * 0.5;
  const bevel = Math.min(bevelRadius, halfT * 0.85, cornerRadius * 0.45);
  const capHalfW = width * 0.5 - bevel;
  const capHalfH = height * 0.5 - bevel;
  const innerR = Math.max(0.01, cornerRadius - bevel);

  const perimeter = buildInnerPerimeter(capHalfW, capHalfH, innerR);
  const loopCount = perimeter.length - 1; // unique points (last duplicates first with u=1)

  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const pushVertex = (
    x: number,
    y: number,
    z: number,
    nx: number,
    ny: number,
    nz: number,
    u: number,
    v: number,
  ): number => {
    const idx = positions.length / 3;
    positions.push(x, y, z);
    normals.push(nx, ny, nz);
    uvs.push(u, v);
    return idx;
  };

  // Slight UV inset keeps the glowing neon card frame right up to the satin bevel
  // with zero sub-texel outer bleed.
  const uvMin = 0.004;
  const uvSpan = 1 - uvMin * 2;

  // --- Group 0: Front Cap (+Z) ---
  const frontStart = indices.length;
  const frontCenter = pushVertex(0, 0, halfT, 0, 0, 1, 0.5, 0.5);
  const frontRingStart = positions.length / 3;
  for (let i = 0; i < loopCount; i++) {
    const p = perimeter[i];
    const u = uvMin + ((p.x / capHalfW) * 0.5 + 0.5) * uvSpan;
    const v = uvMin + ((p.y / capHalfH) * 0.5 + 0.5) * uvSpan;
    pushVertex(p.x, p.y, halfT, 0, 0, 1, u, v);
  }
  for (let i = 0; i < loopCount; i++) {
    const next = (i + 1) % loopCount;
    indices.push(frontCenter, frontRingStart + i, frontRingStart + next);
  }
  const frontCount = indices.length - frontStart;

  // --- Group 1: Back Cap (-Z, horizontally un-mirrored when viewed from behind) ---
  const backStart = indices.length;
  const backCenter = pushVertex(0, 0, -halfT, 0, 0, -1, 0.5, 0.5);
  const backRingStart = positions.length / 3;
  for (let i = 0; i < loopCount; i++) {
    const p = perimeter[i];
    const u = uvMin + (1 - ((p.x / capHalfW) * 0.5 + 0.5)) * uvSpan;
    const v = uvMin + ((p.y / capHalfH) * 0.5 + 0.5) * uvSpan;
    pushVertex(p.x, p.y, -halfT, 0, 0, -1, u, v);
  }
  for (let i = 0; i < loopCount; i++) {
    const next = (i + 1) % loopCount;
    // Reverse winding so outward normal faces -Z
    indices.push(backCenter, backRingStart + next, backRingStart + i);
  }
  const backCount = indices.length - backStart;

  // --- Group 2: Bevelled Side Rim (Front Bevel -> Flat Wall -> Back Bevel) ---
  const rimStart = indices.length;
  type ProfileRing = { offsetR: number; z: number; nr: number; nz: number; v: number };
  const rings: ProfileRing[] = [];
  const totalRings = BEVEL_SEGMENTS * 2 + 2;

  // Front quarter-circle bevel: alpha 0 (flat +Z) -> π/2 (outer wall)
  for (let s = 0; s <= BEVEL_SEGMENTS; s++) {
    const alpha = (s / BEVEL_SEGMENTS) * (Math.PI * 0.5);
    rings.push({
      offsetR: Math.sin(alpha) * bevel,
      z: halfT - bevel + Math.cos(alpha) * bevel,
      nr: Math.sin(alpha),
      nz: Math.cos(alpha),
      v: s / (totalRings - 1),
    });
  }

  // Back quarter-circle bevel: alpha π/2 (outer wall) -> π (flat -Z)
  for (let s = 0; s <= BEVEL_SEGMENTS; s++) {
    const alpha = Math.PI * 0.5 + (s / BEVEL_SEGMENTS) * (Math.PI * 0.5);
    rings.push({
      offsetR: Math.sin(alpha) * bevel,
      z: -halfT + bevel + Math.cos(alpha) * bevel,
      nr: Math.sin(alpha),
      nz: Math.cos(alpha),
      v: (BEVEL_SEGMENTS + 1 + s) / (totalRings - 1),
    });
  }

  const stride = perimeter.length;
  const rimVertexStart = positions.length / 3;
  for (let r = 0; r < rings.length; r++) {
    const ring = rings[r];
    for (let i = 0; i < stride; i++) {
      const p = perimeter[i];
      pushVertex(
        p.x + p.nx * ring.offsetR,
        p.y + p.ny * ring.offsetR,
        ring.z,
        p.nx * ring.nr,
        p.ny * ring.nr,
        ring.nz,
        p.u * 6,
        ring.v,
      );
    }
  }

  for (let r = 0; r < rings.length - 1; r++) {
    const rowA = rimVertexStart + r * stride;
    const rowB = rimVertexStart + (r + 1) * stride;
    for (let i = 0; i < stride - 1; i++) {
      const a = rowA + i;
      const b = rowB + i;
      const c = rowB + i + 1;
      const d = rowA + i + 1;
      indices.push(a, b, c);
      indices.push(a, c, d);
    }
  }
  const rimCount = indices.length - rimStart;

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("normal", new THREE.Float32BufferAttribute(normals, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);

  geometry.clearGroups();
  geometry.addGroup(frontStart, frontCount, 0);
  geometry.addGroup(backStart, backCount, 1);
  geometry.addGroup(rimStart, rimCount, 2);
  geometry.computeBoundingSphere();
  geometry.computeBoundingBox();

  return geometry;
}

/**
 * Generates a lightweight procedural studio environment map via PMREMGenerator
 * (zero external HDR downloads) so the satin metallic bevel and lacquered card
 * surfaces catch crisp, gallery-grade highlights as the card rotates.
 */
export function createSanctuaryEnvMap(renderer: THREE.WebGLRenderer): THREE.Texture {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x161829);

  const addPanel = (
    color: number,
    size: [number, number],
    pos: [number, number, number],
  ) => {
    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(size[0], size[1]),
      new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide }),
    );
    mesh.position.set(pos[0], pos[1], pos[2]);
    mesh.lookAt(0, 0, 0);
    envScene.add(mesh);
  };

  // Soft studio light cards arranged to create smooth metallic edge highlights
  addPanel(0xfff6e5, [18, 12], [12, 14, 16]); // Warm key softbox
  addPanel(0xd8ccff, [16, 14], [-15, 8, 10]); // Cool lavender fill
  addPanel(0xe4dcff, [12, 18], [16, -4, -12]); // Soft lavender back-kicker
  addPanel(0xc4b5fd, [16, 12], [-12, 10, -16]); // Cool rear rim strip
  addPanel(0xffffff, [20, 6], [0, 18, 0]); // Overhead satin highlight strip
  addPanel(0x3a2e52, [22, 22], [0, -16, 0]); // Soft plum floor bounce

  const renderTarget = pmrem.fromScene(envScene, 0.04);
  pmrem.dispose();

  envScene.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.isMesh) {
      mesh.geometry.dispose();
      (mesh.material as THREE.Material).dispose();
    }
  });

  return renderTarget.texture;
}

export type TarotCardRig = {
  mesh: THREE.Mesh;
  materials: {
    front: THREE.MeshPhysicalMaterial;
    back: THREE.MeshPhysicalMaterial;
    rim: THREE.MeshPhysicalMaterial;
  };
  applyTheme: (mode: CardThemeMode) => void;
  /** Case hover: begin a tint transition towards a matcap cell colour (from the current look). */
  retargetMatcapTint: (matcapIndex: number) => void;
  /** Case hover crossfade progress 0..1 (same tween as the legacy matcap transition). */
  setMatcapTintProgress: (progress: number) => void;
  dispose: () => void;
};

/**
 * Hover accents for the "What's inside" cases. The legacy island swapped
 * matcap atlas cells (indices from `data-matcap`); the card keeps the same
 * indices and maps each to a vivid colour taken from the hue of its atlas
 * cell. Indices without an entry (page defaults 0/1/3, intro 19, …) are
 * neutral, so the card keeps its natural artwork there.
 */
const MATCAP_TINTS: Record<number, number> = {
  18: 0x8fb8f0, // lonely      — steel / ice blue
  7: 0x7fd0bd, //  isolated    — sage teal
  8: 0xe0606f, //  unheard     — burgundy rose
  11: 0xffc2ae, // misfit      — peach blush
  9: 0x93da9f, //  pulse       — moss green
  10: 0xf0bd4a, // hearers     — amber gold
  12: 0xfff1d6, // too much    — pearl
};

const TINT_WHITE = new THREE.Color(0xffffff);

function matcapTint(index: number, out: THREE.Color): number {
  const hex = MATCAP_TINTS[Math.round(index)];
  if (hex === undefined) {
    out.copy(TINT_WHITE);
    return 0;
  }
  out.setHex(hex);
  return 1;
}

/**
 * Assembles the volumetric 3D Tarot Card mesh + front/back/rim PBR materials
 * and exposes `applyTheme()` for live Twilight ↔ Moonlit Night transitions.
 */
export function createTarotCardRig(
  textures: TarotCardTextures,
  envMapOrNull: THREE.Texture | null,
): TarotCardRig {
  const faceLit = CARD_LIGHTING_ENABLED;
  const rimLit = CARD_RIM_LIGHTING_ENABLED;
  const envMap = faceLit || rimLit ? envMapOrNull : null;
  const geometry = createTarotCardGeometry();

  textures.front.colorSpace = THREE.SRGBColorSpace;
  textures.backMoonlit.colorSpace = THREE.SRGBColorSpace;
  if (textures.backTwilight) {
    textures.backTwilight.colorSpace = THREE.SRGBColorSpace;
  }

  const front = new THREE.MeshPhysicalMaterial({
    map: textures.front,
    emissive: new THREE.Color(0xffffff),
    emissiveMap: textures.front,
    emissiveIntensity: 0.2,
    roughness: 0.42,
    metalness: 0.06,
    clearcoat: 0.28,
    clearcoatRoughness: 0.28,
    envMap,
    envMapIntensity: 0.5,
  });

  const back = new THREE.MeshPhysicalMaterial({
    map: textures.backMoonlit,
    emissive: new THREE.Color(0xffffff),
    emissiveMap: textures.backMoonlit,
    emissiveIntensity: 0.18,
    roughness: 0.44,
    metalness: 0.08,
    clearcoat: 0.24,
    clearcoatRoughness: 0.3,
    envMap,
    envMapIntensity: 0.5,
  });

  const rim = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(RIM_PALETTES.twilight.color),
    emissive: new THREE.Color(RIM_PALETTES.twilight.emissive),
    emissiveIntensity: RIM_PALETTES.twilight.emissiveIntensity,
    metalness: 0.78,
    roughness: 0.27,
    clearcoat: 0.42,
    clearcoatRoughness: 0.20,
    sheen: 0.35,
    sheenRoughness: 0.35,
    sheenColor: new THREE.Color(RIM_PALETTES.twilight.sheenColor),
    envMap,
    envMapIntensity: 1.4,
  });

  // Unlit surfaces: no diffuse (black base), no specular, no reflections —
  // scene lights cannot touch them, only the emissive map shows.
  const makeUnlit = (m: THREE.MeshPhysicalMaterial) => {
    m.color.setHex(0x000000);
    m.metalness = 0;
    m.roughness = 1;
    m.clearcoat = 0;
    m.sheen = 0;
    m.specularIntensity = 0;
    m.envMapIntensity = 0;
    m.emissiveIntensity = 1;
  };
  if (!faceLit) {
    makeUnlit(front);
    makeUnlit(back);
  }
  if (!rimLit) makeUnlit(rim);

  const mesh = new THREE.Mesh(geometry, [front, back, rim]);
  mesh.name = "tarot-card-the-star";
  mesh.frustumCulled = false;
  // Local pitch applied before the island's spin/scroll rotation, so the lean
  // is preserved while the card turns around the vertical axis.
  mesh.rotation.x = -(CARD_TILT_BACK_DEG * Math.PI) / 180;

  let currentMode: CardThemeMode = "twilight";
  const fromColor = new THREE.Color(0xffffff);
  const toColor = new THREE.Color(0xffffff);
  const tint = new THREE.Color();
  const baseRim = new THREE.Color();
  const baseRimEmissive = new THREE.Color();
  let fromStrength = 0;
  let toStrength = 0;
  let tintProgress = 1;

  const refreshTint = () => {
    const p = Math.max(0, Math.min(1, tintProgress));
    const s = fromStrength + (toStrength - fromStrength) * p;
    tint.copy(fromColor).lerp(toColor, p);

    const palette = RIM_PALETTES[currentMode];
    baseRim.setHex(palette.color);
    baseRimEmissive.setHex(palette.emissive);

    if (faceLit) {
      front.color.copy(TINT_WHITE).lerp(tint, 0.5 * s);
      back.color.copy(TINT_WHITE).lerp(tint, 0.5 * s);
      front.emissive.copy(TINT_WHITE).lerp(tint, s);
      back.emissive.copy(TINT_WHITE).lerp(tint, s);
      front.emissiveIntensity = 0.2 + 0.16 * s;
      back.emissiveIntensity = 0.18 + 0.16 * s;
    } else {
      // Unlit faces: the emissive map is the colour (shown exactly as painted).
      front.emissive.copy(TINT_WHITE).lerp(tint, 0.5 * s);
      back.emissive.copy(TINT_WHITE).lerp(tint, 0.5 * s);
    }

    if (rimLit) {
      rim.color.copy(baseRim).lerp(tint, 0.75 * s);
      rim.emissive.copy(baseRimEmissive).lerp(tint, 0.75 * s);
    } else {
      rim.emissive.copy(baseRim).lerp(tint, 0.75 * s);
    }
  };

  /** Starts a new tint transition from whatever is currently shown (no pops on fast hovers). */
  const retargetMatcapTint = (matcapIndex: number) => {
    const p = Math.max(0, Math.min(1, tintProgress));
    fromStrength = fromStrength + (toStrength - fromStrength) * p;
    fromColor.copy(fromColor).lerp(toColor, p);
    toStrength = matcapTint(matcapIndex, toColor);
    tintProgress = 0;
    refreshTint();
  };

  const setMatcapTintProgress = (progress: number) => {
    tintProgress = progress;
    refreshTint();
  };

  const applyTheme = (mode: CardThemeMode) => {
    currentMode = mode;
    const palette = RIM_PALETTES[mode];
    rim.color.setHex(palette.color);
    rim.emissive.setHex(palette.emissive);
    rim.emissiveIntensity = rimLit ? palette.emissiveIntensity : 1;
    rim.sheenColor.setHex(palette.sheenColor);
    rim.needsUpdate = true;
    refreshTint();

    const targetBack =
      mode === "twilight" && textures.backTwilight
        ? textures.backTwilight
        : textures.backMoonlit;
    if (back.map !== targetBack) {
      back.map = targetBack;
      back.emissiveMap = targetBack;
      back.needsUpdate = true;
    }
  };

  const dispose = () => {
    geometry.dispose();
    front.dispose();
    back.dispose();
    rim.dispose();
  };

  return {
    mesh,
    materials: { front, back, rim },
    applyTheme,
    retargetMatcapTint,
    setMatcapTintProgress,
    dispose,
  };
}
