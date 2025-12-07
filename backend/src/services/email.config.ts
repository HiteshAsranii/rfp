/**
 * Email Configuration
 * Reads email credentials from environment variables
 */

// Debug: Log environment variables (remove in production)
console.log('Loading email config from environment...');
console.log('  SMTP_HOST:', process.env.SMTP_HOST ? '✓' : '✗');
console.log('  IMAP_HOST:', process.env.IMAP_HOST ? '✓' : '✗');

export const emailConfig = {
  smtp: {
    host: process.env.SMTP_HOST || '',
    port: parseInt(process.env.SMTP_PORT || '587', 10),
    secure: false, // true for 465, false for other ports
    auth: {
      user: process.env.SMTP_USER || '',
      pass: process.env.SMTP_PASS || '',
    },
    from: process.env.SMTP_FROM || process.env.SMTP_USER || '',
  },
  imap: {
    host: process.env.IMAP_HOST || '',
    port: parseInt(process.env.IMAP_PORT || '993', 10),
    tls: true,
    auth: {
      user: process.env.IMAP_USER || '',
      pass: process.env.IMAP_PASS || '',
    },
  },
};

/**
 * Validate email configuration
 * Call this on server startup to ensure all required credentials are set
 */
export function validateEmailConfig(): { isValid: boolean; missing: string[]; warnings: string[] } {
  const required = {
    SMTP_HOST: emailConfig.smtp.host,
    SMTP_PORT: emailConfig.smtp.port.toString(),
    SMTP_USER: emailConfig.smtp.auth.user,
    SMTP_PASS: emailConfig.smtp.auth.pass,
    IMAP_HOST: emailConfig.imap.host,
    IMAP_PORT: emailConfig.imap.port.toString(),
    IMAP_USER: emailConfig.imap.auth.user,
    IMAP_PASS: emailConfig.imap.auth.pass,
  };

  const missing: string[] = [];
  const warnings: string[] = [];

  Object.entries(required).forEach(([key, value]) => {
    if (!value || value === '' || value === 'NaN') {
      missing.push(key);
    } else if (value === 'xyz' || value === 'your-password' || value === 'your-email' || value.includes('TODO')) {
      warnings.push(`${key} appears to be a placeholder value`);
    }
  });

  return {
    isValid: missing.length === 0,
    missing,
    warnings,
  };
}

