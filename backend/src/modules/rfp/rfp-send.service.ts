import rfpDataService from './rfp.data.service';
import vendorDataService from '../vendor/vendor.data.service';
import RfpVendorModel from '../../models/RfpVendor';
import smtpEmailService from '../../services/email.smtp.service';

/**
 * RFP Send Service
 * Handles sending RFPs to vendors via email
 */
class RfpSendService {
  /**
   * Send RFP to selected vendors
   */
  async sendToVendors(rfpId: string, vendorIds: string[]) {
    try {
      // Get RFP
      const rfp = await rfpDataService.findById(rfpId);
      if (!rfp) {
        throw new Error('RFP not found');
      }

      if (!rfp.emailBody) {
        throw new Error('RFP email body not generated');
      }

      // Get vendors
      const vendors = await Promise.all(
        vendorIds.map((id) => vendorDataService.findById(id))
      );

      const validVendors = vendors.filter((v) => v !== null);

      if (validVendors.length === 0) {
        throw new Error('No valid vendors found');
      }

      // Send emails
      const emailSubject = `RFP: ${rfp.title} [ID: ${rfpId}]`;
      const results = await smtpEmailService.sendRfpToVendors(
        validVendors.map((v) => ({ email: v!.email, name: v!.name })),
        emailSubject,
        rfp.emailBody,
        rfpId
      );

      // Create RfpVendor records for tracking
      const rfpVendorRecords = await Promise.all(
        results.results.map(async (result) => {
          const vendor = validVendors.find((v) => v!.email === result.email);
          if (!vendor) return null;

          // Check if record already exists
          const existing = await RfpVendorModel.findOne({
            rfpId,
            vendorId: vendor._id,
          });

          if (existing) {
            // Update existing record
            existing.sentAt = new Date();
            if (result.success) {
              existing.hasResponded = false;
            }
            return await existing.save();
          } else {
            // Create new record
            const rfpVendor = new RfpVendorModel({
              rfpId,
              vendorId: vendor._id,
              sentAt: new Date(),
              hasResponded: false,
            });
            return await rfpVendor.save();
          }
        })
      );

      // Update RFP status to "sent"
      await rfpDataService.updateStatus(rfpId, 'sent');

      return {
        success: true,
        message: `RFP sent to ${results.totalSent} vendor(s)`,
        data: {
          totalSent: results.totalSent,
          totalFailed: results.totalFailed,
          results: results.results,
          rfpVendors: rfpVendorRecords.filter((r) => r !== null),
        },
      };
    } catch (error: any) {
      throw new Error(`Failed to send RFP: ${error.message}`);
    }
  }

  /**
   * Get vendors for an RFP (which ones were sent, which responded)
   */
  async getVendorsForRfp(rfpId: string) {
    const rfpVendors = await RfpVendorModel.find({ rfpId }).populate('vendorId');
    return rfpVendors;
  }
}

export default new RfpSendService();

