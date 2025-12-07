import imapEmailService from './email.imap.service';
import { validateEmailConfig } from './email.config';
import RfpVendorModel from '../models/RfpVendor';
import ProposalModel from '../models/Proposal';
import vendorDataService from '../modules/vendor/vendor.data.service';
import proposalAnalysisService from '../modules/proposal/proposal-analysis.service';

/**
 * Email Polling Service
 * Polls IMAP for vendor proposal responses and processes them
 */
class EmailPollingService {
  /**
   * Poll for unread emails and process vendor proposals
   */
  async pollForProposals(): Promise<{
    processed: number;
    errors: number;
    proposals: Array<{ proposalId: string; rfpId: string; vendorId: string }>;
  }> {
    try {
      console.log('Polling for proposal emails...');

      // Check email configuration
      const emailConfigValidation = validateEmailConfig();
      if (!emailConfigValidation.isValid) {
        console.log('Email configuration not complete. Missing:', emailConfigValidation.missing.join(', '));
        console.log('Set email environment variables to enable email polling');
        return { processed: 0, errors: 0, proposals: [] };
      }
      if (emailConfigValidation.warnings.length > 0) {
        console.log('Email configuration has placeholder values:', emailConfigValidation.warnings.join(', '));
        console.log('Replace placeholder values with real credentials for email functionality');
        // Continue with polling but it will likely fail - this allows testing other parts
      }

      // Fetch unread emails
      const emails = await imapEmailService.fetchUnreadEmails();

      if (emails.length === 0) {
        console.log('No unread emails found');
        return { processed: 0, errors: 0, proposals: [] };
      }

      console.log(`Found ${emails.length} unread emails`);

      let processed = 0;
      let errors = 0;
      const proposals: Array<{ proposalId: string; rfpId: string; vendorId: string }> = [];

      for (const email of emails) {
        try {
          const result = await this.processProposalEmail(email);
          if (result) {
            processed++;
            proposals.push(result);
          }
        } catch (error) {
          console.error(`Error processing email from ${email.from}:`, error);
          errors++;
        }
      }

      console.log(`Processed ${processed} proposals, ${errors} errors`);
      return { processed, errors, proposals };

    } catch (error) {
      console.error('Error polling for proposals:', error);
      throw error;
    }
  }

  /**
   * Process a single proposal email
   */
  private async processProposalEmail(email: {
    messageId: string;
    from: string;
    subject: string;
    body: string;
    date: Date;
    inReplyTo?: string;
    references?: string[];
  }): Promise<{ proposalId: string; rfpId: string; vendorId: string } | null> {
    try {
      console.log(`Processing proposal email from ${email.from}...`);

      // Find matching RFP and vendor
      const match = await this.findRfpVendorMatch(email);

      if (!match) {
        console.log(`No RFP/vendor match found for email from ${email.from} with subject "${email.subject}"`);
        return null;
      }

      const { rfpId, vendorId } = match;
      console.log(`Match found - RFP: ${rfpId}, Vendor: ${vendorId}`);

      // Check if proposal already exists (avoid duplicates)
      console.log(`Checking for existing proposal...`);
      const existingProposal = await ProposalModel.findOne({ rfpId, vendorId });
      if (existingProposal) {
        console.log(`Proposal already exists for RFP ${rfpId} and vendor ${vendorId} (ID: ${existingProposal._id})`);
        // Still mark as read
        await imapEmailService.markAsRead(email.messageId);
        return null;
      }

      console.log(`Creating new proposal...`);
      // Create proposal record
      const proposal = new ProposalModel({
        rfpId,
        vendorId,
        rawResponse: email.body,
        processingStatus: 'received'
      });

      const savedProposal = await proposal.save();
      console.log(`Proposal saved to database: ${savedProposal._id}`);

      // Update RfpVendor record
      await RfpVendorModel.findOneAndUpdate(
        { rfpId, vendorId },
        {
          hasResponded: true,
          respondedAt: new Date()
        }
      );

      

      console.log(`Created proposal ${savedProposal._id} for RFP ${rfpId} from vendor ${vendorId}`);

      // Trigger proposal analysis (async with proper error handling)
      process.nextTick(async () => {
        try {
          await this.analyzeProposal(savedProposal._id.toString());
        } catch (error) {
          console.error(`❌ Error in async proposal analysis for ${savedProposal._id}:`, error);
        }
      });

      return {
        proposalId: savedProposal._id.toString(),
        rfpId: rfpId.toString(),
        vendorId: vendorId.toString()
      };

    } catch (error) {
      console.error(`Error processing proposal email:`, error);
      throw error;
    }
  }

