import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { rfpApi } from '../services/api.service';
import type { Rfp } from '../types/rfp.types';
import Layout from '../components/Layout';
import '../styles/RfpTracking.css';

const RfpTracking: React.FC = () => {
  const navigate = useNavigate();
  const [rfps, setRfps] = useState<Rfp[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filterStatus, setFilterStatus] = useState<string>('all');

  useEffect(() => {
    loadRfps();
  }, [filterStatus]);

  const loadRfps = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const status = filterStatus === 'all' ? undefined : filterStatus;
      const response = await rfpApi.getAllRfps(status);
      setRfps(response.data || []);
    } catch (err: any) {
      console.error('Failed to load RFPs:', err);
      setError(err.response?.data?.message || 'Failed to load RFPs');
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusBadgeClass = (status: string) => {
    switch (status) {
      case 'ready':
        return 'status-badge status-ready';
      case 'sent':
        return 'status-badge status-sent';
      case 'closed':
        return 'status-badge status-closed';
      default:
        return 'status-badge status-processing';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <Layout>
      <div className="rfp-tracking-page">
        <main className="page-main">
        <div className="container">
          {/* Filter Tabs */}
          <div className="filter-tabs">
            <button
              className={filterStatus === 'all' ? 'tab active' : 'tab'}
              onClick={() => setFilterStatus('all')}
            >
              All RFPs
            </button>
            <button
              className={filterStatus === 'ready' ? 'tab active' : 'tab'}
              onClick={() => setFilterStatus('ready')}
            >
              Ready
            </button>
            <button
              className={filterStatus === 'sent' ? 'tab active' : 'tab'}
              onClick={() => setFilterStatus('sent')}
            >
              Sent
            </button>
            <button
              className={filterStatus === 'closed' ? 'tab active' : 'tab'}
              onClick={() => setFilterStatus('closed')}
            >
              Closed
            </button>
          </div>

          {/* Error Message */}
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

          {/* Loading State */}
          {isLoading && (
            <div className="loading-state">
              <div className="spinner"></div>
              <p>Loading RFPs...</p>
            </div>
          )}

          {/* Empty State */}
          {!isLoading && rfps.length === 0 && (
            <div className="empty-state">
              <div className="empty-icon">📋</div>
              <h3>No RFPs Found</h3>
              <p>
                {filterStatus === 'all'
                  ? 'You haven\'t created any RFPs yet.'
                  : `No RFPs with status "${filterStatus}".`}
              </p>
              <button className="btn-primary" onClick={() => navigate('/')}>
                Create Your First RFP
              </button>
            </div>
          )}

          {/* RFP List */}
          {!isLoading && rfps.length > 0 && (
            <div className="rfp-list">
              {rfps.map((rfp) => (
                <div
                  key={rfp._id}
                  className="rfp-card"
                  onClick={() => navigate(`/rfp/${rfp._id}`)}
                >
                  <div className="rfp-card-header">
                    <h3 className="rfp-title">{rfp.title}</h3>
                    <span className={getStatusBadgeClass(rfp.status)}>
                      {rfp.status}
                    </span>
                  </div>

                  <p className="rfp-description">
                    {rfp.description || 'No description provided'}
                  </p>

                  <div className="rfp-meta">
                    <div className="meta-item">
                      <span className="meta-label">Items:</span>
                      <span className="meta-value">{rfp.items.length}</span>
                    </div>
                    {rfp.budgetTotal && (
                      <div className="meta-item">
                        <span className="meta-label">Budget:</span>
                        <span className="meta-value">
                          ${rfp.budgetTotal.toLocaleString()}
                        </span>
                      </div>
                    )}
                    {rfp.deliveryDeadline && (
                      <div className="meta-item">
                        <span className="meta-label">Deadline:</span>
                        <span className="meta-value">
                          {formatDate(rfp.deliveryDeadline)}
                        </span>
                      </div>
                    )}
                    <div className="meta-item">
                      <span className="meta-label">Created:</span>
                      <span className="meta-value">
                        {formatDate(rfp.createdAt)}
                      </span>
                    </div>
                  </div>

                  <div className="rfp-card-footer">
                    <span className="view-link">View Details →</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
      </div>
    </Layout>
  );
};

export default RfpTracking;
