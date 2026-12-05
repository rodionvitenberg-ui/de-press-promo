import * as THREE from "three";
import { emitter } from "./emitter";
import type { AssetLoader } from "./loader";
import {
  createTarotCardRig,
  type CardThemeMode,
  type TarotCardRig,
} from "./tarot-card";

/**
 * Scene hero node (`Island` class preserved 1:1 for `StatesBehaviour`,
 * `StateDispatcher`, `World3D`, and `runtime/island.ts` bindings).
 *
 * Carries the volumetric 3D Tarot Card ("The Star" front + Tarot Tales signature
 * back + satin metallic bevelled rim synced live to Twilight / Moonlit Night)
 * in the exact same parent node and coordinate space where the floating island
 * previously lived, preserving every scroll keypoint, spline rotation, mouse
 * parallax curve, and page transition verbatim.
 */
export class Island extends THREE.Object3D {
  animationMixer: THREE.AnimationMixer | null = null;
  currentMatCapBody = 0;
  matcapProgression = 0;

  private cardRig: TarotCardRig | null = null;
  private themeListener: ((event: Event) => void) | null = null;

  constructor() {
    super();
    this.visible = false;
  }

  activate(): void {
    this.visible = true;
  }

  desactivate(): void {
    this.visible = false;
  }

  update(delta: number): void {
    this.animationMixer?.update(delta);
  }

  init(loader: AssetLoader, envMap: THREE.Texture | null): void {
    const front = loader.getResourceData("card-front") as THREE.Texture;
    const backMoonlit = loader.getResourceData("card-back") as THREE.Texture;
    const backTwilight =
      (loader.getResourceData("card-back-twilight") as THREE.Texture | undefined) ??
      null;

    this.cardRig = createTarotCardRig(
      { front, backMoonlit, backTwilight },
      envMap,
    );
    this.add(this.cardRig.mesh);

    const resolveTheme = (): CardThemeMode =>
      typeof document !== "undefined" &&
      document.documentElement.dataset.sanctuary === "moonlit"
        ? "moonlit"
        : "twilight";

    this.applyTheme(resolveTheme());
    // Re-apply the matcap state requested before the card finished loading.
    this.cardRig.retargetMatcapTint(this.currentMatCapBody);
    this.cardRig.setMatcapTintProgress(this.matcapProgression);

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
        this.applyTheme(mode);
      };
      window.addEventListener("tt:themechange", this.themeListener);
    }

    emitter.onUpdate((delta) => this.update(delta));
  }

  applyTheme(mode: CardThemeMode): void {
    this.cardRig?.applyTheme(mode);
  }

  /** Matcap crossfade progress (0..1) — drives the card colour wash like the legacy island. */
  setMatcapProgress(progress: number): void {
    this.matcapProgression = progress;
    this.cardRig?.setMatcapTintProgress(progress);
  }

  /** `eyes` is kept for API compatibility — the card has no eye meshes. */
  setMatcap(body: number, eyes: number): void {
    void eyes;
    this.setMatcaps(this.currentMatCapBody, body);
  }

  /** Switches the matcap cell: the card fades from its current colour towards the new cell's accent. */
  setMatcaps(bodyFirst: number, bodySecond: number): void {
    void bodyFirst;
    const idx = Number.parseInt(String(bodySecond), 10);
    this.currentMatCapBody = idx;
    this.cardRig?.retargetMatcapTint(idx);
  }
}
