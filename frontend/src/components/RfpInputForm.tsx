import React, { useState, useEffect } from 'react';

interface RfpInputFormProps {
  onSubmit: (userInput: string) => void;
  isLoading: boolean;
  initialValue?: string;
}

const RfpInputForm: React.FC<RfpInputFormProps> = ({ onSubmit, isLoading, initialValue = '' }) => {
  const [userInput, setUserInput] = useState(initialValue);

  // Update userInput when initialValue changes (e.g., when going back)
  useEffect(() => {
    setUserInput(initialValue);
  }, [initialValue]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (userInput.trim()) {
      onSubmit(userInput.trim());
    }
  };

  const exampleText = `I need to procure laptops and monitors for our new office. Budget is $50,000 total. Need delivery within 30 days. We need 20 laptops with 16GB RAM and 15 monitors 27-inch. Payment terms should be net 30, and we need at least 1 year warranty.`;

  const fillExample = () => {
    setUserInput(exampleText);
  };

  return (
    <div className="rfp-input-form">
      <div className="form-header">
        <h2>Create Request for Proposal</h2>
        <p className="subtitle">
          Describe what you want to procure in natural language. Our AI will transform it into a structured RFP.
        </p>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="userInput">
            Describe Your Procurement Needs
            <span className="required">*</span>
          </label>
          <textarea
            id="userInput"
            value={userInput}
            onChange={(e) => setUserInput(e.target.value)}
            placeholder="Example: I need 20 laptops with 16GB RAM and 512GB SSD. Budget is $30,000. Delivery needed in 30 days. Payment terms Net 30..."
            rows={12}
            disabled={isLoading}
            required
          />
          <div className="input-footer">
            <span className="char-count">
              {userInput.length} characters
            </span>
            <button
              type="button"
              className="btn-secondary"
              onClick={fillExample}
              disabled={isLoading}
            >
              Use Example
            </button>
          </div>
        </div>

        <div className="form-actions">
          <button
            type="submit"
            className="btn-primary"
            disabled={isLoading || !userInput.trim()}
          >
            {isLoading ? (
              <>
                <span className="spinner"></span>
                Processing with AI...
              </>
            ) : (
              'Generate RFP'
            )}
          </button>
        </div>

        {isLoading && (
          <div className="loading-message">
            <p>🤖 AI is analyzing your request and creating a structured RFP...</p>
            <p className="loading-submessage">This may take 15-30 seconds</p>
          </div>
        )}
      </form>
    </div>
  );
};

export default RfpInputForm;
