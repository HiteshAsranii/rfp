import React, { useState, useEffect } from 'react';
import type { Vendor } from '../types/vendor.types';
import type { Rfp } from '../types/rfp.types';

interface VendorSelectionProps {
  rfp: Rfp;
  vendors: Vendor[];
  onSend: (vendorIds: string[]) => void;
  onCancel: () => void;
  isLoading: boolean;
}

const VendorSelection: React.FC<VendorSelectionProps> = ({
  rfp,
  vendors,
  onSend,
  onCancel,
  isLoading,
}) => {
  // Pre-select ALL vendors by default
  const [selectedVendorIds, setSelectedVendorIds] = useState<string[]>([]);

  useEffect(() => {
    // Select all vendors on mount
    setSelectedVendorIds(vendors.map((v) => v._id));
  }, [vendors]);

  const toggleVendor = (vendorId: string) => {
    setSelectedVendorIds((prev) =>
      prev.includes(vendorId)
        ? prev.filter((id) => id !== vendorId)
        : [...prev, vendorId]
    );
  };

  const toggleAll = () => {
    if (selectedVendorIds.length === vendors.length) {
      setSelectedVendorIds([]);
    } else {
      setSelectedVendorIds(vendors.map((v) => v._id));
    }
  };

  const handleSend = () => {
    if (selectedVendorIds.length === 0) {
      alert('Please select at least one vendor');
      return;
    }
    onSend(selectedVendorIds);
  };

  if (vendors.length === 0) {
    return (
      <div className="vendor-selection">
        <div className="vendor-selection-header">
          <h2>Send RFP to Vendors</h2>
          <p className="subtitle">No vendors available</p>
        </div>

        <div className="empty-state">
          <div className="empty-icon">👥</div>
          <h3>No Vendors Found</h3>
          <p>You need to add vendors before sending RFPs.</p>
          <p>
            <a href="/vendors" target="_blank" className="link">
              Manage Vendors →
            </a>
          </p>
        </div>

        <div className="vendor-selection-actions">
          <button className="btn-secondary" onClick={onCancel}>
            ← Back
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="vendor-selection">
      <div className="vendor-selection-header">
        <h2>Send RFP to Vendors</h2>
        <p className="subtitle">
          Select which vendors should receive this RFP. All vendors are selected by default.
        </p>
      </div>

      {/* RFP Summary */}
      <div className="rfp-summary">
        <h3>RFP: {rfp.title}</h3>
        <div className="rfp-summary-details">
          <span>{rfp.items.length} items</span>
          <span>•</span>
          <span>
            Budget: $
            {rfp.budgetTotal?.toLocaleString() || 'Not specified'}
          </span>
        </div>
      </div>

      {/* Vendor List */}
      <div className="vendor-list-container">
        <div className="vendor-list-header">
          <label className="checkbox-label">
            <input
              type="checkbox"
              checked={selectedVendorIds.length === vendors.length}
              onChange={toggleAll}
              disabled={isLoading}
            />
            <span>
              Select All ({selectedVendorIds.length}/{vendors.length} selected)
            </span>
          </label>
        </div>

        <div className="vendor-checkbox-list">
          {vendors.map((vendor) => (
            <label key={vendor._id} className="vendor-checkbox-item">
              <input
                type="checkbox"
                checked={selectedVendorIds.includes(vendor._id)}
                onChange={() => toggleVendor(vendor._id)}
                disabled={isLoading}
              />
              <div className="vendor-info">
                <div className="vendor-name">{vendor.name}</div>
                <div className="vendor-email">{vendor.email}</div>
                {vendor.contactName && (
                  <div className="vendor-contact">Contact: {vendor.contactName}</div>
                )}
              </div>
            </label>
          ))}
        </div>
      </div>

      {/* Actions */}
      <div className="vendor-selection-actions">
        <button className="btn-secondary" onClick={onCancel} disabled={isLoading}>
          ← Back
        </button>
        <button className="btn-primary" onClick={handleSend} disabled={isLoading}>
          {isLoading ? (
            <>
              <span className="spinner"></span>
              Sending...
            </>
          ) : (
            `Send RFP to ${selectedVendorIds.length} Vendor${selectedVendorIds.length !== 1 ? 's' : ''}`
          )}
        </button>
      </div>
    </div>
  );
};

export default VendorSelection;
