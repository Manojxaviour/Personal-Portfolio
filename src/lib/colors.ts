// The color blocks used across the site. Content items (skills, services,
// categories…) store one of these names, picked from a dropdown in the CMS.
export const PALETTE = {
  violet: { bg: "#6C4BFF", fg: "#FFFFFF", soft: "#E6E0FF" },
  tomato: { bg: "#FF5A36", fg: "#FFFFFF", soft: "#FFE1D9" },
  sun: { bg: "#FFC83D", fg: "#14110F", soft: "#FFF1C9" },
  mint: { bg: "#2FD39A", fg: "#14110F", soft: "#D3F7EA" },
  sky: { bg: "#3D7BFF", fg: "#FFFFFF", soft: "#DCE7FF" },
  pink: { bg: "#FF8AD8", fg: "#14110F", soft: "#FFE3F5" },
  ink: { bg: "#14110F", fg: "#FFFFFF", soft: "#E7E4DD" },
} as const;

export type ColorName = keyof typeof PALETTE;
export const COLOR_NAMES = Object.keys(PALETTE) as ColorName[];

export function color(name: string | null | undefined) {
  return PALETTE[(name as ColorName) in PALETTE ? (name as ColorName) : "violet"];
}

/** Cycles through bright colors for items that don't pick their own. */
export const CYCLE: ColorName[] = ["violet", "sun", "mint", "tomato", "sky", "pink"];
