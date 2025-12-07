import { Request, Response } from 'express';
import proposalService from './proposal.service';

/**
 * Proposal Controller
 * Handles HTTP requests and responses for Proposal endpoints
 */
class ProposalController {
  /**
   * GET /api/proposal/rfp/:rfpId
   * Get all proposals for an RFP
   */
  async getByRfpId(req: Request, res: Response) {
    try {
      const { rfpId } = req.params;

      const proposals = await proposalService.getByRfpId(rfpId);

      return res.status(200).json({
        success: true,
        data: proposals,
        count: proposals.length
      });

    } catch (error: any) {
      console.error('Error fetching proposals for RFP:', error);
      return res.status(500).json({
        success: false,
        message: error.message || 'Failed to fetch proposals'
      });
    }
  }

  /**
   * GET /api/proposal/:id
   * Get single proposal by ID
   */
  async getById(req: Request, res: Response) {
    try {
      const { id } = req.params;

      const proposal = await proposalService.getById(id);

      return res.status(200).json({
        success: true,
        data: proposal
      });

    } catch (error: any) {
      console.error('Error fetching proposal:', error);
      return res.status(404).json({
        success: false,
        message: error.message || 'Proposal not found'
      });
    }
  }

  /**
   * GET /api/proposal
   * Get all proposals with optional filters
   */
  async getAll(req: Request, res: Response) {
    try {
      const { rfpId, vendorId, processingStatus } = req.query;

      const filters: any = {};
      if (rfpId) filters.rfpId = rfpId;
      if (vendorId) filters.vendorId = vendorId;
      if (processingStatus) filters.processingStatus = processingStatus;

      const proposals = await proposalService.getAll(filters);

      return res.status(200).json({
        success: true,
        data: proposals,
        count: proposals.length
      });

    } catch (error: any) {
      console.error('Error fetching proposals:', error);
      return res.status(500).json({
        success: false,
        message: error.message || 'Failed to fetch proposals'
      });
    }
  }

  /**
   * POST /api/proposal/:id/analyze
   * Manually trigger analysis for a proposal
   */
  async analyze(req: Request, res: Response) {
    try {
      const { id } = req.params;

      const result = await proposalService.analyzeProposal(id);

      return res.status(200).json(result);

    } catch (error: any) {
      console.error('Error analyzing proposal:', error);
      return res.status(500).json({
        success: false,
        message: error.message || 'Failed to analyze proposal'
      });
    }
  }

  /**
   * DELETE /api/proposal/:id
   * Delete a proposal
   */
  async delete(req: Request, res: Response) {
    try {
      const { id } = req.params;

      const result = await proposalService.delete(id);

      return res.status(200).json(result);

    } catch (error: any) {
      console.error('Error deleting proposal:', error);
      return res.status(404).json({
        success: false,
        message: error.message || 'Failed to delete proposal'
      });
    }
  }

  /**
   * GET /api/proposal/stats/:rfpId
   * Get proposal statistics for an RFP
   */
  async getStats(req: Request, res: Response) {
    try {
      const { rfpId } = req.params;

      const stats = await proposalService.getStats(rfpId);

      return res.status(200).json({
        success: true,
        data: stats
      });

    } catch (error: any) {
      console.error('Error fetching proposal stats:', error);
      return res.status(500).json({
        success: false,
        message: error.message || 'Failed to fetch proposal statistics'
      });
    }
  }
}

export default new ProposalController();

