const palette = {
  neutral100: "#FFFFFF",
  neutral200: "#F5F7FC",
  neutral300: "#E2E7F2",
  neutral400: "#B4BCCE",
  neutral500: "#8A93A7",
  neutral600: "#5A647A",
  neutral700: "#3B455C",
  neutral800: "#1E2742",
  neutral900: "#0D1222",

  primary100: "#D5DFF5",
  primary200: "#B8C8F0",
  primary300: "#93ADE5",
  primary400: "#6E95DC",
  primary500: "#4A6ABE",
  primary600: "#253064",

  secondary100: "#E6E4F0",
  secondary200: "#C5C2DF",
  secondary300: "#9A96C2",
  secondary400: "#6D68A3",
  secondary500: "#45407D",

  accent100: "#FFF4E6",
  accent200: "#FFE4BF",
  accent300: "#FFD599",
  accent400: "#FFC56F",
  accent500: "#FFB340",

  angry100: "#FDE8E8",
  angry500: "#D92D20",

  overlay20: "rgba(13, 18, 34, 0.2)",
  overlay50: "rgba(13, 18, 34, 0.5)",
} as const

const avatarColors = [
  "#B8D4F0",
  "#C5BDEE",
  "#E8B8D8",
  "#F0E6B8",
  "#B8E8D0",
  "#C2CAF0",
  "#CBDEB8",
  "#F0D0B8",
  "#DFC8F0",
  "#D0E0A0",
  "#B8E8E4",
  "#F0D0C8",
] as const

export const colors = {
  palette,
  avatarColors,
  transparent: "rgba(0, 0, 0, 0)",
  text: palette.neutral800,
  textDim: palette.neutral600,
  background: palette.neutral200,
  border: palette.neutral400,
  tint: palette.primary400,
  tintInactive: palette.neutral300,
  separator: palette.neutral300,
  error: palette.angry500,
  errorBackground: palette.angry100,
  iconMorning: palette.accent500,
  iconEvening: palette.secondary400,
} as const
