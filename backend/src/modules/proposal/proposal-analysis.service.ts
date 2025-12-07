import ollamaService from '../../services/ollama.service';
import rfpDataService from '../rfp/rfp.data.service';
import proposalDataService from './proposal.data.service';

/**
 * Proposal Analysis Service
 * Uses AI to extract structured data from vendor proposal emails
 */
class ProposalAnalysisService {
  /**
   * Analyze a proposal using AI
   */
  async analyzeProposal(proposalId: string): Promise<void> {
    try {
      console.log(`Starting AI analysis for proposal ${proposalId}`);

      // Get proposal with raw response
      const proposal = await proposalDataService.findById(proposalId);
      if (!proposal) {
        throw new Error(`Proposal ${proposalId} not found`);
      }

      if (proposal.processingStatus === 'analyzed') {
        console.log(`Proposal ${proposalId} already analyzed`);
        return;
      }

      // Get RFP details for context
      const rfp = await rfpDataService.findById(proposal.rfpId.toString());
      if (!rfp) {
        throw new Error(`RFP ${proposal.rfpId} not found`);
      }

      // Extract structured data from proposal
      if (!proposal.rawResponse || proposal.rawResponse.trim().length === 0) {
        throw new Error('Proposal has no raw response data to analyze');
      }
      const extractedData = await this.extractProposalData(proposal.rawResponse, rfp);

      // Generate AI analysis
      const analysis = await this.generateProposalAnalysis(proposal.rawResponse, rfp, extractedData);

      // Update proposal with extracted data and analysis
      await proposalDataService.updateById(proposalId, {
        ...extractedData,
        ...analysis,
        processingStatus: 'analyzed'
      });

      console.log(`Completed AI analysis for proposal ${proposalId}`);

    } catch (error) {
      console.error(` Error analyzing proposal ${proposalId}:`, error);

      // Update status to indicate analysis failed
      try {
        await proposalDataService.updateById(proposalId, {
          processingStatus: 'analyzed' // Still mark as analyzed even if failed, but with empty data
        });
      } catch (updateError) {
        console.error(` Error updating proposal status:`, updateError);
      }

      throw error;
    }
  }

  /**
   * Extract structured data from proposal text
   */
  private async extractProposalData(
    proposalText: string,
    rfp: any
  ): Promise<{
    items: Array<{
      rfpItemId: string;
      name: string;
      quantity: number;
      unitPrice: number;
      totalPrice: number;
    }>;
    totalPrice: number;
    deliveryDays: number;
    paymentTerms: string;
    warrantyMonths: number;
  }> {
    const systemPrompt = `Extract structured data from the vendor proposal. Return only valid JSON.

RULES:
1. Extract ONLY what vendor wrote - do not invent data
2. For each item, combine product name with ALL specifications vendor mentioned into a single descriptive string
3. Convert prices to numbers (remove currency symbols and commas)
4. Convert quantities to numbers
5. Calculate totalPrice = quantity × unitPrice
6. Convert time periods to number of days or months
7. If a field is missing, use: 0 for numbers, empty string for text

JSON output format:
{
  "items": [{"itemName": "string", "quantity": number, "unitPrice": number, "totalPrice": number}],
  "totalPrice": number,
  "deliveryDays": number,
  "paymentTerms": "string",
  "warrantyMonths": number
}`;

    const prompt = `Extract all data from this proposal:

${proposalText}`;

    interface ExtractedData {
      items: Array<{
        itemName: string; 
        quantity: number;
        unitPrice: number;
        totalPrice: number;
      }>;
      totalPrice: number;
      deliveryDays: number;
      paymentTerms: string;
      warrantyMonths: number;
    }

    const extracted = await ollamaService.generateJSON<ExtractedData>(prompt, systemPrompt, 0.3);

    // Match vendor items to RFP items (in code for scalability)
    const matchedItems = extracted.items.map(item => {
      const rfpItem = rfp.items.find((rfpItem: any) =>
        this.itemsMatch(item.itemName, rfpItem.name)
      );

      return {
        rfpItemId: rfpItem ? rfpItem._id.toString() : null,
        name: item.itemName || 'Unknown Item',
        quantity: item.quantity || 1,
        unitPrice: item.unitPrice || 0,
        totalPrice: item.totalPrice || (item.quantity * item.unitPrice) || 0
      };
    });

    return {
      items: matchedItems,
      totalPrice: extracted.totalPrice || matchedItems.reduce((sum, item) => sum + item.totalPrice, 0),
      deliveryDays: extracted.deliveryDays || 0,
      paymentTerms: extracted.paymentTerms || '',
      warrantyMonths: extracted.warrantyMonths || 0
    };
  }

