import { Request, Response } from 'express';
import vendorService from './vendor.service';

/**
 * Vendor Controller
 * Handles HTTP requests and responses for Vendor endpoints
 */
class VendorController {
  /**
   * POST /api/vendor
   * Create a new vendor
   */
  async create(req: Request, res: Response) {
    try {
      const { name, email, contactName, phone } = req.body;

      // Validation
      if (!name || !email) {
        return res.status(400).json({
          success: false,
          message: 'Name and email are required'
        });
      }

      const result = await vendorService.create({
        name,
        email,
        contactName,
        phone
      });

      return res.status(201).json(result);

    } catch (error: any) {
      console.error('Vendor creation error:', error);
      return res.status(400).json({
        success: false,
        message: error.message || 'Failed to create vendor'
      });
    }
  }

  /**
   * GET /api/vendor/:id
   * Get vendor by ID
   */
  async getById(req: Request, res: Response) {
    try {
      const { id } = req.params;

      const vendor = await vendorService.getById(id);

      return res.status(200).json({
        success: true,
        data: vendor
      });

    } catch (error: any) {
      console.error('Error fetching vendor:', error);
      return res.status(404).json({
        success: false,
        message: error.message || 'Vendor not found'
      });
    }
  }

  /**
   * GET /api/vendor
   * Get all vendors or search
   */
  async getAll(req: Request, res: Response) {
    try {
      const { search } = req.query;

      const vendors = search
        ? await vendorService.search(search as string)
        : await vendorService.getAll();

      return res.status(200).json({
        success: true,
        data: vendors,
        count: vendors.length
      });

    } catch (error: any) {
      console.error('Error fetching vendors:', error);
      return res.status(500).json({
        success: false,
        message: error.message || 'Failed to fetch vendors'
      });
    }
  }

  /**
   * PUT /api/vendor/:id
   * Update vendor
   */
  async update(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const { name, email, contactName, phone } = req.body;

      const result = await vendorService.update(id, {
        name,
        email,
        contactName,
        phone
      });

      return res.status(200).json(result);

    } catch (error: any) {
      console.error('Error updating vendor:', error);
      return res.status(400).json({
        success: false,
        message: error.message || 'Failed to update vendor'
      });
    }
  }

  /**
   * DELETE /api/vendor/:id
   * Delete vendor
   */
  async delete(req: Request, res: Response) {
    try {
      const { id } = req.params;

      const result = await vendorService.delete(id);

      return res.status(200).json(result);

    } catch (error: any) {
      console.error('Error deleting vendor:', error);
      return res.status(404).json({
        success: false,
        message: error.message || 'Failed to delete vendor'
      });
    }
  }

  /**
   * GET /api/vendor/stats
   * Get vendor statistics
   */
  async getStats(_req: Request, res: Response) {
    try {
      const stats = await vendorService.getStats();

      return res.status(200).json({
        success: true,
        data: stats
      });

    } catch (error: any) {
      console.error('Error fetching vendor stats:', error);
      return res.status(500).json({
        success: false,
        message: error.message || 'Failed to fetch stats'
      });
    }
  }
}

export default new VendorController();

