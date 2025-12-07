import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { rfpApi, proposalApi } from '../services/api.service';
import type { Rfp } from '../types/rfp.types';
import type { ProposalWithVendor } from '../types/proposal.types';
import ProposalComparison from '../components/ProposalComparison';
import Layout from '../components/Layout';
import '../styles/RfpDetails.css';

const RfpDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [rfp, setRfp] = useState<Rfp | null>(null);
  const [proposals, setProposals] = useState<ProposalWithVendor[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'details' | 'proposals'>('details');

  useEffect(() => {
    if (id) {
      loadRfpData();
    }
  }, [id]);

  const loadRfpData = async () => {
    setIsLoading(true);
    setError(null);
    try {
      // Load RFP details
      const rfpResponse = await rfpApi.getRfpById(id!);
      setRfp(rfpResponse.data);

      // Load proposals for this RFP
      const proposalsResponse = await proposalApi.getProposalsByRfpId(id!);
      setProposals(proposalsResponse.data);
    } catch (err: any) {
      console.error('Failed to load RFP data:', err);
      setError(err.response?.data?.message || 'Failed to load RFP details');
    } finally {
      setIsLoading(false);
    }
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return 'Not specified';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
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

  if (isLoading) {
    return (
      <Layout>
        <div className="rfp-details-page">
          <div className="loading-state">
            <div className="spinner"></div>
            <p>Loading RFP details...</p>
          </div>
        </div>
      </Layout>
    );
  }

  if (error || !rfp) {
    return (
      <Layout>
        <div className="rfp-details-page">
          <div className="error-state">
            <div className="error-icon">⚠️</div>
            <h2>Error Loading RFP</h2>
            <p>{error || 'RFP not found'}</p>
            <button className="btn-primary" onClick={() => navigate('/tracking')}>
              Back to RFP List
            </button>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="rfp-details-page">
      {/* Header */}
      <header className="page-header">
        <div className="container">
          <button className="back-button" onClick={() => navigate('/tracking')}>
            ← Back to RFP List
          </button>
          <div className="header-content">
            <div className="header-title-section">
              <h1>{rfp.title}</h1>
              <span className={getStatusBadgeClass(rfp.status)}>
                {rfp.status}
              </span>
            </div>
            <p className="rfp-id">RFP ID: {rfp._id}</p>
          </div>
        </div>
      </header>

      {/* Tabs */}
      <div className="tabs-container">
        <div className="container">
          <div className="tabs">
            <button
              className={activeTab === 'details' ? 'tab active' : 'tab'}
              onClick={() => setActiveTab('details')}
            >
              RFP Details
            </button>
            <button
              className={activeTab === 'proposals' ? 'tab active' : 'tab'}
              onClick={() => setActiveTab('proposals')}
            >
              Proposals {proposals.length > 0 && `(${proposals.length})`}
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="page-main">
        <div className="container">
          {activeTab === 'details' && (
            <div className="rfp-details-content">
              {/* Summary Section */}
              <section className="details-section">
                <h2>Summary</h2>
                <div className="summary-grid">
                  <div className="summary-item">
                    <span className="label">Status</span>
                    <span className="value">{rfp.status}</span>
                  </div>
                  <div className="summary-item">
                    <span className="label">Items</span>
                    <span className="value">{rfp.items.length}</span>
                  </div>
                  <div className="summary-item">
                    <span className="label">Budget</span>
                    <span className="value">
                      {rfp.budgetTotal
                        ? `$${rfp.budgetTotal.toLocaleString()}`
                        : 'Not specified'}
                    </span>
                  </div>
                  <div className="summary-item">
                    <span className="label">Delivery Deadline</span>
                    <span className="value">{formatDate(rfp.deliveryDeadline)}</span>
                  </div>
                  <div className="summary-item">
                    <span className="label">Payment Terms</span>
                    <span className="value">{rfp.paymentTerms || 'Not specified'}</span>
                  </div>
                  <div className="summary-item">
                    <span className="label">Warranty Required</span>
                    <span className="value">
                      {rfp.warrantyRequiredMonths
                        ? `${rfp.warrantyRequiredMonths} months`
                        : 'Not specified'}
                    </span>
                  </div>
                  <div className="summary-item">
                    <span className="label">Created</span>
                    <span className="value">{formatDate(rfp.createdAt)}</span>
                  </div>
                  <div className="summary-item">
                    <span className="label">Last Updated</span>
                    <span className="value">{formatDate(rfp.updatedAt)}</span>
                  </div>
                </div>
              </section>

              {/* Description Section */}
              {rfp.description && (
                <section className="details-section">
                  <h2>Description</h2>
                  <p className="description-text">{rfp.description}</p>
                </section>
              )}

              {/* Original Request */}
              <section className="details-section">
                <h2>Original Request</h2>
                <div className="original-input">
                  <p>{rfp.userInput}</p>
                </div>
              </section>

              {/* Items Section */}
              <section className="details-section">
                <h2>Items Requested</h2>
                <div className="items-list">
                  {rfp.items.map((item, index) => (
                    <div key={item._id || index} className="item-card">
                      <div className="item-header">
                        <h3>{item.name}</h3>
                        <span className="item-quantity">Qty: {item.quantity}</span>
                      </div>
                      {Object.keys(item.specs).length > 0 && (
                        <div className="item-specs">
                          <h4>Specifications:</h4>
                          <ul>
                            {Object.entries(item.specs).map(([key, value]) => {
                              const formattedKey = key
                                .split('_')
                                .map(
                                  (word) =>
                                    word.charAt(0).toUpperCase() + word.slice(1)
                                )
                                .join(' ');
                              return (
                                <li key={key}>
                                  <strong>{formattedKey}:</strong> {String(value)}
                                </li>
                              );
                            })}
                          </ul>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </section>

              {/* Email Body Section */}
              {rfp.emailBody && (
                <section className="details-section">
                  <h2>Email Sent to Vendors</h2>
                  <div className="email-body">
                    <pre>{rfp.emailBody}</pre>
                  </div>
                </section>
              )}
            </div>
          )}

          {activeTab === 'proposals' && (
            <div className="proposals-content">
              {proposals.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-icon">📭</div>
                  <h3>No Proposals Yet</h3>
                  <p>
                    {rfp.status === 'ready'
                      ? 'Send this RFP to vendors to start receiving proposals.'
                      : 'Waiting for vendor responses. Proposals will appear here once vendors reply.'}
                  </p>
                </div>
              ) : (
                <ProposalComparison proposals={proposals} rfp={rfp} />
              )}
            </div>
          )}
        </div>
      </main>
      </div>
    </Layout>
  );
};

export default RfpDetails;
