// ─── Musicify Design System ──────────────────────────────────────────────────
// Single source of truth for all colors, spacing, typography, and reusable
// style objects. Import { T, S } from '../theme' in every page/component.

export const T = {
  // Background layers
  bgBase:    '#0d0d0d',   // page background
  bgSurface: '#161616',   // sidebar, navbar, player bar
  bgCard:    '#1e1e1e',   // cards, panels
  bgInput:   '#252525',   // inputs, selects
  bgHover:   '#2a2a2a',   // hover state for rows/items

  // Brand
  accent:    '#1db954',   // Spotify-green primary action
  accentDim: '#17a348',   // pressed / darker green
  coral:     '#ff6f61',   // logo, highlights
  coralDim:  '#e05a4e',

  // Text
  textPrimary:   '#f0f0f0',
  textSecondary: '#a0a0a0',
  textMuted:     '#555555',
  textInverse:   '#0d0d0d',

  // Status
  danger:       '#e53e3e',
  dangerBg:     '#2d1515',
  dangerBorder: '#c53030',
  success:      '#1db954',
  successBg:    '#0f2a18',
  successBorder:'#1db954',
  warning:      '#f6ad55',
  warningBg:    '#2d1f00',

  // Borders / dividers
  border:       '#2a2a2a',
  borderLight:  '#333333',

  // Role badges
  adminBg:    '#3a2000',
  adminText:  '#f6ad55',
  adminBorder:'#b7791f',
  userBg:     '#0f2a18',
  userText:   '#68d391',
  userBorder: '#2f855a',

  // Font
  font: "'Inter', 'Segoe UI', system-ui, sans-serif",
  radius: {
    sm: '8px',
    md: '12px',
    lg: '16px',
    xl: '20px',
    full: '9999px',
  },
};

// ─── Reusable style objects ────────────────────────────────────────────────────
export const S = {
  // Page wrapper
  page: {
    minHeight: '100vh',
    background: T.bgBase,
    color: T.textPrimary,
    fontFamily: T.font,
  },

  // Centered content container
  container: {
    maxWidth: '1100px',
    margin: '0 auto',
    padding: '2rem 1.5rem',
  },

  // Dark card / panel
  card: {
    background: T.bgCard,
    borderRadius: T.radius.lg,
    border: `1px solid ${T.border}`,
    padding: '1.5rem',
  },

  // Form input
  input: {
    width: '100%',
    padding: '0.75rem 1rem',
    borderRadius: T.radius.md,
    border: `1px solid ${T.borderLight}`,
    background: T.bgInput,
    color: T.textPrimary,
    fontSize: '1rem',
    outline: 'none',
    boxSizing: 'border-box',
    fontFamily: T.font,
  },

  // Label above input
  label: {
    fontSize: '0.82rem',
    color: T.textSecondary,
    marginBottom: '0.3rem',
    display: 'block',
    fontWeight: '500',
  },

  // Primary green button
  btnPrimary: {
    padding: '0.75rem 1.5rem',
    borderRadius: T.radius.full,
    background: T.accent,
    color: T.textInverse,
    fontWeight: '700',
    fontSize: '0.95rem',
    border: 'none',
    cursor: 'pointer',
    fontFamily: T.font,
  },

  // Ghost / outline button
  btnGhost: {
    padding: '0.75rem 1.5rem',
    borderRadius: T.radius.full,
    background: 'transparent',
    color: T.textSecondary,
    fontWeight: '600',
    fontSize: '0.95rem',
    border: `1px solid ${T.borderLight}`,
    cursor: 'pointer',
    fontFamily: T.font,
  },

  // Danger button
  btnDanger: {
    padding: '0.4rem 0.9rem',
    borderRadius: T.radius.sm,
    background: T.dangerBg,
    color: '#fc8181',
    fontWeight: '600',
    fontSize: '0.85rem',
    border: `1px solid ${T.dangerBorder}`,
    cursor: 'pointer',
    fontFamily: T.font,
  },

  // Error alert box
  alertError: {
    background: T.dangerBg,
    border: `1px solid ${T.dangerBorder}`,
    color: '#fc8181',
    padding: '0.7rem 1rem',
    borderRadius: T.radius.sm,
    fontSize: '0.9rem',
    marginBottom: '1rem',
  },

  // Success alert box
  alertSuccess: {
    background: T.successBg,
    border: `1px solid ${T.successBorder}`,
    color: T.accent,
    padding: '0.7rem 1rem',
    borderRadius: T.radius.sm,
    fontSize: '0.9rem',
    marginBottom: '1rem',
    textAlign: 'center',
  },

  // Section heading
  sectionTitle: {
    fontSize: '1.25rem',
    fontWeight: '700',
    color: T.textPrimary,
    marginBottom: '1rem',
  },

  // Page heading
  pageHeading: {
    fontSize: '1.8rem',
    fontWeight: '700',
    color: T.textPrimary,
    margin: 0,
  },

  // Divider line
  divider: {
    height: '1px',
    background: T.border,
    margin: '1rem 0',
    border: 'none',
  },

  // Table styles
  table: { width: '100%', borderCollapse: 'collapse', background: T.bgCard },
  th: {
    padding: '0.8rem 1rem',
    textAlign: 'left',
    background: '#1a1a1a',
    color: T.textSecondary,
    fontSize: '0.75rem',
    textTransform: 'uppercase',
    letterSpacing: '0.06em',
    borderBottom: `1px solid ${T.border}`,
  },
  td: {
    padding: '0.8rem 1rem',
    color: T.textPrimary,
    fontSize: '0.9rem',
    borderBottom: `1px solid ${T.border}`,
    verticalAlign: 'middle',
  },
};
