export interface ThemePalette {
  background: string;
  card: string;
  surface: string;
  border: string;
  text: string;
  muted: string;
  primary: string;
  primaryText: string;
  accent: string;
  success: string;
  warning: string;
  danger: string;
}

export const lightPalette: ThemePalette = {
  background: '#F4F6FA',
  card: '#FFFFFF',
  surface: '#EEF2F8',
  border: '#DFE5EF',
  text: '#0F172A',
  muted: '#64748B',
  primary: '#1D4ED8',
  primaryText: '#FFFFFF',
  accent: '#7C3AED',
  success: '#059669',
  warning: '#D97706',
  danger: '#DC2626',
};

export const darkPalette: ThemePalette = {
  background: '#0B1120',
  card: '#111A2E',
  surface: '#19253F',
  border: '#263554',
  text: '#F1F5F9',
  muted: '#94A3B8',
  primary: '#3B82F6',
  primaryText: '#FFFFFF',
  accent: '#A78BFA',
  success: '#10B981',
  warning: '#F59E0B',
  danger: '#EF4444',
};
