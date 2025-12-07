import { Request, Response } from 'express';
import rfpService from './rfp.service';
import rfpSendService from './rfp-send.service';

/**
 * RFP Controller
 * Handles HTTP requests and responses for RFP endpoints
 */
class RfpController {
  /**
   * POST /api/rfp/create
   * Create RFP from user's natural language input
   */
  async create(req: Request, res: Response) {
    try {
      const { userInput } = req.body;

      // Validation
      if (!userInput || typeof userInput !== 'string' || userInput.trim().length === 0) {
        return res.status(400).json({
          success: false,
          message: 'userInput is required and must be a non-empty string'
        });
      }

      // Call service layer
      const result = await rfpService.createFromUserInput(userInput.trim());

      return res.status(201).json(result);

    } catch (error: any) {
      console.error('RFP creation error:', error);
      return res.status(500).json({
        success: false,
        message: error.message || 'Failed to create RFP'
      });
    }
  }

  /**
   * GET /api/rfp/:id
   * Get RFP by ID
   */
  async getById(req: Request, res: Response) {
    try {
      const { id } = req.params;

      const rfp = await rfpService.getById(id);

      return res.status(200).json({
        success: true,
        data: rfp
      });

    } catch (error: any) {
      console.error('Error fetching RFP:', error);
      return res.status(404).json({
        success: false,
        message: error.message || 'RFP not found'
      });
    }
  }

  /**
   * GET /api/rfp
   * Get all RFPs with optional status filter
   */
  async getAll(req: Request, res: Response) {
    try {
      const { status } = req.query;

      const rfps = await rfpService.getAll(status as string);

      return res.status(200).json({
        success: true,
        data: rfps,
        count: rfps.length
      });

    } catch (error: any) {
      console.error('Error fetching RFPs:', error);
      return res.status(500).json({
        success: false,
        message: error.message || 'Failed to fetch RFPs'
      });
    }
  }

  /**
   * PATCH /api/rfp/:id/status
   * Update RFP status
   */
  async updateStatus(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const { status } = req.body;

      if (!status) {
        return res.status(400).json({
          success: false,
          message: 'status is required'
        });
      }

      const result = await rfpService.updateStatus(id, status);

      return res.status(200).json(result);

    } catch (error: any) {
      console.error('Error updating RFP status:', error);
      return res.status(400).json({
        success: false,
        message: error.message || 'Failed to update RFP status'
      });
    }
  }

  /**
   * PATCH /api/rfp/:id/email
   * Update RFP email body
   */
  async updateEmail(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const { emailBody } = req.body;

      if (!emailBody || typeof emailBody !== 'string') {
        return res.status(400).json({
          success: false,
          message: 'emailBody is required and must be a string'
        });
      }

      const result = await rfpService.updateEmail(id, emailBody);

      return res.status(200).json(result);

    } catch (error: any) {
      console.error('Error updating RFP email:', error);
      return res.status(400).json({
        success: false,
        message: error.message || 'Failed to update RFP email'
      });
    }
  }

  /**
   * DELETE /api/rfp/:id
   * Delete RFP
   */
  async delete(req: Request, res: Response) {
    try {
      const { id } = req.params;

      const result = await rfpService.delete(id);

      return res.status(200).json(result);

    } catch (error: any) {
      console.error('Error deleting RFP:', error);
      return res.status(404).json({
        success: false,
        message: error.message || 'Failed to delete RFP'
      });
    }
  }

  /**
   * POST /api/rfp/:id/send
   * Send RFP to selected vendors
   * Body: { vendorIds: string[] }
   */
  async sendToVendors(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const { vendorIds } = req.body;

      if (!vendorIds || !Array.isArray(vendorIds) || vendorIds.length === 0) {
        return res.status(400).json({
          success: false,
          message: 'vendorIds array is required and must not be empty'
        });
      }

      const result = await rfpSendService.sendToVendors(id, vendorIds);

      return res.status(200).json(result);

    } catch (error: any) {
      console.error('Error sending RFP:', error);
      return res.status(500).json({
        success: false,
        message: error.message || 'Failed to send RFP'
      });
    }
  }
}

export default new RfpController();

