import React, { useState } from 'react';
import type { ProposalWithVendor } from '../types/proposal.types';
import type { Rfp } from '../types/rfp.types';
import '../styles/ProposalComparison.css';

interface ProposalComparisonProps {
  proposals: ProposalWithVendor[];
  rfp: Rfp;
}

const ProposalComparison: React.FC<ProposalComparisonProps> = ({
  proposals,
  rfp,
}) => {
  const [selectedProposal, setSelectedProposal] = useState<string | null>(
    proposals.length > 0 ? proposals[0]._id : null
  );
  const [viewMode, setViewMode] = useState<'comparison' | 'detailed'>('comparison');

  const getScoreColor = (score?: number) => {
    if (!score) return '#888';
    if (score >= 80) return '#22c55e';
    if (score >= 60) return '#eab308';
    return '#ef4444';
  };

  const formatCurrency = (amount?: number) => {
    if (!amount) return 'Not specified';
    return `$${amount.toLocaleString()}`;
  };

  const selectedProposalData = proposals.find((p) => p._id === selectedProposal);

  return (
    <div className="proposal-comparison">
      {/* View Mode Toggle */}
      <div className="view-mode-toggle">
        <button
          className={viewMode === 'comparison' ? 'active' : ''}
          onClick={() => setViewMode('comparison')}
        >
          Comparison View
        </button>
        <button
          className={viewMode === 'detailed' ? 'active' : ''}
          onClick={() => setViewMode('detailed')}
        >
          Detailed View
        </button>
      </div>

      {viewMode === 'comparison' ? (
        <div className="comparison-view">
          <div className="comparison-table-wrapper">
            <table className="comparison-table">
              <thead>
                <tr>
                  <th className="metric-column">Metric</th>
                  {proposals.map((proposal) => (
                    <th key={proposal._id} className="proposal-column">
                      <div className="vendor-header">
                        <div className="vendor-name">{proposal.vendor.name}</div>
                        {proposal.aiScore !== undefined && (
                          <div
                            className="ai-score"
                            style={{ color: getScoreColor(proposal.aiScore) }}
                          >
                            Score: {proposal.aiScore}/100
                          </div>
                        )}
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {/* Total Price */}
                <tr>
                  <td className="metric-label">Total Price</td>
                  {proposals.map((proposal) => (
                    <td key={proposal._id} className="metric-value">
                      <strong>{formatCurrency(proposal.totalPrice)}</strong>
                    </td>
                  ))}
                </tr>

                {/* Delivery Time */}
                <tr>
                  <td className="metric-label">Delivery Time</td>
                  {proposals.map((proposal) => (
                    <td key={proposal._id} className="metric-value">
                      {proposal.deliveryDays
                        ? `${proposal.deliveryDays} days`
                        : 'Not specified'}
                    </td>
                  ))}
                </tr>

                {/* Payment Terms */}
                <tr>
                  <td className="metric-label">Payment Terms</td>
                  {proposals.map((proposal) => (
                    <td key={proposal._id} className="metric-value">
                      {proposal.paymentTerms || 'Not specified'}
                    </td>
                  ))}
                </tr>

                {/* Warranty */}
                <tr>
                  <td className="metric-label">Warranty Period</td>
                  {proposals.map((proposal) => (
                    <td key={proposal._id} className="metric-value">
                      {proposal.warrantyMonths
                        ? `${proposal.warrantyMonths} months`
                        : 'Not specified'}
                    </td>
                  ))}
                </tr>

                {/* AI Analysis Header */}
                <tr className="section-header">
                  <td colSpan={proposals.length + 1}>
                    <strong>AI Analysis</strong>
                  </td>
                </tr>

                {/* Key Strengths */}
                <tr>
                  <td className="metric-label">Key Strengths</td>
                  {proposals.map((proposal) => (
                    <td key={proposal._id} className="metric-value">
                      {proposal.pros.length > 0 ? (
                        <ul className="pros-list">
                          {proposal.pros.map((pro, index) => (
                            <li key={index}>{pro}</li>
                          ))}
                        </ul>
                      ) : (
                        <span className="text-muted">No analysis yet</span>
                      )}
                    </td>
                  ))}
                </tr>

                {/* Concerns */}
                <tr>
                  <td className="metric-label">Concerns</td>
                  {proposals.map((proposal) => (
                    <td key={proposal._id} className="metric-value">
                      {proposal.cons.length > 0 ? (
                        <ul className="cons-list">
                          {proposal.cons.map((con, index) => (
                            <li key={index}>{con}</li>
                          ))}
                        </ul>
                      ) : (
                        <span className="text-muted">No analysis yet</span>
                      )}
                    </td>
                  ))}
                </tr>

                {/* Recommendation */}
                <tr>
                  <td className="metric-label">AI Recommendation</td>
                  {proposals.map((proposal) => (
                    <td key={proposal._id} className="metric-value">
                      {proposal.recommendation || (
                        <span className="text-muted">No recommendation yet</span>
                      )}
                    </td>
                  ))}
                </tr>

                {/* Contact Info */}
                <tr className="section-header">
                  <td colSpan={proposals.length + 1}>
                    <strong>Vendor Contact</strong>
                  </td>
                </tr>

                <tr>
                  <td className="metric-label">Email</td>
                  {proposals.map((proposal) => (
                    <td key={proposal._id} className="metric-value">
                      <a href={`mailto:${proposal.vendor.email}`}>
                        {proposal.vendor.email}
                      </a>
                    </td>
                  ))}
                </tr>

                <tr>
                  <td className="metric-label">Contact Person</td>
                  {proposals.map((proposal) => (
                    <td key={proposal._id} className="metric-value">
                      {proposal.vendor.contactName || 'Not specified'}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="detailed-view">
          {/* Proposal Selector */}
          <div className="proposal-selector">
            <label>Select Proposal:</label>
            <select
              value={selectedProposal || ''}
              onChange={(e) => setSelectedProposal(e.target.value)}
            >
              {proposals.map((proposal) => (
                <option key={proposal._id} value={proposal._id}>
                  {proposal.vendor.name} - {formatCurrency(proposal.totalPrice)}
                </option>
              ))}
            </select>
          </div>

          {selectedProposalData && (
            <div className="proposal-detail-card">
              {/* Vendor Info */}
              <section className="detail-section">
                <h2>Vendor Information</h2>
                <div className="info-grid">
                  <div className="info-item">
                    <span className="label">Vendor Name</span>
                    <span className="value">{selectedProposalData.vendor.name}</span>
                  </div>
                  <div className="info-item">
                    <span className="label">Email</span>
                    <span className="value">
                      <a href={`mailto:${selectedProposalData.vendor.email}`}>
                        {selectedProposalData.vendor.email}
                      </a>
                    </span>
                  </div>
                  {selectedProposalData.vendor.contactName && (
                    <div className="info-item">
                      <span className="label">Contact Person</span>
                      <span className="value">
                        {selectedProposalData.vendor.contactName}
                      </span>
                    </div>
                  )}
                </div>
              </section>

              {/* AI Score & Analysis */}
              {selectedProposalData.aiScore !== undefined && (
                <section className="detail-section">
                  <h2>AI Analysis</h2>
                  <div className="ai-score-display">
                    <div
                      className="score-circle"
                      style={{
                        borderColor: getScoreColor(selectedProposalData.aiScore),
                      }}
                    >
                      <span
                        className="score-number"
                        style={{
                          color: getScoreColor(selectedProposalData.aiScore),
                        }}
                      >
                        {selectedProposalData.aiScore}
                      </span>
                      <span className="score-label">/100</span>
                    </div>
                    <div className="score-analysis">
                      <div className="analysis-section">
                        <h3 className="strengths-title">Key Strengths</h3>
                        {selectedProposalData.pros.length > 0 ? (
                          <ul className="pros-detailed">
                            {selectedProposalData.pros.map((pro, index) => (
                              <li key={index}>{pro}</li>
                            ))}
                          </ul>
                        ) : (
                          <p className="text-muted">No strengths identified</p>
                        )}
                      </div>

                      <div className="analysis-section">
                        <h3 className="concerns-title">Concerns</h3>
                        {selectedProposalData.cons.length > 0 ? (
                          <ul className="cons-detailed">
                            {selectedProposalData.cons.map((con, index) => (
                              <li key={index}>{con}</li>
                            ))}
                          </ul>
                        ) : (
                          <p className="text-muted">No concerns identified</p>
                        )}
                      </div>

                      {selectedProposalData.recommendation && (
                        <div className="analysis-section">
                          <h3>Recommendation</h3>
                          <p className="recommendation-text">
                            {selectedProposalData.recommendation}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </section>
              )}

              {/* Proposal Details */}
              <section className="detail-section">
                <h2>Proposal Details</h2>
                <div className="info-grid">
                  <div className="info-item">
                    <span className="label">Total Price</span>
                    <span className="value value-highlight">
                      {formatCurrency(selectedProposalData.totalPrice)}
                    </span>
                  </div>
                  <div className="info-item">
                    <span className="label">Delivery Time</span>
                    <span className="value">
                      {selectedProposalData.deliveryDays
                        ? `${selectedProposalData.deliveryDays} days`
                        : 'Not specified'}
                    </span>
                  </div>
                  <div className="info-item">
                    <span className="label">Payment Terms</span>
                    <span className="value">
                      {selectedProposalData.paymentTerms || 'Not specified'}
                    </span>
                  </div>
                  <div className="info-item">
                    <span className="label">Warranty Period</span>
                    <span className="value">
                      {selectedProposalData.warrantyMonths
                        ? `${selectedProposalData.warrantyMonths} months`
                        : 'Not specified'}
                    </span>
                  </div>
                </div>
              </section>

              {/* Items: RFP vs Vendor Comparison */}
              <section className="detail-section">
                <h2>Item-by-Item Comparison</h2>
                <p className="section-subtitle">What you requested vs what vendor offered</p>
                <div className="rfp-vendor-comparison">
                  {rfp.items.map((rfpItem, index) => {
                    // Find matching vendor item
                    const vendorItem = selectedProposalData.items.find(
                      (vItem) => vItem.rfpItemId === rfpItem._id
                    );
                    const hasMatch = !!vendorItem;

                    return (
                      <div key={rfpItem._id || index} className={`comparison-row ${!hasMatch ? 'no-match' : ''}`}>
                        <div className="comparison-side rfp-side">
                          <div className="side-header">
                            <span className="side-label">Your Requirement</span>
                            {!hasMatch && <span className="status-badge badge-missing">Not Quoted</span>}
                          </div>
                          <div className="item-name">{rfpItem.name}</div>
                          <div className="item-details">
                            <div className="detail-row">
                              <span className="detail-label">Quantity:</span>
                              <span className="detail-value">{rfpItem.quantity}</span>
                            </div>
                            {rfpItem.specs && Object.keys(rfpItem.specs).length > 0 && (
                              <div className="detail-row">
                                <span className="detail-label">Specifications:</span>
                                <div className="specs-list">
                                  {Object.entries(rfpItem.specs).map(([key, value]) => (
                                    <div key={key} className="spec-item">
                                      <strong>{key.replace(/_/g, ' ')}:</strong> {String(value)}
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        </div>

                        <div className="comparison-divider">
                          {hasMatch ? (
                            <div className="match-icon">✓</div>
                          ) : (
                            <div className="no-match-icon">✗</div>
                          )}
                        </div>

                        <div className="comparison-side vendor-side">
                          <div className="side-header">
                            <span className="side-label">Vendor Offering</span>
                            {hasMatch && <span className="status-badge badge-matched">Matched</span>}
                          </div>
                          {hasMatch ? (
                            <>
                              <div className="item-name">{vendorItem.name}</div>
                              <div className="item-details">
                                <div className="detail-row">
                                  <span className="detail-label">Quantity:</span>
                                  <span className={`detail-value ${vendorItem.quantity !== rfpItem.quantity ? 'diff' : ''}`}>
                                    {vendorItem.quantity}
                                    {vendorItem.quantity !== rfpItem.quantity && (
                                      <span className="diff-indicator">
                                        ({vendorItem.quantity > rfpItem.quantity ? '+' : ''}{vendorItem.quantity - rfpItem.quantity})
                                      </span>
                                    )}
                                  </span>
                                </div>
                                <div className="detail-row">
                                  <span className="detail-label">Unit Price:</span>
                                  <span className="detail-value">{formatCurrency(vendorItem.unitPrice)}</span>
                                </div>
                                <div className="detail-row">
                                  <span className="detail-label">Total:</span>
                                  <span className="detail-value value-highlight">{formatCurrency(vendorItem.totalPrice)}</span>
                                </div>
                              </div>
                            </>
                          ) : (
                            <div className="no-quote">
                              <p>Vendor did not provide a quote for this item</p>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}

                  {/* Show extra items vendor quoted that weren't in RFP */}
                  {selectedProposalData.items
                    .filter((vItem) => !vItem.rfpItemId)
                    .map((extraItem, index) => (
                      <div key={`extra-${index}`} className="comparison-row extra-item">
                        <div className="comparison-side rfp-side">
                          <div className="side-header">
                            <span className="side-label">Your Requirement</span>
                            <span className="status-badge badge-warning">Not Requested</span>
                          </div>
                          <div className="no-quote">
                            <p>You did not request this item</p>
                          </div>
                        </div>

                        <div className="comparison-divider">
                          <div className="extra-icon">+</div>
                        </div>

                        <div className="comparison-side vendor-side">
                          <div className="side-header">
                            <span className="side-label">Vendor Offering (Extra)</span>
                          </div>
                          <div className="item-name">{extraItem.name}</div>
                          <div className="item-details">
                            <div className="detail-row">
                              <span className="detail-label">Quantity:</span>
                              <span className="detail-value">{extraItem.quantity}</span>
                            </div>
                            <div className="detail-row">
                              <span className="detail-label">Unit Price:</span>
                              <span className="detail-value">{formatCurrency(extraItem.unitPrice)}</span>
                            </div>
                            <div className="detail-row">
                              <span className="detail-label">Total:</span>
                              <span className="detail-value">{formatCurrency(extraItem.totalPrice)}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                </div>
              </section>

              {/* Raw Response */}
              {selectedProposalData.rawResponse && (
                <section className="detail-section">
                  <h2>Original Vendor Response</h2>
                  <div className="raw-response">
                    <pre>{selectedProposalData.rawResponse}</pre>
                  </div>
                </section>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ProposalComparison;
