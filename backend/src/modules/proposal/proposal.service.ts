import proposalDataService from './proposal.data.service';
import proposalAnalysisService from './proposal-analysis.service';

/**
 * Proposal Service Layer
 * Contains business logic for Proposal operations
 */
class ProposalService {
  /**
   * Get proposal by ID
   */
  async getById(id: string) {
    const proposal = await proposalDataService.findById(id);
    if (!proposal) {
      throw new Error('Proposal not found');
    }
    return proposal;
  }

  /**
   * Get all proposals for an RFP
   */
  async getByRfpId(rfpId: string) {
    const proposals = await proposalDataService.findByRfpId(rfpId);
    return proposals;
  }

  /**
   * Get all proposals with optional filters
   */
  async getAll(filters?: { rfpId?: string; vendorId?: string; processingStatus?: string }) {
    return await proposalDataService.findAll(filters);
  }

  /**
   * Manually trigger analysis for a proposal
   */
  async analyzeProposal(id: string) {
    try {
      await proposalAnalysisService.analyzeProposal(id);
      return {
        success: true,
        message: 'Proposal analysis completed'
      };
    } catch (error: any) {
      throw new Error(`Failed to analyze proposal: ${error.message}`);
    }
  }

  /**
   * Create a new proposal (used by email polling)
   */
  async createProposal(proposalData: {
    rfpId: string;
    vendorId: string;
    rawResponse: string;
  }) {
    try {
      const proposal = await proposalDataService.create({
        ...proposalData,
        processingStatus: 'received'
      });

      console.log(`Proposal created: ${proposal._id}`);
      console.log(`Triggering AI analysis for proposal ${proposal._id}...`);

      // Trigger AI analysis automatically (non-blocking)
      this.analyzeProposal(proposal._id.toString()).catch(error => {
        console.error(`❌ Background AI analysis failed for proposal ${proposal._id}:`, error);
      });

      return {
        success: true,
        data: proposal,
        message: 'Proposal created successfully'
      };
    } catch (error: any) {
      throw new Error(`Failed to create proposal: ${error.message}`);
    }
  }

  /**
   * Delete proposal
   */
  async delete(id: string) {
    const proposal = await proposalDataService.deleteById(id);
    if (!proposal) {
      throw new Error('Proposal not found');
    }

    return {
      success: true,
      message: 'Proposal deleted successfully'
    };
  }

  /**
   * Get proposal statistics for an RFP
   */
  async getStats(rfpId: string) {
    const proposals = await proposalDataService.findByRfpId(rfpId);

    const stats = {
      total: proposals.length,
      analyzed: proposals.filter(p => p.processingStatus === 'analyzed').length,
      processing: proposals.filter(p => p.processingStatus === 'processing').length,
      received: proposals.filter(p => p.processingStatus === 'received').length,
      averageScore: 0,
      totalValue: 0
    };

    const analyzedProposals = proposals.filter(p => p.processingStatus === 'analyzed' && p.aiScore);
    if (analyzedProposals.length > 0) {
      stats.averageScore = analyzedProposals.reduce((sum, p) => sum + (p.aiScore || 0), 0) / analyzedProposals.length;
      stats.totalValue = analyzedProposals.reduce((sum, p) => sum + (p.totalPrice || 0), 0);
    }

    return stats;
  }
}

export default new ProposalService();

