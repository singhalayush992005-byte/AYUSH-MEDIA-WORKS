export const EMAIL_REGEX = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
export const SLUG_REGEX = /^[a-z0-9\-]+$/;

export interface LeadInput {
  name: string;
  email: string;
  phone?: string;
  company?: string;
  serviceInterest: string;
  budget?: string;
  message: string;
  honeypot?: string;
}

export interface ValidationResult {
  valid: boolean;
  errors: Record<string, string>;
}

export function isValidEmail(email: string): boolean {
  const trimmed = email.trim();
  return trimmed.length >= 3 && trimmed.length <= 200 && EMAIL_REGEX.test(trimmed);
}

export function validateLeadInput(input: LeadInput): ValidationResult {
  const errors: Record<string, string> = {};

  if (input.honeypot && input.honeypot.trim().length > 0) {
    errors.form = 'Submission rejected.';
    return { valid: false, errors };
  }

  if (!input.name.trim()) {
    errors.name = 'Please enter your full name.';
  } else if (input.name.trim().length > 120) {
    errors.name = 'Name must be 120 characters or fewer.';
  }

  if (!input.email.trim()) {
    errors.email = 'Please enter your email address.';
  } else if (!isValidEmail(input.email)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!input.serviceInterest.trim()) {
    errors.serviceInterest = 'Please select a service.';
  }

  if (input.phone && input.phone.trim().length > 40) {
    errors.phone = 'Phone number must be 40 characters or fewer.';
  }

  if (input.company && input.company.trim().length > 120) {
    errors.company = 'Company name must be 120 characters or fewer.';
  }

  if (!input.message.trim()) {
    errors.message = 'Please share a brief summary of your project.';
  } else if (input.message.trim().length > 2000) {
    errors.message = 'Message must be 2,000 characters or fewer.';
  }

  return { valid: Object.keys(errors).length === 0, errors };
}

export function sanitizeSafeUrl(rawUrl: string | undefined | null): string {
  if (!rawUrl) return '';
  const trimmed = rawUrl.trim();
  if (trimmed.startsWith('/')) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return '';
  } catch {
    return '';
  }
}

export function slugifyText(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s\-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 100);
}

/**
 * Escapes CSV cell values and neutralizes spreadsheet formula injection (=, +, -, @, \t, \r).
 */
export function escapeCsvCell(value: unknown): string {
  const str = String(value ?? '');
  const neutralized = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  const escaped = neutralized.replace(/"/g, '""');
  return `"${escaped}"`;
}

export function generateCsvContent(headers: string[], rows: unknown[][]): string {
  const lines = [headers.map(escapeCsvCell).join(',')];
  for (const row of rows) {
    lines.push(row.map(escapeCsvCell).join(','));
  }
  return lines.join('\r\n');
}

export interface StoreOrderInput {
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
  company?: string;
  notes?: string;
  honeypot?: string;
}

export function validateStoreOrderInput(input: StoreOrderInput): ValidationResult {
  const errors: Record<string, string> = {};

  if (input.honeypot && input.honeypot.trim().length > 0) {
    errors.form = 'Submission rejected.';
    return { valid: false, errors };
  }

  if (!input.customerName.trim()) {
    errors.customerName = 'Please enter your full name.';
  } else if (input.customerName.trim().length > 120) {
    errors.customerName = 'Name must be 120 characters or fewer.';
  }

  if (!input.customerEmail.trim()) {
    errors.customerEmail = 'Please enter your email address.';
  } else if (!isValidEmail(input.customerEmail)) {
    errors.customerEmail = 'Please enter a valid email address.';
  }

  if (input.customerPhone && input.customerPhone.trim().length > 40) {
    errors.customerPhone = 'Phone must be 40 characters or fewer.';
  }

  if (input.company && input.company.trim().length > 120) {
    errors.company = 'Company must be 120 characters or fewer.';
  }

  if (input.notes && input.notes.trim().length > 1000) {
    errors.notes = 'Order notes must be 1,000 characters or fewer.';
  }

  return { valid: Object.keys(errors).length === 0, errors };
}

export function validateAuthCredentials(input: {
  mode: 'login' | 'signup' | 'reset';
  email: string;
  password?: string;
  displayName?: string;
}): ValidationResult {
  const errors: Record<string, string> = {};

  if (!input.email.trim()) {
    errors.email = 'Please enter your email address.';
  } else if (!isValidEmail(input.email)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (input.mode === 'signup') {
    if (!input.displayName?.trim()) {
      errors.displayName = 'Please enter your full name.';
    } else if (input.displayName.trim().length > 80) {
      errors.displayName = 'Name must be 80 characters or fewer.';
    }
  }

  if (input.mode !== 'reset') {
    const pw = input.password || '';
    if (!pw) {
      errors.password = 'Please enter your password.';
    } else if (input.mode === 'signup' && pw.length < 6) {
      errors.password = 'Password must be at least 6 characters.';
    }
  }

  return { valid: Object.keys(errors).length === 0, errors };
}

export function computeCartSubtotal(
  items: { priceUsd: number; quantity: number }[],
): number {
  const sum = items.reduce((acc, item) => {
    const safePrice = Number.isFinite(item.priceUsd) && item.priceUsd > 0 ? item.priceUsd : 0;
    const safeQty = Number.isFinite(item.quantity) && item.quantity > 0 ? Math.floor(item.quantity) : 0;
    return acc + safePrice * safeQty;
  }, 0);
  return Math.round(sum * 100) / 100;
}

