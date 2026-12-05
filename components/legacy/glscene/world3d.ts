import * as THREE from "three";
import { C, setSSAA as applySSAA, setSSAAQuality as applySSAAQuality } from "./constants";
import { emitter } from "./emitter";
import { getStage } from "./stage";
import { AssetLoader, type LoadEntry, type TextureOptions } from "./loader";
import { Island } from "./island";
import { registerIsland } from "./island-registry";
import { StateDispatcher } from "./state-dispatcher";
import { Postprocessing } from "./postprocessing";
import {
  CARD_LIGHTING_ENABLED,
  CARD_RIM_LIGHTING_ENABLED,
  createSanctuaryEnvMap,
  type CardThemeMode,
} from "./tarot-card";
import type { MouseInput } from "./types";

const CARD_IMAGES_ROOT = "/static/assets/island/images/card/";

/**
 * Scene assembly and render loop — port of the legacy `world3D.js`
 * (legacy bundle module 56). Loads the 3D Tarot Card textures, builds the
 * gallery lighting rig + procedural PMREM environment, wires the card into the
 * exact `Island` scene node, and dispatches every frame through the existing
 * SSAA/FXAA postprocessing pipeline.
 */
export class World3D {
  private island = new Island();
  private loader = new AssetLoader();
  private stateDispatcher: StateDispatcher | null = null;
  private postprocessing: Postprocessing | null = null;
  private kickerLight: THREE.DirectionalLight | null = null;
  private themeListener: ((event: Event) => void) | null = null;

  constructor() {
    registerIsland(this.island);
    emitter.onUpdate((delta) => this.update(delta));
    emitter.onResize((width, height) => this.resize(width, height));
  }

  setState(): Promise<void> {
    this.island.desactivate();
    return new Promise((resolve) => {
      this.stateDispatcher?.setState();
      this.island.activate();
      resolve();
    });
  }

  init(): void {
    const { renderer, scene } = getStage();
    // Lighting is switchable (CARD_LIGHTING_ENABLED): off = unlit card, no
    // light rig and no reflection environment; the code stays intact.
    const needsLight = CARD_LIGHTING_ENABLED || CARD_RIM_LIGHTING_ENABLED;
    const envMap = needsLight ? createSanctuaryEnvMap(renderer) : null;
    // Only materials with an explicit envMapIntensity > 0 (the rim) reflect it.
    scene.environment = null;

    if (needsLight) this.ensureLightingRig(scene);

    scene.add(this.island);
    this.island.init(this.loader, envMap);
    this.postprocessing = new Postprocessing();
    this.stateDispatcher = new StateDispatcher();
  }

  private ensureLightingRig(scene: THREE.Scene): void {
    const existing = scene.getObjectByName("tt-card-lights");
    if (existing) return;

    const lightGroup = new THREE.Group();
    lightGroup.name = "tt-card-lights";

    // Soft ambient fill keeps both Star artwork and dark velvet back crisp
    const hemi = new THREE.HemisphereLight(0xf3f0ff, 0x261e36, 1.15);
    lightGroup.add(hemi);

    // Warm gallery key light sculpting the front face & bevel edge
    const keyLight = new THREE.DirectionalLight(0xfff6e9, 1.55);
    keyLight.position.set(7, 10, 14);
    lightGroup.add(keyLight);

    // Cool rear rim light illuminating the back face & bevel as the card flips
    const rimLight = new THREE.DirectionalLight(0xd2c4ff, 1.35);
    rimLight.position.set(-10, 7, -13);
    lightGroup.add(rimLight);

    // Theme-reactive accent kicker glancing across the satin thickness rim
    const kicker = new THREE.DirectionalLight(0xc4b5fd, 1.0);
    kicker.position.set(11, -5, 6);
    lightGroup.add(kicker);
    this.kickerLight = kicker;

    scene.add(lightGroup);

    const resolveTheme = (): CardThemeMode =>
      typeof document !== "undefined" &&
      document.documentElement.dataset.sanctuary === "moonlit"
        ? "moonlit"
        : "twilight";

    const syncLightTheme = (mode: CardThemeMode) => {
      if (!this.kickerLight) return;
      this.kickerLight.color.setHex(mode === "moonlit" ? 0xfbbf24 : 0xddd3ff);
      this.kickerLight.intensity = mode === "moonlit" ? 1.25 : 1.0;
    };

    syncLightTheme(resolveTheme());

    if (typeof window !== "undefined") {
      if (this.themeListener) {
        window.removeEventListener("tt:themechange", this.themeListener);
      }
      this.themeListener = (event: Event) => {
        const detail = (event as CustomEvent<{ mode?: string }>).detail;
        const mode: CardThemeMode =
          detail?.mode === "moonlit"
            ? "moonlit"
            : detail?.mode === "twilight"
              ? "twilight"
              : resolveTheme();
        syncLightTheme(mode);
      };
      window.addEventListener("tt:themechange", this.themeListener);
    }
  }

  load(): Promise<void> {
    const { renderer } = getStage();
    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();

    const cardTextureOptions: TextureOptions = {
      anisotropy: Math.min(8, maxAnisotropy),
      magFilter: THREE.LinearFilter,
      minFilter: THREE.LinearMipmapLinearFilter,
      wrapS: THREE.ClampToEdgeWrapping,
      wrapT: THREE.ClampToEdgeWrapping,
      generateMipmaps: true,
      flipY: true,
    };

    const manifest: LoadEntry[] = [
      {
        id: "card-front",
        type: "texture",
        url: `${CARD_IMAGES_ROOT}the-star-front.webp`,
        options: cardTextureOptions,
      },
      {
        id: "card-back",
        type: "texture",
        url: `${CARD_IMAGES_ROOT}the-star-back.webp`,
        options: cardTextureOptions,
      },
    ];

    return this.loader.loadFiles(manifest, {
      dracoPath: C.DRACO_PATH,
      useDraco: false,
    });
  }

  update(delta: number): void {
    void delta;
    if (this.postprocessing && C.DPI < 2) {
      this.postprocessing.render();
    } else {
      const { renderer, scene, camera } = getStage();
      renderer.render(scene, camera);
    }
  }

  setPixelRatio(): void {
    getStage().renderer.setPixelRatio(C.DPI);
  }

  setSSAA(value: boolean): void {
    applySSAA(value);
  }

  setSSAAQuality(quality: number): void {
    applySSAAQuality(quality);
  }

  setMatcap(body: number, eyes: number): void {
    this.island.setMatcap(body, eyes);
  }

  setMatcapProgress(progress: number): void {
    this.island.setMatcapProgress(progress);
  }

  setAnimationProgress(progress: number, hard?: boolean): void {
    this.stateDispatcher?.setAnimationProgress(progress, hard);
  }

  setMouse(mouse: MouseInput): void {
    this.stateDispatcher?.setMouse(mouse);
  }

  resize(width: number, height: number): void {
    getStage().renderer.setSize(width, height);
  }
}