  /**
   * Generate AI analysis of the proposal
   */
  private async generateProposalAnalysis(
    proposalText: string,
    rfp: any,
    extractedData: any
  ): Promise<{
    aiScore: number;
    pros: string[];
    cons: string[];
    recommendation: string;
  }> {
    // Analyze RFP requirements and create dynamic scoring weights
    const scoringBreakdown = this.analyzeRfpRequirements(rfp);

    const systemPrompt = `You are an expert procurement analyst. Compare the vendor's proposal against the RFP requirements.

=== RFP REQUIREMENTS ===
${scoringBreakdown.description}

Items Requested:
${rfp.items.map((item: any) => `- ${item.quantity}x ${item.name}${item.specs ? ` (Specs: ${JSON.stringify(item.specs)})` : ''}`).join('\n')}

Budget: ${rfp.budgetTotal ? `$${rfp.budgetTotal}` : 'Not specified'}
Delivery Deadline: ${rfp.deliveryDeadline ? rfp.deliveryDeadline.toISOString().split('T')[0] : 'Not specified'}
Payment Terms: ${rfp.paymentTerms || 'Not specified'}
Warranty Required: ${rfp.warrantyRequiredMonths ? `${rfp.warrantyRequiredMonths} months` : 'Not specified'}

=== VENDOR PROPOSAL ===
Items Quoted:
${extractedData.items.map((item: any) => `- ${item.quantity}x ${item.name} @ $${item.unitPrice} each = $${item.totalPrice}`).join('\n')}

Total Price: $${extractedData.totalPrice}
Delivery: ${extractedData.deliveryDays > 0 ? `${extractedData.deliveryDays} days` : 'Not specified'}
Payment Terms: ${extractedData.paymentTerms || 'Not specified'}
Warranty: ${extractedData.warrantyMonths > 0 ? `${extractedData.warrantyMonths} months` : 'Not specified'}

=== EVALUATION INSTRUCTIONS ===
1. Compare quantities: Do they match?
2. Compare specifications: Do vendor's specs meet or exceed RFP requirements?
3. Price: Only comment if RFP specified a budget
4. Delivery: Only comment if RFP specified a deadline
5. Payment: Only comment if RFP specified terms (Note: Longer payment periods like Net 45 are BETTER than Net 30 for the buyer)
6. Warranty: Compare if RFP specified minimum warranty

Output JSON format:
{
  "aiScore": number (0-100, where 100 = perfect match),
  "pros": ["list actual strengths"],
  "cons": ["list actual mismatches or issues"],
  "recommendation": "brief recommendation"
}

CRITICAL RULES:
- Only flag issues that actually exist in the comparison
- Do NOT invent requirements that weren't in the RFP
- Do NOT penalize if RFP didn't specify that requirement
- Be specific: mention exact spec mismatches (e.g., "16GB RAM vs 8GB requested")

IMPORTANT - Payment Terms Understanding:
- "Net 30" means buyer has 30 days to pay
- "Net 45" means buyer has 45 days to pay (LONGER = BETTER for buyer's cash flow)
- "Net 60" means buyer has 60 days to pay (EVEN BETTER for buyer)
- If RFP requested Net 30, and vendor offers Net 45, this is a POSITIVE (more favorable payment terms for buyer)
- Only mark payment terms as a negative if vendor requires SHORTER payment period than requested (e.g., Net 15 when Net 30 was requested)`;

    const prompt = `Analyze this vendor proposal and rate its compliance with RFP requirements:

${proposalText}

Evaluate each aspect and provide overall score, pros, cons, and recommendation.`;

    interface AnalysisData {
      aiScore: number;
      pros: string[];
      cons: string[];
      recommendation: string;
    }

    const analysis = await ollamaService.generateJSON<AnalysisData>(prompt, systemPrompt, 0.3);

    // Check for critical failures that should disqualify the proposal
    const criticalCheck = this.checkCriticalFailures(rfp, extractedData);
    let finalScore = analysis.aiScore || 50;

    if (criticalCheck.disqualified) {
      // DISQUALIFIED proposals get score 0-5 (essentially worthless)
      finalScore = 0;
      console.log('PROPOSAL DISQUALIFIED:', criticalCheck.failures);

      return {
        aiScore: 0,
        pros: [],
        cons: criticalCheck.failures,
        recommendation: `DISQUALIFIED - This proposal does not meet minimum requirements and should be rejected immediately. ${criticalCheck.failures[0]}`
      };
    }

    // If not disqualified, apply penalties for non-critical failures
    if (criticalCheck.failures.length > 0) {
      // Apply penalties for issues (but not disqualifying)
      const penalty = criticalCheck.failures.length * 15; // -15 points per issue
      finalScore = Math.max(0, finalScore - penalty);

      console.log('Compliance issues detected:', criticalCheck.failures);
      console.log(`Score reduced by ${penalty} points`);
    }

    return {
      aiScore: Math.max(0, Math.min(100, finalScore)),
      pros: analysis.pros || [],
      cons: [...(analysis.cons || []), ...criticalCheck.failures],
      recommendation: criticalCheck.failures.length > 0
        ? `Caution: ${criticalCheck.failures.length} compliance issue(s). ${analysis.recommendation || 'Careful review recommended'}`
        : analysis.recommendation || 'Further review recommended'
    };
  }

