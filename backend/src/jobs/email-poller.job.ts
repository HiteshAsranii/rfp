import emailPollingService from '../services/email-polling.service';

/**
 * Email Poller Job
 * Background job that periodically polls for vendor proposal emails
 */
class EmailPollerJob {
  private intervalId: NodeJS.Timeout | null = null;
  private readonly POLL_INTERVAL = 2 * 60 * 1000; // 2 minutes in milliseconds
  private isRunning = false;

  /**
   * Start the email polling job
   */
  start(): void {
    if (this.isRunning) {
      console.log('Email poller is already running');
      return;
    }

    console.log('Starting email poller job (polling every 2 minutes)...');
    this.isRunning = true;

    // Run immediately on start
    this.pollEmails();

    // Then set up interval
    this.intervalId = setInterval(() => {
      this.pollEmails();
    }, this.POLL_INTERVAL);
  }

  /**
   * Stop the email polling job
   */
  stop(): void {
    if (!this.isRunning) {
      console.log('Email poller is not running');
      return;
    }

    console.log('Stopping email poller job...');
    this.isRunning = false;

    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
  }

  /**
   * Check if the job is currently running
   */
  isActive(): boolean {
    return this.isRunning;
  }

  /**
   * Get the polling interval in milliseconds
   */
  getPollInterval(): number {
    return this.POLL_INTERVAL;
  }

  /**
   * Execute a single poll cycle
   */
  private async pollEmails(): Promise<void> {
    const startTime = Date.now();

    try {
      console.log(`[${new Date().toISOString()}] Starting email poll...`);

      const result = await emailPollingService.pollForProposals();

      const duration = Date.now() - startTime;
      console.log(`[${new Date().toISOString()}] Email poll completed in ${duration}ms`);
      console.log(`   Processed: ${result.processed}, Errors: ${result.errors}, Proposals: ${result.proposals.length}`);

      if (result.proposals.length > 0) {
        console.log('   New proposals:', result.proposals.map(p => `RFP:${p.rfpId} Vendor:${p.vendorId}`).join(', '));
      }

    } catch (error) {
      const duration = Date.now() - startTime;
      console.error(`❌ [${new Date().toISOString()}] Email poll failed after ${duration}ms:`, error);

      // Don't stop the job on errors, just log and continue
      // The job will retry on the next interval
    }
  }

  /**
   * Force a manual poll (for testing or manual triggers)
   */
  async pollNow(): Promise<{
    processed: number;
    errors: number;
    proposals: Array<{ proposalId: string; rfpId: string; vendorId: string }>;
  }> {
    console.log('Manual email poll triggered...');
    return await emailPollingService.pollForProposals();
  }
}

// Export singleton instance
export default new EmailPollerJob();

