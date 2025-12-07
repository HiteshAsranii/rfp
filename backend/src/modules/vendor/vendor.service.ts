import vendorDataService from './vendor.data.service';

/**
 * Vendor Service Layer
 * Contains business logic for Vendor operations
 */
class VendorService {
  /**
   * Create a new vendor
   */
  async create(vendorData: {
    name: string;
    email: string;
    contactName?: string;
    phone?: string;
  }) {
    try {
      // Validate email format
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(vendorData.email)) {
        throw new Error('Invalid email format');
      }

      // Check if vendor with this email already exists
      const existingVendor = await vendorDataService.findByEmail(vendorData.email);
      if (existingVendor) {
        throw new Error('A vendor with this email already exists');
      }

      // Normalize email to lowercase
      const normalizedData = {
        ...vendorData,
        email: vendorData.email.toLowerCase().trim(),
        name: vendorData.name.trim(),
        contactName: vendorData.contactName?.trim(),
        phone: vendorData.phone?.trim()
      };

      const vendor = await vendorDataService.create(normalizedData);

      return {
        success: true,
        data: vendor,
        message: 'Vendor created successfully'
      };
    } catch (error: any) {
      throw new Error(`Failed to create vendor: ${error.message}`);
    }
  }

  /**
   * Get vendor by ID
   */
  async getById(id: string) {
    const vendor = await vendorDataService.findById(id);
    if (!vendor) {
      throw new Error('Vendor not found');
    }
    return vendor;
  }

  /**
   * Get all vendors
   */
  async getAll() {
    return await vendorDataService.findAll();
  }

  /**
   * Search vendors
   */
  async search(searchTerm: string) {
    if (!searchTerm || searchTerm.trim().length === 0) {
      return await vendorDataService.findAll();
    }
    return await vendorDataService.search(searchTerm.trim());
  }

  /**
   * Update vendor
   */
  async update(id: string, updateData: {
    name?: string;
    email?: string;
    contactName?: string;
    phone?: string;
  }) {
    try {
      // Check if vendor exists
      const existingVendor = await vendorDataService.findById(id);
      if (!existingVendor) {
        throw new Error('Vendor not found');
      }

      // If email is being updated, check for duplicates
      if (updateData.email && updateData.email !== existingVendor.email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(updateData.email)) {
          throw new Error('Invalid email format');
        }

        const duplicateVendor = await vendorDataService.findByEmail(updateData.email);
        if (duplicateVendor && duplicateVendor._id.toString() !== id) {
          throw new Error('A vendor with this email already exists');
        }
      }

      // Normalize data
      const normalizedData: any = {};
      if (updateData.name) normalizedData.name = updateData.name.trim();
      if (updateData.email) normalizedData.email = updateData.email.toLowerCase().trim();
      if (updateData.contactName !== undefined) normalizedData.contactName = updateData.contactName?.trim();
      if (updateData.phone !== undefined) normalizedData.phone = updateData.phone?.trim();

      const vendor = await vendorDataService.updateById(id, normalizedData);

      return {
        success: true,
        data: vendor,
        message: 'Vendor updated successfully'
      };
    } catch (error: any) {
      throw new Error(`Failed to update vendor: ${error.message}`);
    }
  }

  /**
   * Delete vendor
   */
  async delete(id: string) {
    const vendor = await vendorDataService.deleteById(id);
    if (!vendor) {
      throw new Error('Vendor not found');
    }

    return {
      success: true,
      message: 'Vendor deleted successfully'
    };
  }

  /**
   * Get vendor statistics
   */
  async getStats() {
    const totalVendors = await vendorDataService.count();
    return {
      totalVendors
    };
  }
}

export default new VendorService();