  /**
   * Analyze RFP requirements and create dynamic scoring weights
   */
  private analyzeRfpRequirements(rfp: any): { description: string; weights: any } {
    const requirements = [];
    const weights = {
      items: 0,
      warranty: 0,
      budget: 0,
      delivery: 0,
      payment: 0
    };

    // Analyze item requirements
    if (rfp.items && rfp.items.length > 0) {
      const itemWeight = Math.min(60, rfp.items.length * 20); // Up to 60% for items
      weights.items = itemWeight;
      requirements.push(`Items (${itemWeight}%): ${rfp.items.length} items required - ${rfp.items.map((item: any) => `${item.quantity}x ${item.name}`).join(', ')}`);
    }

    // Analyze warranty requirements
    if (rfp.warrantyRequiredMonths) {
      weights.warranty = 15;
      requirements.push(`Warranty (15%): ${rfp.warrantyRequiredMonths} months required`);
    }

    // Analyze budget requirements
    if (rfp.budgetTotal) {
      weights.budget = 10;
      requirements.push(`Budget (10%): $${rfp.budgetTotal} target`);
    }

    // Analyze delivery requirements
    if (rfp.deliveryDeadline) {
      weights.delivery = 10;
      requirements.push(`Delivery (10%): Due by ${rfp.deliveryDeadline.toISOString().split('T')[0]}`);
    }

    // Analyze payment terms
    if (rfp.paymentTerms) {
      weights.payment = 5;
      requirements.push(`Payment Terms (5%): ${rfp.paymentTerms} preferred`);
    }

    // Calculate remaining weight for unspecified factors
    const usedWeight = Object.values(weights).reduce((sum: number, w: any) => sum + w, 0);
    const remainingWeight = 100 - usedWeight;

    const description = `DYNAMIC SCORING WEIGHTS (${remainingWeight}% reserved for value factors):\n` +
                       requirements.join('\n') +
                       `\n\nTotal weight allocated: ${usedWeight}%, Remaining: ${remainingWeight}% for unspecified requirements and value-add factors.`;

    return { description, weights };
  }

