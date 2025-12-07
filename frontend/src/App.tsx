import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import RfpInputForm from './components/RfpInputForm';
import RfpPreview from './components/RfpPreview';
import VendorSelection from './components/VendorSelection';
import { rfpApi, vendorApi } from './services/api.service';
import Layout from './components/Layout';
import './App.css';
import type { Rfp } from './types/rfp.types';
import type { Vendor } from './types/vendor.types';

type Step = 'input' | 'preview' | 'vendor-selection' | 'sending' | 'sent';

function App() {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState<Step>('input');
  const [isLoading, setIsLoading] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [generatedRfp, setGeneratedRfp] = useState<Rfp | null>(null);
  const [savedUserInput, setSavedUserInput] = useState<string>('');
  const [vendors, setVendors] = useState<Vendor[]>([]);

  // Load vendors on mount
  useEffect(() => {
    loadVendors();
  }, []);

  const loadVendors = async () => {
    try {
      const response = await vendorApi.getAllVendors();
      setVendors(response.data);
    } catch (err) {
      console.error('Failed to load vendors:', err);
    }
  };

  const handleSubmitInput = async (userInput: string) => {
    setIsLoading(true);
    setError(null);
    setSavedUserInput(userInput); // Save the input

    try {
      const response = await rfpApi.createRfp({ userInput });
      setGeneratedRfp(response.data);
      setCurrentStep('preview');
    } catch (err: any) {
      console.error('Error creating RFP:', err);
      setError(
        err.response?.data?.message ||
        'Failed to generate RFP. Please make sure the backend server is running.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleEmailUpdate = async (updatedEmailBody: string) => {
    if (!generatedRfp) return;

    await rfpApi.updateRfpEmail(generatedRfp._id, updatedEmailBody);
    // Update local state
    setGeneratedRfp({ ...generatedRfp, emailBody: updatedEmailBody });
  };

  const handleAcceptRfp = async (updatedEmailBody?: string) => {
    // If email was edited, update it in the backend
    if (updatedEmailBody && generatedRfp && updatedEmailBody !== generatedRfp.emailBody) {
      try {
        await rfpApi.updateRfpEmail(generatedRfp._id, updatedEmailBody);
        // Update local state
        setGeneratedRfp({ ...generatedRfp, emailBody: updatedEmailBody });
      } catch (err) {
        console.error('Failed to update email body:', err);
        setError('Failed to save email changes');
        return;
      }
    }
    setCurrentStep('vendor-selection');
  };

  const handleRejectRfp = () => {
    setCurrentStep('input');
    // Keep generatedRfp and savedUserInput so user can edit
  };

  const handleSendToVendors = async (vendorIds: string[]) => {
    if (!generatedRfp) return;

    setIsSending(true);
    setError(null);

    try {
      await rfpApi.sendRfpToVendors(generatedRfp._id, vendorIds);
      setCurrentStep('sent');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to send RFP');
    } finally {
      setIsSending(false);
    }
  };

  const handleCancelVendorSelection = () => {
    setCurrentStep('preview');
  };

  const handleStartOver = () => {
    setCurrentStep('input');
    setGeneratedRfp(null);
    setSavedUserInput('');
    setError(null);
  };

  return (
    <Layout>
      <div className="app">

      {/* Progress Stepper */}
      <div className="stepper">
        <div className="container">
          <div className="stepper-items">
            <div className={`stepper-item ${currentStep === 'input' ? 'active' : ''} ${currentStep !== 'input' ? 'completed' : ''}`}>
              <div className="stepper-circle">1</div>
              <div className="stepper-label">Create RFP</div>
            </div>
            <div className="stepper-line"></div>
            <div className={`stepper-item ${currentStep === 'preview' ? 'active' : ''} ${['vendor-selection', 'sending', 'sent'].includes(currentStep) ? 'completed' : ''}`}>
              <div className="stepper-circle">2</div>
              <div className="stepper-label">Review & Approve</div>
            </div>
            <div className="stepper-line"></div>
            <div className={`stepper-item ${['vendor-selection', 'sending'].includes(currentStep) ? 'active' : ''} ${currentStep === 'sent' ? 'completed' : ''}`}>
              <div className="stepper-circle">3</div>
              <div className="stepper-label">Select Vendors</div>
            </div>
            <div className="stepper-line"></div>
            <div className={`stepper-item ${currentStep === 'sent' ? 'active' : ''}`}>
              <div className="stepper-circle">4</div>
              <div className="stepper-label">Sent</div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="app-main">
        <div className="container">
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

          {currentStep === 'input' && (
            <RfpInputForm
              onSubmit={handleSubmitInput}
              isLoading={isLoading}
              initialValue={savedUserInput}
            />
          )}

          {currentStep === 'preview' && generatedRfp && (
            <RfpPreview
              rfp={generatedRfp}
              onAccept={handleAcceptRfp}
              onReject={handleRejectRfp}
              onEmailUpdate={handleEmailUpdate}
            />
          )}

          {['vendor-selection', 'sending'].includes(currentStep) && generatedRfp && (
            <VendorSelection
              rfp={generatedRfp}
              vendors={vendors}
              onSend={handleSendToVendors}
              onCancel={handleCancelVendorSelection}
              isLoading={isSending}
            />
          )}

          {currentStep === 'sent' && generatedRfp && (
            <div className="success-screen">
              <div className="success-icon">✓</div>
              <h2>RFP Sent Successfully!</h2>
              <p className="success-message">
                Your RFP "<strong>{generatedRfp.title}</strong>" has been sent to the selected vendors.
              </p>

              <div className="success-details">
                <div className="detail-row">
                  <span className="label">RFP ID:</span>
                  <span className="value">{generatedRfp._id}</span>
                </div>
                <div className="detail-row">
                  <span className="label">Status:</span>
                  <span className="status-badge">{generatedRfp.status}</span>
                </div>
                <div className="detail-row">
                  <span className="label">Items:</span>
                  <span className="value">{generatedRfp.items.length} items</span>
                </div>
              </div>

              <div className="next-steps">
                <h3>Next Steps</h3>
                <ul>
                  <li>Vendors will review the RFP and send their proposals</li>
                  <li>Monitor your email for vendor responses</li>
                  <li>Compare proposals and select the best vendor</li>
                </ul>
              </div>

              <div className="success-actions">
                <button className="btn-secondary" onClick={handleStartOver}>
                  Create Another RFP
                </button>
                <button className="btn-primary" onClick={() => navigate('/tracking')}>
                  View All RFPs
                </button>
              </div>
            </div>
          )}
        </div>
      </main>
      </div>
    </Layout>
  );
}

export default App;
