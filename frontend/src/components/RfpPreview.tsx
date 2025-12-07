import React, { useState } from 'react';
import type { Rfp } from '../types/rfp.types';

interface RfpPreviewProps {
  rfp: Rfp;
  onAccept: (updatedEmailBody?: string) => void;
  onReject: () => void;
  onEmailUpdate?: (updatedEmailBody: string) => Promise<void>;
}

const RfpPreview: React.FC<RfpPreviewProps> = ({ rfp, onAccept, onReject, onEmailUpdate }) => {
  const [isEditingEmail, setIsEditingEmail] = useState(false);
  const [editedEmailBody, setEditedEmailBody] = useState(rfp.emailBody || '');
  const [isSavingEmail, setIsSavingEmail] = useState(false);

  const handleSaveEmail = async () => {
    if (editedEmailBody === rfp.emailBody) {
      // No changes, just toggle view
      setIsEditingEmail(false);
      return;
    }

    if (onEmailUpdate) {
      setIsSavingEmail(true);
      try {
        await onEmailUpdate(editedEmailBody);
        setIsEditingEmail(false);
      } catch (err) {
        console.error('Failed to save email:', err);
        alert('Failed to save email changes. Please try again.');
      } finally {
        setIsSavingEmail(false);
      }
    } else {
      // Fallback: just update local state
      setIsEditingEmail(false);
    }
  };

  const handleAccept = () => {
    // Pass the edited email body to the parent if it was changed
    if (editedEmailBody !== rfp.emailBody) {
      onAccept(editedEmailBody);
    } else {
      onAccept();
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

  const formatCurrency = (amount?: number) => {
    if (!amount) return 'Not specified';
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  return (
    <div className="rfp-preview">
      <div className="preview-header">
        <h2>Review Your RFP</h2>
        <p className="subtitle">
          AI has generated a structured RFP from your input. Review and accept to proceed.
        </p>
      </div>

      <div className="preview-content">
        {/* Original Input */}
        <section className="preview-section">
          <h3>Original Input</h3>
          <div className="original-input">
            <p>{rfp.userInput}</p>
          </div>
        </section>

        {/* Structured RFP */}
        <section className="preview-section">
          <h3>Generated RFP Details</h3>

          <div className="detail-grid">
            <div className="detail-item">
              <label>Title</label>
              <p className="detail-value">{rfp.title}</p>
            </div>

            {rfp.description && (
              <div className="detail-item full-width">
                <label>Description</label>
                <p className="detail-value">{rfp.description}</p>
              </div>
            )}

            <div className="detail-item">
              <label>Budget</label>
              <p className="detail-value">{formatCurrency(rfp.budgetTotal)}</p>
            </div>

            <div className="detail-item">
              <label>Delivery Deadline</label>
              <p className="detail-value">{formatDate(rfp.deliveryDeadline)}</p>
            </div>

            <div className="detail-item">
              <label>Payment Terms</label>
              <p className="detail-value">{rfp.paymentTerms || 'Not specified'}</p>
            </div>

            <div className="detail-item">
              <label>Warranty Required</label>
              <p className="detail-value">
                {rfp.warrantyRequiredMonths
                  ? `${rfp.warrantyRequiredMonths} months`
                  : 'Not specified'}
              </p>
            </div>
          </div>
        </section>

        {/* Items */}
        <section className="preview-section">
          <h3>Items ({rfp.items.length})</h3>
          <div className="items-list">
            {rfp.items.map((item, index) => (
              <div key={index} className="item-card">
                <div className="item-header">
                  <h4>{item.name}</h4>
                  <span className="item-quantity">Qty: {item.quantity}</span>
                </div>
                {Object.keys(item.specs || {}).length > 0 && (
                  <div className="item-specs">
                    <strong>Specifications:</strong>
                    <ul>
                      {Object.entries(item.specs).map(([key, value]) => {
                        // Format key to be more readable: "preferred_model" -> "Preferred Model"
                        const formattedKey = key
                          .split('_')
                          .map(word => word.charAt(0).toUpperCase() + word.slice(1))
                          .join(' ');

                        return (
                          <li key={key}>
                            <span className="spec-key">{formattedKey}:</span>{' '}
                            <span className="spec-value">{String(value)}</span>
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

        {/* Email Body */}
        {rfp.emailBody && (
          <section className="preview-section">
            <div className="section-header">
              <h3>Generated Email for Vendors</h3>
              <button
                className="btn-link"
                onClick={() => {
                  if (isEditingEmail) {
                    handleSaveEmail();
                  } else {
                    setIsEditingEmail(true);
                  }
                }}
                disabled={isSavingEmail}
              >
                {isSavingEmail ? '⏳ Saving...' : isEditingEmail ? '✓ Save' : '✏️ Edit'}
              </button>
            </div>
            <div className="email-preview">
              {isEditingEmail ? (
                <textarea
                  value={editedEmailBody}
                  onChange={(e) => setEditedEmailBody(e.target.value)}
                  className="email-editor"
                  rows={15}
                />
              ) : (
                <pre>{editedEmailBody}</pre>
              )}
            </div>
          </section>
        )}
      </div>

      <div className="preview-actions">
        <button className="btn-secondary" onClick={onReject}>
          ← Back to Edit
        </button>
        <button className="btn-primary" onClick={handleAccept}>
          Accept & Continue →
        </button>
      </div>
    </div>
  );
};

export default RfpPreview;
