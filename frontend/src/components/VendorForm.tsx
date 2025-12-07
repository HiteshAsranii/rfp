import React, { useState, useEffect } from 'react';
import type { Vendor } from '../types/vendor.types';

interface VendorFormProps {
  onSubmit: (data: { name: string; email: string; contactName?: string; phone?: string }) => void;
  onCancel: () => void;
  editingVendor?: Vendor | null;
  isLoading: boolean;
}

const VendorForm: React.FC<VendorFormProps> = ({ onSubmit, onCancel, editingVendor, isLoading }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    contactName: '',
    phone: ''
  });

  useEffect(() => {
    if (editingVendor) {
      setFormData({
        name: editingVendor.name,
        email: editingVendor.email,
        contactName: editingVendor.contactName || '',
        phone: editingVendor.phone || ''
      });
    } else {
      setFormData({ name: '', email: '', contactName: '', phone: '' });
    }
  }, [editingVendor]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      name: formData.name,
      email: formData.email,
      contactName: formData.contactName || undefined,
      phone: formData.phone || undefined
    });
  };

  return (
    <div className="vendor-form-container">
      <div className="vendor-form-header">
        <h3>{editingVendor ? 'Edit Vendor' : 'Add New Vendor'}</h3>
      </div>

      <form onSubmit={handleSubmit} className="vendor-form">
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="name">
              Company Name <span className="required">*</span>
            </label>
            <input
              type="text"
              id="name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
              disabled={isLoading}
              placeholder="e.g., Tech Solutions Inc"
            />
          </div>

          <div className="form-group">
            <label htmlFor="email">
              Email <span className="required">*</span>
            </label>
            <input
              type="email"
              id="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              required
              disabled={isLoading}
              placeholder="vendor@example.com"
            />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="contactName">Contact Name</label>
            <input
              type="text"
              id="contactName"
              value={formData.contactName}
              onChange={(e) => setFormData({ ...formData, contactName: e.target.value })}
              disabled={isLoading}
              placeholder="John Doe"
            />
          </div>

          <div className="form-group">
            <label htmlFor="phone">Phone</label>
            <input
              type="tel"
              id="phone"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              disabled={isLoading}
              placeholder="+1234567890"
            />
          </div>
        </div>

        <div className="form-actions">
          <button type="button" className="btn-secondary" onClick={onCancel} disabled={isLoading}>
            Cancel
          </button>
          <button type="submit" className="btn-primary" disabled={isLoading}>
            {isLoading ? (
              <>
                <span className="spinner"></span>
                {editingVendor ? 'Updating...' : 'Creating...'}
              </>
            ) : (
              editingVendor ? 'Update Vendor' : 'Create Vendor'
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default VendorForm;
