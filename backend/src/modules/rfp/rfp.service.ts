import rfpDataService from './rfp.data.service';
import ollamaService from '../../services/ollama.service';

/**
 * RFP Service Layer
 * Contains business logic for RFP operations
 */
class RfpService {
  /**
   * Create RFP from user's natural language input
   * Uses AI to transform free text into structured RFP
   */
  async createFromUserInput(userInput: string) {
    try {
      // Step 1: Use AI to extract structured data from user input
      const systemPrompt = `You are an expert procurement assistant. Extract structured data from the user's procurement request.

Output JSON format:
{
  "title": "Brief title",
  "description": "What is being procured",
  "items": [
    {
      "name": "Item name",
      "quantity": number,
      "specs": {}
    }
  ],
  "budgetTotal": number or null,
  "deliveryDeadline": "YYYY-MM-DD" or null,
  "paymentTerms": "string" or null,
  "warrantyRequiredMonths": number or null
}

Key instructions:
- Every item must have a quantity (infer from context or default to 1)
- For specs: only include attributes explicitly mentioned in the input
- If no specifications mentioned for an item, use empty object for specs
- Understand context to infer quantities when logical (e.g., if 20 GPUs need cooling, infer cooler quantity)
- Today's date for reference: ${new Date().toISOString().split('T')[0]}`;

      const extractionPrompt = `Extract procurement requirements:\n\n"${userInput}"`;

      interface ExtractedRfpData {
        title: string;
        description: string;
        items: Array<{
          name: string;
          quantity: number;
          specs: Record<string, any>;
        }>;
        budgetTotal: number | null;
        deliveryDeadline: string | null;
        paymentTerms: string | null;
        warrantyRequiredMonths: number | null;
      }

      const extractedData = await ollamaService.generateJSON<ExtractedRfpData>(
        extractionPrompt,
        systemPrompt,
        0.3 // Low temperature for more consistent extraction
      );

      // Step 2: Generate professional email body
      const emailSystemPrompt = `You are a professional procurement manager. Write a clear, professional email to send to vendors.`;

      const emailPrompt = `Write a professional RFP email for vendors based on this information:

Title: ${extractedData.title}
Description: ${extractedData.description}
Items needed: ${extractedData.items.map(item => `${item.quantity}x ${item.name} (${JSON.stringify(item.specs)})`).join(', ')}
Budget: ${extractedData.budgetTotal ? '$' + extractedData.budgetTotal : 'Not specified'}
Delivery deadline: ${extractedData.deliveryDeadline || 'Not specified'}
Payment terms: ${extractedData.paymentTerms || 'Not specified'}
Warranty required: ${extractedData.warrantyRequiredMonths ? extractedData.warrantyRequiredMonths + ' months' : 'Not specified'}

The email should:
1. Be professional and concise
2. Clearly state what is needed
3. Include all relevant terms and conditions
4. Request vendors to respond with their proposals
5. Be ready to send (no placeholders)`;

      const emailBody = await ollamaService.generateText(
        emailPrompt,
        emailSystemPrompt,
        0.5
      );

      // Step 3: Validate and normalize items
      const normalizedItems = extractedData.items.map(item => ({
        name: item.name || 'Unnamed Item',
        quantity: typeof item.quantity === 'number' && item.quantity > 0 ? item.quantity : 1,
        specs: new Map(Object.entries(item.specs || {}))
      }));

      // Ensure we have at least one item
      if (normalizedItems.length === 0) {
        throw new Error('No items could be extracted from the input. Please provide details about what you want to procure.');
      }

      // Step 4: Validate and parse deliveryDeadline
      let parsedDeliveryDeadline: Date | undefined = undefined;
      if (extractedData.deliveryDeadline) {
        const dateObj = new Date(extractedData.deliveryDeadline);
        // Check if date is valid
        if (!isNaN(dateObj.getTime())) {
          parsedDeliveryDeadline = dateObj;
        }
      }

      // Step 5: Save to database
      const rfpData = {
        userInput,
        title: extractedData.title || 'Procurement Request',
        description: extractedData.description || '',
        items: normalizedItems,
        budgetTotal: extractedData.budgetTotal || undefined,
        deliveryDeadline: parsedDeliveryDeadline,
        paymentTerms: extractedData.paymentTerms || undefined,
        warrantyRequiredMonths: extractedData.warrantyRequiredMonths || undefined,
        emailBody,
        status: 'ready' // Set to ready since AI processing is complete
      };

      const rfp = await rfpDataService.create(rfpData);

      // Step 6: Update email body to include RFP reference number
      const emailBodyWithReference = `${emailBody}\n\n---\nREFERENCE NUMBER: ${rfp._id}\n\nIMPORTANT: Please include this reference number in your response email subject line or body to help us process your proposal efficiently.`;

      await rfpDataService.updateById(rfp._id.toString(), { emailBody: emailBodyWithReference });

      // Return updated RFP
      const updatedRfp = await rfpDataService.findById(rfp._id.toString());

      return {
        success: true,
        data: updatedRfp,
        message: 'RFP created successfully'
      };

    } catch (error: any) {
      console.error('Error creating RFP:', error);
      throw new Error(`Failed to create RFP: ${error.message}`);
    }
  }

  /**
   * Get RFP by ID
   */
  async getById(id: string) {
    const rfp = await rfpDataService.findById(id);
    if (!rfp) {
      throw new Error('RFP not found');
    }
    return rfp;
  }

  /**
   * Get all RFPs with optional status filter
   */
  async getAll(status?: string) {
    const filters = status ? { status } : undefined;
    return await rfpDataService.findAll(filters);
  }

  /**
   * Update RFP status (ready -> sent -> closed)
   */
  async updateStatus(id: string, status: string) {
    const validStatuses = ['processing', 'ready', 'sent', 'closed'];
    if (!validStatuses.includes(status)) {
      throw new Error(`Invalid status. Must be one of: ${validStatuses.join(', ')}`);
    }

    const rfp = await rfpDataService.updateStatus(id, status);
    if (!rfp) {
      throw new Error('RFP not found');
    }

    return {
      success: true,
      data: rfp,
      message: `RFP status updated to ${status}`
    };
  }

  /**
   * Update RFP email body
   */
  async updateEmail(id: string, emailBody: string) {
    const rfp = await rfpDataService.updateById(id, { emailBody });
    if (!rfp) {
      throw new Error('RFP not found');
    }

    return {
      success: true,
      data: rfp,
      message: 'RFP email updated successfully'
    };
  }

  /**
   * Delete RFP
   */
  async delete(id: string) {
    const rfp = await rfpDataService.deleteById(id);
    if (!rfp) {
      throw new Error('RFP not found');
    }

    return {
      success: true,
      message: 'RFP deleted successfully'
    };
  }
}

export default new RfpService();