  /**
   * Find RFP and vendor match for an email
   * Priority: 1) RFP ID in subject, 2) RFP ID in body, 3) In-Reply-To header, 4) Vendor email lookup
   */
  private async findRfpVendorMatch(email: {
    from: string;
    subject: string;
    body: string;
    inReplyTo?: string;
    references?: string[];
  }): Promise<{ rfpId: string; vendorId: string } | null> {
    try {
      // Method 1: Extract RFP ID from subject (assuming format "RFP: {title} [ID: {rfpId}]" or similar)
      const subjectMatch = email.subject.match(/\[ID:\s*([a-f0-9]{24})\]/i);
      if (subjectMatch) {
        const rfpId = subjectMatch[1];
        console.log(`Found RFP ID in subject: ${rfpId}`);
        console.log(`Looking up vendor by email: ${email.from}`);

        const vendor = await vendorDataService.findByEmail(email.from);
        if (vendor) {
          console.log(`Vendor found: ${vendor.name} (${vendor._id})`);
          // Verify RfpVendor record exists
          const rfpVendor = await RfpVendorModel.findOne({ rfpId, vendorId: vendor._id });
          if (rfpVendor) {
            console.log(`RfpVendor record found - vendor was invited to this RFP`);
            return { rfpId, vendorId: vendor._id.toString() };
          } else {
            console.log(`Vendor was not invited to RFP ${rfpId}`);
          }
        } else {
          console.log(`No vendor found with email: ${email.from}`);
        }
      }

      // Method 2: Extract RFP ID from email body (matches "REFERENCE NUMBER: {rfpId}" format)
      const bodyMatch = email.body.match(/REFERENCE NUMBER:\s*([a-f0-9]{24})/i);
      if (bodyMatch) {
        const rfpId = bodyMatch[1];
        console.log(`Found RFP ID in email body: ${rfpId}`);
        console.log(`Looking up vendor by email: ${email.from}`);

        const vendor = await vendorDataService.findByEmail(email.from);
        if (vendor) {
          console.log(`Vendor found: ${vendor.name} (${vendor._id})`);
          // Verify RfpVendor record exists
          const rfpVendor = await RfpVendorModel.findOne({ rfpId, vendorId: vendor._id });
          if (rfpVendor) {
            console.log(`RfpVendor record found - vendor was invited to this RFP`);
            return { rfpId, vendorId: vendor._id.toString() };
          } else {
            console.log(`Vendor was not invited to RFP ${rfpId}`);
          }
        } else {
          console.log(`No vendor found with email: ${email.from}`);
        }
      }

      // Method 3: Check In-Reply-To header (matches Message-ID we sent)
      if (email.inReplyTo) {
        // We need to find the RFP by matching the Message-ID
        // This would require storing messageIds when sending emails
        // For now, we'll skip this method as it's not implemented yet
      }

      // Method 4: Vendor email lookup - find all RFPs this vendor was sent
      const vendor = await vendorDataService.findByEmail(email.from);
      if (vendor) {
        const rfpVendors = await RfpVendorModel.find({
          vendorId: vendor._id,
          hasResponded: false
        }).sort({ sentAt: -1 }); // Most recent first

        if (rfpVendors.length > 0) {
          // Return the most recent RFP this vendor was sent
          return {
            rfpId: rfpVendors[0].rfpId.toString(),
            vendorId: vendor._id.toString()
          };
        }
      }

      return null;

    } catch (error) {
      console.error('Error finding RFP/vendor match:', error);
      return null;
    }
  }

  /**
   * Trigger proposal analysis
   */
  private async analyzeProposal(proposalId: string): Promise<void> {
    try {
      console.log(`Triggering AI analysis for proposal ${proposalId}...`);
      await proposalAnalysisService.analyzeProposal(proposalId);
      console.log(`AI analysis completed for proposal ${proposalId}`);
    } catch (error) {
      console.error(`Error analyzing proposal ${proposalId}:`, error);
    }
  }
}

export default new EmailPollingService();

