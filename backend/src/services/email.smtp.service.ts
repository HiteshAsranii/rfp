import nodemailer from 'nodemailer';
import { emailConfig } from './email.config';

/**
 * SMTP Email Sending Service
 * Sends RFPs to vendors via email
 */
class SmtpEmailService {
  private transporter: nodemailer.Transporter | null = null;

  /**
   * Initialize SMTP transporter
   */
  private async getTransporter(): Promise<nodemailer.Transporter> {
    if (this.transporter) {
      return this.transporter;
    }

    this.transporter = nodemailer.createTransport({
      host: emailConfig.smtp.host,
      port: emailConfig.smtp.port,
      secure: emailConfig.smtp.secure,
      auth: {
        user: emailConfig.smtp.auth.user,
        pass: emailConfig.smtp.auth.pass,
      },
    });

    return this.transporter;
  }

  /**
   * Send RFP email to a vendor
   */
  async sendRfpEmail(
    to: string,
    subject: string,
    body: string,
    rfpId: string
  ): Promise<{ success: boolean; messageId?: string; error?: string }> {
    try {
      const transporter = await this.getTransporter();

      const mailOptions = {
        from: emailConfig.smtp.from,
        to,
        subject,
        text: body,
        headers: {
          'X-RFP-ID': rfpId, // Custom header to track RFP
        },
      };

      const info = await transporter.sendMail(mailOptions);

      console.log(`✓ Email sent to ${to}: ${info.messageId}`);

      return {
        success: true,
        messageId: info.messageId,
      };
    } catch (error: any) {
      console.error(`✗ Failed to send email to ${to}:`, error.message);
      return {
        success: false,
        error: error.message,
      };
    }
  }

  /**
   * Send RFP to multiple vendors
   */
  async sendRfpToVendors(
    vendors: Array<{ email: string; name: string }>,
    subject: string,
    body: string,
    rfpId: string
  ): Promise<{
    totalSent: number;
    totalFailed: number;
    results: Array<{
      vendor: string;
      email: string;
      success: boolean;
      messageId?: string;
      error?: string;
    }>;
  }> {
    const results: Array<{
      vendor: string;
      email: string;
      success: boolean;
      messageId?: string;
      error?: string;
    }> = [];

    let totalSent = 0;
    let totalFailed = 0;

    for (const vendor of vendors) {
      const result = await this.sendRfpEmail(vendor.email, subject, body, rfpId);

      results.push({
        vendor: vendor.name,
        email: vendor.email,
        success: result.success,
        messageId: result.messageId,
        error: result.error,
      });

      if (result.success) {
        totalSent++;
      } else {
        totalFailed++;
      }

      // Small delay between emails to avoid rate limiting
      await new Promise((resolve) => setTimeout(resolve, 1000));
    }

    return {
      totalSent,
      totalFailed,
      results,
    };
  }

  /**
   * Test SMTP connection
   */
  async testConnection(): Promise<{ success: boolean; error?: string }> {
    try {
      const transporter = await this.getTransporter();
      await transporter.verify();
      return { success: true };
    } catch (error: any) {
      return {
        success: false,
        error: error.message,
      };
    }
  }
}

export default new SmtpEmailService();