  /**
   * Check if two item names match (supports both generic and specific names)
   * Examples:
   * - "Dell Latitude 5540 Professional Laptop" matches "laptop"
   * - "LG 27UP850-W 27-inch 4K UHD IPS Monitor" matches "monitor"
   * - "Ergonomic Office Chair" matches "office chair"
   */
  private itemsMatch(proposalName: string, rfpName: string): boolean {
    if (!proposalName || !rfpName) return false;

    const normalize = (str: string) => str.toLowerCase().replace(/[^a-z0-9\s]/g, '');
    const normalizedProposal = normalize(proposalName);
    const normalizedRfp = normalize(rfpName);

    // Exact match after normalization
    if (normalizedProposal === normalizedRfp) return true;

    // Direct substring match (handles generic vs specific names)
    // "laptop" in "Dell Latitude 5540 Professional Laptop"
    if (normalizedProposal.includes(normalizedRfp) || normalizedRfp.includes(normalizedProposal)) {
      return true;
    }

    // Extract meaningful keywords (filter out common words and short words)
    const extractKeywords = (str: string): string[] => {
      const stopWords = ['the', 'and', 'with', 'for', 'inch', 'year', 'from', 'that', 'this', 'have'];
      const keywords = str.toLowerCase().split(/\s+/)
        .filter(word => word.length > 3) // Only meaningful words
        .filter(word => !stopWords.includes(word));
      return keywords;
    };

    const proposalKeywords = extractKeywords(normalizedProposal);
    const rfpKeywords = extractKeywords(normalizedRfp);

    // If RFP has very few keywords (e.g., "laptop"), use relaxed matching
    if (rfpKeywords.length <= 2) {
      // For generic RFP items, just check if any RFP keyword appears in proposal
      return rfpKeywords.some(rfpWord =>
        proposalKeywords.some(proposalWord =>
          proposalWord.includes(rfpWord) || rfpWord.includes(proposalWord)
        )
      );
    }

    // For detailed RFP items, require at least one significant keyword match
    const hasCommonKeyword = proposalKeywords.some(pk =>
      rfpKeywords.some(rk => pk.includes(rk) || rk.includes(pk))
    );

    if (!hasCommonKeyword) return false;

    // Calculate word overlap percentage with relaxed threshold
    const commonWords = proposalKeywords.filter(word =>
      rfpKeywords.some(rfpWord => word.includes(rfpWord) || rfpWord.includes(word))
    );

    const overlapPercentage = commonWords.length / Math.max(proposalKeywords.length, rfpKeywords.length);

    // Relaxed threshold: 20% overlap is sufficient if we have at least one common keyword
    return overlapPercentage >= 0.2;
  }

  /**
   * Check for critical RFP compliance failures that should DISQUALIFY proposals
   * Returns: {disqualified: boolean, failures: string[]}
   */
  private checkCriticalFailures(rfp: any, extractedData: any): {disqualified: boolean, failures: string[]} {
    const failures = [];
    let disqualified = false;

    // CRITICAL CHECK 1: Product Category Match
    // If vendor quotes completely wrong product types (furniture vs electronics), DISQUALIFY
    const requiredItemsQuoted = rfp.items.filter((rfpItem: any) =>
      extractedData.items.some((proposalItem: any) =>
        this.itemsMatch(proposalItem.name, rfpItem.name)
      )
    );

    const itemsComplianceRate = requiredItemsQuoted.length / rfp.items.length;

    if (itemsComplianceRate === 0) {
      failures.push('DISQUALIFIED: No RFP items quoted - vendor provided completely different products');
      disqualified = true;
    } else if (itemsComplianceRate < 0.3) {
      // Less than 30% items quoted = non-viable proposal
      failures.push(`DISQUALIFIED: Only ${Math.round(itemsComplianceRate * 100)}% of required items quoted (minimum 30% required)`);
      disqualified = true;
    } else if (itemsComplianceRate < 0.5) {
      // 30-50% quoted = severe penalty but not auto-disqualified
      failures.push(`Insufficient coverage: Only ${Math.round(itemsComplianceRate * 100)}% of required items quoted`);
    }

    // CRITICAL CHECK 2: Pricing Information
    // Proposal without pricing is worthless
    const itemsWithPrices = extractedData.items.filter((item: any) => item.unitPrice > 0);
    if (itemsWithPrices.length === 0 && extractedData.totalPrice === 0) {
      failures.push('DISQUALIFIED: No pricing information provided');
      disqualified = true;
    }

    // CRITICAL CHECK 3: Warranty Compliance (if explicitly required)
    if (rfp.warrantyRequiredMonths) {
      if (extractedData.warrantyMonths === 0) {
        failures.push('No warranty information provided (required)');
      } else if (extractedData.warrantyMonths < rfp.warrantyRequiredMonths) {
        failures.push(`Warranty (${extractedData.warrantyMonths}mo) below requirement (${rfp.warrantyRequiredMonths}mo)`);
      }
    }

    // CRITICAL CHECK 4: Budget Compliance (if strictly enforced)
    if (rfp.budgetTotal && extractedData.totalPrice > rfp.budgetTotal * 1.2) {
      // More than 20% over budget = major issue
      const overage = ((extractedData.totalPrice - rfp.budgetTotal) / rfp.budgetTotal * 100).toFixed(0);
      failures.push(`Significantly over budget: +${overage}% (${extractedData.totalPrice} vs ${rfp.budgetTotal})`);
    }

    return { disqualified, failures };
  }
}

export default new ProposalAnalysisService();

