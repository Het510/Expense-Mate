// Application theme and constants
export const COLORS = {
  primary: '#1A237E',       // Navy blue
  primaryLight: '#3949AB',  // Light navy
  primaryDark: '#0D1550',   // Dark navy
  secondary: '#1565C0',     // Blue
  secondaryLight: '#42A5F5',// Light blue
  accent: '#00BCD4',        // Cyan accent

  income: '#2E7D32',        // Green for income
  incomeLight: '#4CAF50',   // Light green
  incomeBackground: '#E8F5E9',

  expense: '#C62828',       // Red for expenses
  expenseLight: '#EF5350',  // Light red
  expenseBackground: '#FFEBEE',

  white: '#FFFFFF',
  background: '#F5F7FA',
  card: '#FFFFFF',
  surface: '#F0F4FF',
  border: '#E0E7FF',

  text: '#1A1A2E',
  textSecondary: '#546E7A',
  textLight: '#90A4AE',
  textMuted: '#B0BEC5',

  success: '#2E7D32',
  warning: '#F57F17',
  error: '#C62828',
  info: '#1565C0',

  grey100: '#F5F5F5',
  grey200: '#EEEEEE',
  grey300: '#E0E0E0',
  grey400: '#BDBDBD',
  grey500: '#9E9E9E',

  shadow: '#000000',
  overlay: 'rgba(0,0,0,0.5)',
};

export const FONTS = {
  h1: { fontSize: 28, fontWeight: '700', color: COLORS.text },
  h2: { fontSize: 24, fontWeight: '700', color: COLORS.text },
  h3: { fontSize: 20, fontWeight: '600', color: COLORS.text },
  h4: { fontSize: 18, fontWeight: '600', color: COLORS.text },
  body: { fontSize: 15, fontWeight: '400', color: COLORS.text },
  bodySmall: { fontSize: 13, fontWeight: '400', color: COLORS.textSecondary },
  label: { fontSize: 12, fontWeight: '500', color: COLORS.textSecondary, letterSpacing: 0.5 },
  caption: { fontSize: 11, fontWeight: '400', color: COLORS.textLight },
  button: { fontSize: 16, fontWeight: '600', color: COLORS.white },
  amount: { fontSize: 32, fontWeight: '700', color: COLORS.text },
};

export const SIZES = {
  padding: 16,
  paddingSmall: 8,
  paddingLarge: 24,
  borderRadius: 12,
  borderRadiusSmall: 8,
  borderRadiusLarge: 20,
  borderRadiusXL: 28,
  iconSize: 24,
  iconSizeSmall: 18,
  iconSizeLarge: 32,
};

export const SHADOWS = {
  small: {
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  medium: {
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 4,
  },
  large: {
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.16,
    shadowRadius: 12,
    elevation: 8,
  },
};

export const INCOME_CATEGORIES = [
  { label: 'Salary', icon: 'briefcase', color: '#1565C0' },
  { label: 'Business', icon: 'storefront', color: '#6A1B9A' },
  { label: 'Freelance', icon: 'laptop', color: '#00695C' },
  { label: 'Investment', icon: 'trending-up', color: '#E65100' },
  { label: 'Other Income', icon: 'add-circle', color: '#37474F' },
];

export const EXPENSE_CATEGORIES = [
  { label: 'Food', icon: 'restaurant', color: '#E53935' },
  { label: 'Shopping', icon: 'shopping-bag', color: '#8E24AA' },
  { label: 'Transport', icon: 'directions-car', color: '#1E88E5' },
  { label: 'Education', icon: 'school', color: '#00897B' },
  { label: 'Entertainment', icon: 'movie', color: '#FB8C00' },
  { label: 'Health', icon: 'local-hospital', color: '#E53935' },
  { label: 'Bills', icon: 'receipt', color: '#546E7A' },
  { label: 'Rent', icon: 'home', color: '#6D4C41' },
  { label: 'Other', icon: 'more-horiz', color: '#78909C' },
];

export const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

export const CURRENCY = '₹';
