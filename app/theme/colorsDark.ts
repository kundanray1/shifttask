const palette = {
  neutral900: "#FFFFFF",
  neutral800: "#F5F7FC",
  neutral700: "#E2E7F2",
  neutral600: "#B4BCCE",
  neutral500: "#8A93A7",
  neutral400: "#5A647A",
  neutral300: "#3B455C",
  neutral200: "#1E2742",
  neutral100: "#0D1222",

  primary600: "#D5DFF5",
  primary500: "#B8C8F0",
  primary400: "#93ADE5",
  primary300: "#6E95DC",
  primary200: "#4A6ABE",
  primary100: "#253064",

  secondary500: "#E6E4F0",
  secondary400: "#C5C2DF",
  secondary300: "#9A96C2",
  secondary200: "#6D68A3",
  secondary100: "#45407D",

  accent500: "#FFF4E6",
  accent400: "#FFE4BF",
  accent300: "#FFD599",
  accent200: "#FFC56F",
  accent100: "#FFB340",

  angry100: "#FDE8E8",
  angry500: "#D92D20",

  overlay20: "rgba(13, 18, 34, 0.2)",
  overlay50: "rgba(13, 18, 34, 0.5)",
} as const

const avatarColors = [
  "#2A4A6A",
  "#3A2D6E",
  "#6A2A5A",
  "#6A5A2A",
  "#2A6A4A",
  "#2A3A6A",
  "#4A5A2A",
  "#6A4A2A",
  "#5A3A6A",
  "#4A5A2A",
  "#2A6A5A",
  "#6A3A3A",
] as const

export const colors = {
  palette,
  avatarColors,
  transparent: "rgba(0, 0, 0, 0)",
  text: palette.neutral800,
  textDim: palette.neutral600,
  background: palette.neutral200,
  border: palette.neutral400,
  tint: palette.primary500,
  tintInactive: palette.neutral300,
  separator: palette.neutral300,
  error: palette.angry500,
  errorBackground: palette.angry100,
  iconMorning: palette.accent500,
  iconEvening: palette.secondary400,
} as const
