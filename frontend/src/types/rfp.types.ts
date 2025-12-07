export interface RfpItem {
  _id?: string;
  name: string;
  quantity: number;
  specs: Record<string, any>;
}

export interface Rfp {
  _id: string;
  userInput: string;
  title: string;
  description?: string;
  items: RfpItem[];
  budgetTotal?: number;
  deliveryDeadline?: string;
  paymentTerms?: string;
  warrantyRequiredMonths?: number;
  emailBody?: string;
  status: 'processing' | 'ready' | 'sent' | 'closed';
  createdAt: string;
  updatedAt: string;
}

export interface CreateRfpRequest {
  userInput: string;
}

export interface CreateRfpResponse {
  success: boolean;
  data: Rfp;
  message: string;
}

export interface ApiError {
  success: false;
  message: string;
}
