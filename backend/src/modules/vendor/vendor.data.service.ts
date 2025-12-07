import VendorModel from '../../models/Vendor';

/**
 * Vendor Data Service Layer
 * Handles all database operations for Vendors
 */
class VendorDataService {
  /**
   * Create a new vendor
   */
  async create(vendorData: {
    name: string;
    email: string;
    contactName?: string;
    phone?: string;
  }) {
    const vendor = new VendorModel(vendorData);
    return await vendor.save();
  }

  /**
   * Find vendor by ID
   */
  async findById(id: string) {
    return await VendorModel.findById(id);
  }

  /**
   * Find vendor by email
   */
  async findByEmail(email: string) {
    return await VendorModel.findOne({ email: email.toLowerCase() });
  }

  /**
   * Find all vendors
   */
  async findAll() {
    return await VendorModel.find().sort({ createdAt: -1 });
  }

  /**
   * Update vendor by ID
   */
  async updateById(id: string, updateData: any) {
    return await VendorModel.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    );
  }

  /**
   * Delete vendor by ID
   */
  async deleteById(id: string) {
    return await VendorModel.findByIdAndDelete(id);
  }

  /**
   * Count total vendors
   */
  async count() {
    return await VendorModel.countDocuments();
  }

  /**
   * Search vendors by name or email
   */
  async search(searchTerm: string) {
    const regex = new RegExp(searchTerm, 'i');
    return await VendorModel.find({
      $or: [
        { name: regex },
        { email: regex },
        { contactName: regex }
      ]
    }).sort({ name: 1 });
  }
}

export default new VendorDataService();

