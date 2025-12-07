/**
 * Example usage of OllamaService
 * This file demonstrates how to use the Ollama service in your application
 */

import ollamaService from '../services/ollama.service';

// Example 1: Generate JSON response
async function exampleJSON() {
  try {
    const prompt = `
      Extract structured data from this RFP request:
      "I need 20 laptops with 16GB RAM and 10 monitors. Budget is $50,000. Delivery in 30 days."

      Return this format:
      {
        "title": "string",
        "items": [{"name": "string", "quantity": number, "specs": {}}],
        "budgetTotal": number,
        "deliveryDays": number
      }
    `;

    const systemPrompt = 'You are an AI assistant that extracts procurement requirements into structured JSON.';

    interface RfpData {
      title: string;
      items: Array<{ name: string; quantity: number; specs: Record<string, any> }>;
      budgetTotal: number;
      deliveryDays: number;
    }

    const result = await ollamaService.generateJSON<RfpData>(prompt, systemPrompt);

    console.log('Structured RFP:', result);
    console.log('Title:', result.title);
    console.log('Budget:', result.budgetTotal);
    console.log('Items:', result.items);

  } catch (error) {
    console.error('Error generating JSON:', error);
  }
}

// Example 2: Generate plain text response
async function exampleText() {
  try {
    const prompt = `
      Write a professional email to send this RFP to vendors:

      Items needed: 20 laptops with 16GB RAM
      Budget: $50,000
      Deadline: 30 days
      Payment Terms: Net 30
    `;

    const systemPrompt = 'You are a professional procurement manager writing emails to vendors.';

    const emailBody = await ollamaService.generateText(prompt, systemPrompt);

    console.log('Generated Email:');
    console.log(emailBody);

  } catch (error) {
    console.error('Error generating text:', error);
  }
}

// Example 3: Health check
async function exampleHealthCheck() {
  const isHealthy = await ollamaService.healthCheck();

  if (isHealthy) {
    console.log('✓ Ollama is running');
    console.log('Current model:', ollamaService.getModel());
  } else {
    console.log('✗ Ollama is not accessible');
  }
}

// Example 4: Analyze vendor proposal
async function exampleAnalyzeProposal() {
  try {
    const vendorResponse = `
      Thank you for your RFP. We can provide:
      - 20 Dell Latitude laptops with 16GB RAM at $800 each = $16,000
      - Delivery in 25 days
      - Payment terms: Net 30
      - 2 year warranty included
    `;

    const prompt = `
      Analyze this vendor proposal and extract key information:
      ${vendorResponse}

      Return JSON with:
      {
        "items": [{"name": "string", "quantity": number, "unitPrice": number, "totalPrice": number}],
        "totalPrice": number,
        "deliveryDays": number,
        "paymentTerms": "string",
        "warrantyMonths": number,
        "pros": ["string"],
        "cons": ["string"],
        "score": number (0-100)
      }
    `;

    const systemPrompt = 'You are an expert procurement analyst evaluating vendor proposals.';

    interface ProposalAnalysis {
      items: Array<{ name: string; quantity: number; unitPrice: number; totalPrice: number }>;
      totalPrice: number;
      deliveryDays: number;
      paymentTerms: string;
      warrantyMonths: number;
      pros: string[];
      cons: string[];
      score: number;
    }

    const analysis = await ollamaService.generateJSON<ProposalAnalysis>(prompt, systemPrompt);

    console.log('Proposal Analysis:');
    console.log('Score:', analysis.score);
    console.log('Pros:', analysis.pros);
    console.log('Cons:', analysis.cons);
    console.log('Total Price:', analysis.totalPrice);

  } catch (error) {
    console.error('Error analyzing proposal:', error);
  }
}

// Run examples (uncomment to test)
// exampleJSON();
// exampleText();
// exampleHealthCheck();
// exampleAnalyzeProposal();

export {
  exampleJSON,
  exampleText,
  exampleHealthCheck,
  exampleAnalyzeProposal
};

