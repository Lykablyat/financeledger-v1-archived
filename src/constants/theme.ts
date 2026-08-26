export const THEME = {
  // --- PRIMARY: WHITE & RED LIGHT MODE ---
  light: {
    bg: '#FFFFFF',              // Pure crisp white
    card: '#FFFFFF',            // Crisp card background
    cardLight: '#F3F4F6',       // Subtle light gray for chip/button backings
    cardBorder: '#E5E7EB',      // High-contrast clean 1px border
    cardBorderActive: '#DC2626',// Crimson red active border
    textPrimary: '#111827',     // Deep charcoal black for ultra-high readability
    textSecondary: '#4B5563',   // Medium slate gray for secondary labels
    textMuted: '#9CA3AF',       // Muted gray for timestamps
    income: '#111827',          // Deep black for income (clean classic ledger)
    incomeBg: '#F3F4F6',        // Subtle gray
    incomeBorder: '#D1D5DB',
    expense: '#DC2626',         // Crimson red for expenses
    expenseBg: '#FEF2F2',       // Subtle red tint
    expenseBorder: '#FCA5A5',
    financing: '#DC2626',       // Red accent for financed debt commitments
    financingBg: '#FEF2F2',
    financingBorder: '#FCA5A5',
    accent: '#DC2626',          // Primary brand red
    accentHover: '#B91C1C',
    warning: '#DC2626',
    warningBg: '#FEF2F2',
    inputBg: '#F9FAFB',
    inputBorder: '#D1D5DB',
    navBg: '#FFFFFF',
    navBorder: '#E5E7EB',
    modalOverlay: 'rgba(0, 0, 0, 0.6)',
  },

  // --- TOGGLE-ABLE: BLACK & RED DARK MODE ---
  dark: {
    bg: '#000000',              // Pure deep black
    card: '#111111',            // Solid dark card background
    cardLight: '#1A1A1A',       // Elevated dark surface
    cardBorder: '#262626',      // Crisp border for OLED / dark display
    cardBorderActive: '#EF4444',// Bright crimson red active border
    textPrimary: '#F9FAFB',     // Pure crisp white text
    textSecondary: '#9CA3AF',   // Medium gray
    textMuted: '#6B7280',       // Muted gray
    income: '#F9FAFB',          // Crisp white for income
    incomeBg: '#1F2937',
    incomeBorder: '#374151',
    expense: '#EF4444',         // Vibrant crimson red for expenses
    expenseBg: '#2A0808',       // Deep red background
    expenseBorder: '#7F1D1D',
    financing: '#EF4444',       // Red for financing
    financingBg: '#2A0808',
    financingBorder: '#7F1D1D',
    accent: '#EF4444',          // Primary red
    accentHover: '#DC2626',
    warning: '#EF4444',
    warningBg: '#2A0808',
    inputBg: '#141414',
    inputBorder: '#333333',
    navBg: '#0A0A0A',
    navBorder: '#1F1F1F',
    modalOverlay: 'rgba(0, 0, 0, 0.85)',
  },

  spacing: {
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 20,
    xxl: 24,
  },
  radius: {
    sm: 6,
    md: 10,
    lg: 14,
    xl: 18,
    full: 9999,
  },
};
