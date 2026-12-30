import sizes from "./screens.json";

export type ScreenName = keyof typeof sizes;

export interface Screen {
  src: string;
  width: number;
  height: number;
}

/** A photograph of the real platform taken by scripts/capture-screens.mjs. */
export function screen(name: ScreenName): Screen {
  return { src: `/screens/${name}.webp`, ...sizes[name] };
}
