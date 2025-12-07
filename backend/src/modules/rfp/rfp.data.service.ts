import RfpModel from '../../models/Rfp';

/**
 * RFP Data Service Layer
 * Handles all database operations for RFPs
 */
class RfpDataService {
  /**
   * Create a new RFP in the database
   */
  async create(rfpData: {
    userInput: string;
    title: string;
    description?: string;
    items: Array<{
      name: string;
      quantity: number;
      specs?: Map<string, any>;
    }>;
    budgetTotal?: number;
    deliveryDeadline?: Date;
    paymentTerms?: string;
    warrantyRequiredMonths?: number;
    emailBody?: string;
    status?: string;
  }) {
    const rfp = new RfpModel(rfpData);
    return await rfp.save();
  }

  /**
   * Find RFP by ID
   */
  async findById(id: string) {
    return await RfpModel.findById(id);
  }

  /**
   * Find all RFPs with optional filters
   */
  async findAll(filters?: { status?: string }) {
    const query = filters || {};
    return await RfpModel.find(query).sort({ createdAt: -1 });
  }

  /**
   * Update RFP by ID
   */
  async updateById(id: string, updateData: any) {
    return await RfpModel.findByIdAndUpdate(
      id,
      { ...updateData, updatedAt: new Date() },
      { new: true, runValidators: true }
    );
  }

  /**
   * Update RFP status
   */
  async updateStatus(id: string, status: string) {
    return await RfpModel.findByIdAndUpdate(
      id,
      { status, updatedAt: new Date() },
      { new: true }
    );
  }

  /**
   * Delete RFP by ID
   */
  async deleteById(id: string) {
    return await RfpModel.findByIdAndDelete(id);
  }

  /**
   * Get RFPs by status
   */
  async findByStatus(status: string) {
    return await RfpModel.find({ status }).sort({ createdAt: -1 });
  }

  /**
   * Count RFPs by status
   */
  async countByStatus(status: string) {
    return await RfpModel.countDocuments({ status });
  }
}

export default new RfpDataService();

