export const darkColors = {
  background: "#11130F",
  surface: "#191C18",
  surfaceAlt: "#252922",
  primary: "#84B894",
  primaryPressed: "#6FA380",
  primaryContainer: "#26362B",
  primaryContainerPressed: "#304435",
  onPrimaryContainer: "#C0DFC6",
  secondary: "#9ABBA1",
  onPrimary: "#142117",
  textPrimary: "#F1F2EC",
  textSecondary: "#BAC0B4",
  success: "#32D583",
  danger: "#F97066",
  warning: "#FEC84B",
  outline: "#383D35",
  streakSurface: "#3A2F1B",
  streakAccent: "#F0C36A",
  correctSurface: "#263243",
  correctAccent: "#A9C3E8",
} as const;

export const lightColors = {
  background: "#F7F6F1",
  surface: "#FFFEFC",
  surfaceAlt: "#EEEDE6",
  primary: "#286444",
  primaryPressed: "#205239",
  primaryContainer: "#E3EEE4",
  primaryContainerPressed: "#D5E4D7",
  onPrimaryContainer: "#203D2A",
  secondary: "#42654F",
  onPrimary: "#FBFDFB",
  textPrimary: "#20251F",
  textSecondary: "#586258",
  success: "#0F9D58",
  danger: "#D93025",
  warning: "#B7791F",
  outline: "#D8DCD3",
  streakSurface: "#F9EFD9",
  streakAccent: "#946200",
  correctSurface: "#E8EEF6",
  correctAccent: "#47658E",
} as const;

export type AppColors = {
  [Key in keyof typeof lightColors]: string;
};
