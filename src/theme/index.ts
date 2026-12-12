export const colors = {
  primary: "#7B3652", primaryDark: "#5D263D", accent: "#C79A65",
  background: "#FFF8F2", surface: "#FFFFFF", text: "#2E2630",
  muted: "#786D76", subtle: "#A69AA2", border: "#EDE3E8",
  success: "#2F7D5B", warning: "#B7791F", danger: "#B54747", white: "#FFFFFF",
  primarySoft: "#F5EAEF", successSoft: "#E7F4EC", warningSoft: "#FFF1DF", dangerSoft: "#FBEAEA",
} as const;

export const spacing = { xs: 4, sm: 8, md: 12, lg: 20, xl: 28, "2xl": 36, "3xl": 48 } as const;
export const radius = { sm: 10, md: 16, lg: 20, xl: 28, pill: 999 } as const;
export const typography = { display: 36, h1: 30, h2: 23, body: 16, caption: 12 } as const;

/** Ombres douces et cohérentes (iOS : shadow*, Android : elevation). */
export const shadows = {
  card: { shadowColor: "#5D263D", shadowOpacity: 0.07, shadowRadius: 14, shadowOffset: { width: 0, height: 6 }, elevation: 2 },
  hero: { shadowColor: "#5D263D", shadowOpacity: 0.25, shadowRadius: 20, shadowOffset: { width: 0, height: 10 }, elevation: 6 },
} as const;
