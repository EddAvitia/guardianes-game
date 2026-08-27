import drawUrl from "../assets/sfx/draw.mp3";
import summonUrl from "../assets/sfx/summon.mp3";
import attackSwingUrl from "../assets/sfx/attack-swing.mp3";
import attackImpactUrl from "../assets/sfx/attack-impact.mp3";
import spellUrl from "../assets/sfx/spell.mp3";
import trapUrl from "../assets/sfx/trap.mp3";
import uiTapUrl from "../assets/sfx/ui-tap.mp3";
import turnChangeUrl from "../assets/sfx/turn-change.mp3";
import victoryUrl from "../assets/sfx/victory.mp3";
import defeatUrl from "../assets/sfx/defeat.mp3";

export type SoundKey =
  | "draw"
  | "summon"
  | "attackSwing"
  | "attackImpact"
  | "spell"
  | "trap"
  | "uiTap"
  | "turnChange"
  | "victory"
  | "defeat";

const SOURCES: Record<SoundKey, string> = {
  draw: drawUrl,
  summon: summonUrl,
  attackSwing: attackSwingUrl,
  attackImpact: attackImpactUrl,
  spell: spellUrl,
  trap: trapUrl,
  uiTap: uiTapUrl,
  turnChange: turnChangeUrl,
  victory: victoryUrl,
  defeat: defeatUrl,
};

const DEFAULT_VOLUME: Partial<Record<SoundKey, number>> = {
  uiTap: 0.35,
  attackImpact: 0.7,
  victory: 0.6,
  defeat: 0.6,
};

/**
 * Pool mínimo de <audio>: un elemento "plantilla" por sonido que se clona en cada `play()` para
 * poder solapar reproducciones (p. ej. dos impactos seguidos) sin cortar la anterior. Sin
 * librería externa — los navegadores móviles bloquean el autoplay hasta el primer gesto del
 * usuario, así que `play()` ignora silenciosamente el rechazo de la promesa en ese caso.
 */
class SoundManagerImpl {
  private muted = false;
  private cache = new Map<SoundKey, HTMLAudioElement>();

  setMuted(muted: boolean): void {
    this.muted = muted;
  }

  isMuted(): boolean {
    return this.muted;
  }

  play(key: SoundKey): void {
    if (this.muted || typeof Audio === "undefined") return;
    try {
      const template = this.getOrCreate(key);
      const node = template.cloneNode(true) as HTMLAudioElement;
      node.volume = DEFAULT_VOLUME[key] ?? 0.5;
      void node.play().catch(() => {
        /* autoplay bloqueado hasta el primer gesto del usuario: ignorar */
      });
    } catch {
      /* entorno sin soporte de audio: ignorar */
    }
  }

  private getOrCreate(key: SoundKey): HTMLAudioElement {
    let el = this.cache.get(key);
    if (!el) {
      el = new Audio(SOURCES[key]);
      el.preload = "auto";
      this.cache.set(key, el);
    }
    return el;
  }
}

export const soundManager = new SoundManagerImpl();
