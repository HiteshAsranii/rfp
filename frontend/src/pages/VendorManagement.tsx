import { useState, useEffect } from 'react';
import VendorForm from '../components/VendorForm';
import VendorList from '../components/VendorList';
import { vendorApi } from '../services/api.service';
import type { Vendor } from '../types/vendor.types';
import Layout from '../components/Layout';
import './VendorManagement.css';

function VendorManagement() {
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [editingVendor, setEditingVendor] = useState<Vendor | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [showForm, setShowForm] = useState(false);

  // Load vendors on mount
  useEffect(() => {
    loadVendors();
  }, []);

  const loadVendors = async (search?: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await vendorApi.getAllVendors(search);
      setVendors(response.data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load vendors');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    loadVendors(searchTerm);
  };

  const handleCreateOrUpdate = async (data: {
    name: string;
    email: string;
    contactName?: string;
    phone?: string;
  }) => {
    setIsSubmitting(true);
    setError(null);
    setSuccess(null);

    try {
      if (editingVendor) {
        await vendorApi.updateVendor(editingVendor._id, data);
        setSuccess('Vendor updated successfully!');
      } else {
        await vendorApi.createVendor(data);
        setSuccess('Vendor created successfully!');
      }

      setShowForm(false);
      setEditingVendor(null);
      loadVendors();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Operation failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEdit = (vendor: Vendor) => {
    setEditingVendor(vendor);
    setShowForm(true);
    setError(null);
    setSuccess(null);
  };

  const handleDelete = async (vendorId: string) => {
    setError(null);
    setSuccess(null);

    try {
      await vendorApi.deleteVendor(vendorId);
      setSuccess('Vendor deleted successfully!');
      loadVendors();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to delete vendor');
    }
  };

  const handleCancelForm = () => {
    setShowForm(false);
    setEditingVendor(null);
    setError(null);
  };

  const handleAddNew = () => {
    setEditingVendor(null);
    setShowForm(true);
    setError(null);
    setSuccess(null);
  };

  return (
    <Layout>
      <div className="vendor-management">
        {/* Main Content */}
        <main className="page-content">
        <div className="container">
          {/* Success/Error Messages */}
          {error && (
            <div className="error-banner">
              <span className="error-icon">⚠️</span>
              <div>
                <strong>Error:</strong> {error}
              </div>
              <button className="error-close" onClick={() => setError(null)}>
                ✕
              </button>
            </div>
          )}

          {success && (
            <div className="success-banner">
              <span className="success-icon">✓</span>
              <div>{success}</div>
              <button className="success-close" onClick={() => setSuccess(null)}>
                ✕
              </button>
            </div>
          )}

          {/* Search and Actions */}
          <div className="vendor-actions">
            <form onSubmit={handleSearch} className="search-form">
              <input
                type="text"
                placeholder="Search vendors..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="search-input"
              />
              <button type="submit" className="btn-secondary">
                Search
              </button>
              {searchTerm && (
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => {
                    setSearchTerm('');
                    loadVendors();
                  }}
                >
                  Clear
                </button>
              )}
            </form>

            {!showForm && (
              <button className="btn-primary" onClick={handleAddNew}>
                + Add Vendor
              </button>
            )}
          </div>

          {/* Vendor Form */}
          {showForm && (
            <div className="vendor-form-section">
              <VendorForm
                onSubmit={handleCreateOrUpdate}
                onCancel={handleCancelForm}
                editingVendor={editingVendor}
                isLoading={isSubmitting}
              />
            </div>
          )}

          {/* Vendor List */}
          <div className="vendor-list-section">
            <VendorList
              vendors={vendors}
              onEdit={handleEdit}
              onDelete={handleDelete}
              isLoading={isLoading}
            />
          </div>
        </div>
      </main>
      </div>
    </Layout>
  );
}

export default VendorManagement;
