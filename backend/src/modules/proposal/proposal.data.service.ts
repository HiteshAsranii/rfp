import ProposalModel from '../../models/Proposal';

/**
 * Proposal Data Service Layer
 * Handles all database operations for Proposals
 */
class ProposalDataService {
  /**
   * Create a new proposal in the database
   */
  async create(proposalData: {
    rfpId: string;
    vendorId: string;
    rawResponse: string;
    processingStatus?: string;
  }) {
    const proposal = new ProposalModel(proposalData);
    return await proposal.save();
  }

  /**
   * Find proposal by ID
   */
  async findById(id: string) {
    return await ProposalModel.findById(id);
  }

  /**
   * Find all proposals with optional filters
   */
  async findAll(filters?: { rfpId?: string; vendorId?: string; processingStatus?: string }) {
    const query = filters || {};
    const proposals = await ProposalModel.find(query)
      .populate('rfpId', 'title description items budgetTotal')
      .populate('vendorId', 'name email contactName')
      .sort({ createdAt: -1 });

    // Transform the data to match frontend expectations
    return proposals.map(proposal => {
      const proposalObj = proposal.toObject();
      return {
        ...proposalObj,
        vendor: proposalObj.vendorId, // Move vendorId to vendor field
        vendorId: proposalObj.vendorId?._id // Keep vendorId as the ObjectId
      };
    });
  }

  /**
   * Find proposals by RFP ID
   */
  async findByRfpId(rfpId: string) {
    console.log('Debug - Finding proposals for RFP:', rfpId);

    const proposals = await ProposalModel.find({ rfpId })
      .populate('rfpId', 'title description items budgetTotal deliveryDeadline paymentTerms warrantyRequiredMonths')
      .populate('vendorId', 'name email contactName')
      .sort({ createdAt: -1 });

    console.log('Debug - Found', proposals.length, 'proposals');

    // Check if vendor exists separately
    if (proposals.length > 0) {
      const VendorModel = (await import('../../models/Vendor')).default;
      const vendorId = proposals[0].vendorId;
      console.log('Debug - Checking vendor existence for ID:', vendorId);

      if (vendorId) {
        const vendorExists = await VendorModel.findById(vendorId);
        console.log('Debug - Vendor exists in DB:', !!vendorExists);
        if (vendorExists) {
          console.log('Debug - Vendor data:', vendorExists);
        }
      }
    }

    // Transform the data to match frontend expectations
    return proposals.map(proposal => {
      const proposalObj = proposal.toObject();
      console.log('Debug - Full proposal object:', JSON.stringify(proposalObj, null, 2));

      const transformed = {
        ...proposalObj,
        vendor: proposalObj.vendorId, // Move vendorId to vendor field
        vendorId: proposalObj.vendorId?._id // Keep vendorId as the ObjectId
      };

      console.log('Debug - Final vendor data:', transformed.vendor);
      return transformed;
    });
  }

  /**
   * Update proposal by ID
   */
  async updateById(id: string, updateData: any) {
    return await ProposalModel.findByIdAndUpdate(
      id,
      { ...updateData, updatedAt: new Date() },
      { new: true, runValidators: true }
    );
  }

  /**
   * Delete proposal by ID
   */
  async deleteById(id: string) {
    return await ProposalModel.findByIdAndDelete(id);
  }

  /**
   * Count proposals by RFP ID
   */
  async countByRfpId(rfpId: string) {
    return await ProposalModel.countDocuments({ rfpId });
  }

  /**
   * Find proposals by processing status
   */
  async findByProcessingStatus(status: string) {
    const proposals = await ProposalModel.find({ processingStatus: status })
      .populate('rfpId', 'title')
      .populate('vendorId', 'name')
      .sort({ createdAt: -1 });

    // Transform the data to match frontend expectations
    return proposals.map(proposal => {
      const proposalObj = proposal.toObject();
      return {
        ...proposalObj,
        vendor: proposalObj.vendorId, // Move vendorId to vendor field
        vendorId: proposalObj.vendorId?._id // Keep vendorId as the ObjectId
      };
    });
  }
}

export default new ProposalDataService();

