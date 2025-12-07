export interface ProposalItem {
  rfpItemId?: string;
  name: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}

export interface Proposal {
  _id: string;
  rfpId: string;
  vendorId: string;
  rawResponse?: string;
  items: ProposalItem[];
  totalPrice?: number;
  deliveryDays?: number;
  paymentTerms?: string;
  warrantyMonths?: number;
  aiScore?: number;
  pros: string[];
  cons: string[];
  recommendation?: string;
  processingStatus: 'received' | 'processing' | 'analyzed';
  createdAt: string;
  updatedAt: string;
}

export interface ProposalWithVendor extends Proposal {
  vendor: {
    _id: string;
    name: string;
    email: string;
    contactName?: string;
  };
}

export interface RfpWithProposals {
  rfp: any;
  proposals: ProposalWithVendor[];
  vendorsSent: number;
  vendorsResponded: number;
}
