import React from 'react';
import type { Vendor } from '../types/vendor.types';

interface VendorListProps {
  vendors: Vendor[];
  onEdit: (vendor: Vendor) => void;
  onDelete: (vendorId: string) => void;
  isLoading: boolean;
}

const VendorList: React.FC<VendorListProps> = ({ vendors, onEdit, onDelete, isLoading }) => {
  if (isLoading) {
    return (
      <div className="loading-container">
        <span className="spinner"></span>
        <p>Loading vendors...</p>
      </div>
    );
  }

  if (vendors.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-icon">📋</div>
        <h3>No Vendors Yet</h3>
        <p>Get started by adding your first vendor using the form above.</p>
      </div>
    );
  }

  return (
    <div className="vendor-list">
      <div className="vendor-list-header">
        <h3>Vendors ({vendors.length})</h3>
      </div>

      <div className="vendor-table-container">
        <table className="vendor-table">
          <thead>
            <tr>
              <th>Company Name</th>
              <th>Email</th>
              <th>Contact Name</th>
              <th>Phone</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {vendors.map((vendor) => (
              <tr key={vendor._id}>
                <td>
                  <strong>{vendor.name}</strong>
                </td>
                <td>
                  <a href={`mailto:${vendor.email}`} className="email-link">
                    {vendor.email}
                  </a>
                </td>
                <td>{vendor.contactName || '-'}</td>
                <td>{vendor.phone || '-'}</td>
                <td>
                  <div className="action-buttons">
                    <button
                      className="btn-icon btn-edit"
                      onClick={() => onEdit(vendor)}
                      title="Edit vendor"
                    >
                      ✏️
                    </button>
                    <button
                      className="btn-icon btn-delete"
                      onClick={() => {
                        if (window.confirm(`Are you sure you want to delete ${vendor.name}?`)) {
                          onDelete(vendor._id);
                        }
                      }}
                      title="Delete vendor"
                    >
                      🗑️
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default VendorList;
