import Imap from 'imap';
import { simpleParser } from 'mailparser';
import { emailConfig } from './email.config';

/**
 * IMAP Email Receiving Service
 * Polls inbox for vendor responses
 */
class ImapEmailService {
  private imap: Imap | null = null;

  /**
   * Connect to IMAP server
   */
  private async connect(): Promise<Imap> {
    if (this.imap && this.imap.state === 'authenticated') {
      return this.imap;
    }

    return new Promise((resolve, reject) => {
      const imap = new Imap({
        user: emailConfig.imap.auth.user,
        password: emailConfig.imap.auth.pass,
        host: emailConfig.imap.host,
        port: emailConfig.imap.port,
        tls: emailConfig.imap.tls,
        tlsOptions: { rejectUnauthorized: false },
      });

      imap.once('ready', () => {
        this.imap = imap;
        resolve(imap);
      });

      imap.once('error', (err: any) => {
        reject(err);
      });

      imap.connect();
    });
  }

  /**
   * Fetch unread emails from inbox
   */
  async fetchUnreadEmails(): Promise<
    Array<{
      messageId: string;
      from: string;
      subject: string;
      body: string;
      date: Date;
      inReplyTo?: string;
      references?: string[];
    }>
  > {
    return new Promise(async (resolve, reject) => {
      try {
        const imap = await this.connect();

        imap.openBox('INBOX', false, (err) => {
          if (err) {
            reject(err);
            return;
          }

          // Search for unseen emails
          imap.search(['UNSEEN'], (err, results) => {
            if (err) {
              console.error('IMAP search error:', err);
              reject(err);
              return;
            }

            console.log(`DEBUG: Search returned ${results ? results.length : 0} total emails`);

            if (!results || results.length === 0) {
              console.log('No emails found in inbox');
              resolve([]);
              return;
            }

            console.log(`Found ${results.length} emails (searching ALL for debugging)`);

            const emails: Array<{
              messageId: string;
              from: string;
              subject: string;
              body: string;
              date: Date;
              inReplyTo?: string;
              references?: string[];
            }> = [];

            const fetch = imap.fetch(results, { bodies: '' });
            let fetchedCount = 0;
            let parsedCount = 0;

            console.log(`DEBUG: Starting to fetch ${results.length} emails...`);

            fetch.on('message', (msg, seqno) => {
              fetchedCount++;
              console.log(`DEBUG: Fetching email #${seqno} (${fetchedCount}/${results.length})`);
              let buffer = '';

              msg.on('body', (stream: any) => {
                stream.on('data', (chunk: Buffer) => {
                  buffer += chunk.toString('utf8');
                });
                stream.once('end', async () => {
                  try {
                    console.log(`DEBUG: Parsing email #${seqno}...`);
                    const parsed = await simpleParser(buffer);

                    // Extract email address from "Name <email@example.com>" format
                    const fromAddress = parsed.from?.value?.[0]?.address || parsed.from?.text || '';

                    console.log(`DEBUG: Parsed email from: ${fromAddress}, subject: ${parsed.subject}`);

                    emails.push({
                      messageId: parsed.messageId || '',
                      from: fromAddress,
                      subject: parsed.subject || '',
                      body: parsed.text || '',
                      date: parsed.date || new Date(),
                      inReplyTo: parsed.inReplyTo || undefined,
                      references: Array.isArray(parsed.references) ? parsed.references : parsed.references ? [parsed.references] : undefined,
                    });

                    parsedCount++;
                    console.log(`DEBUG: Parsed ${parsedCount}/${fetchedCount} emails so far. Emails array length: ${emails.length}`);
                  } catch (err) {
                    console.error('Error parsing email:', err);
                    parsedCount++;
                  }
                });
              });
            });

            fetch.once('error', (err) => {
              console.error('DEBUG: Fetch error:', err);
              reject(err);
            });

            fetch.once('end', () => {
              console.log(`DEBUG: Fetch ended. Fetched: ${fetchedCount}, Parsed: ${parsedCount}, Emails array: ${emails.length}`);

              // Wait a bit for async parsing to complete
              setTimeout(() => {
                console.log(`DEBUG: After timeout - Emails array length: ${emails.length}`);
                console.log('Done fetching emails');
                imap.end();
                resolve(emails);
              }, 2000); // Wait 2 seconds for parsing to complete
            });
          });
        });
      } catch (error) {
        reject(error);
      }
    });
  }

  /**
   * Mark email as read
   */
  async markAsRead(messageId: string): Promise<boolean> {
    try {
      const imap = await this.connect();

      return new Promise((resolve, reject) => {
        imap.openBox('INBOX', false, (err) => {
          if (err) {
            reject(err);
            return;
          }

          imap.search([['HEADER', 'MESSAGE-ID', messageId]], (err, results) => {
            if (err || !results || results.length === 0) {
              resolve(false);
              return;
            }

            imap.addFlags(results, ['\\Seen'], (err) => {
              if (err) {
                resolve(false);
              } else {
                resolve(true);
              }
              imap.end();
            });
          });
        });
      });
    } catch (error) {
      return false;
    }
  }

  /**
   * Test IMAP connection
   */
  async testConnection(): Promise<{ success: boolean; error?: string }> {
    return new Promise(async (resolve) => {
      try {
        const imap = await this.connect();
        imap.end();
        resolve({ success: true });
      } catch (error: any) {
        resolve({
          success: false,
          error: error.message,
        });
      }
    });
  }

  /**
   * Close IMAP connection
   */
  disconnect() {
    if (this.imap) {
      this.imap.end();
      this.imap = null;
    }
  }
}

export default new ImapEmailService();

