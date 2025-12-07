export interface Vendor {
  _id: string;
  name: string;
  email: string;
  contactName?: string;
  phone?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateVendorRequest {
  name: string;
  email: string;
  contactName?: string;
  phone?: string;
}

export interface UpdateVendorRequest {
  name?: string;
  email?: string;
  contactName?: string;
  phone?: string;
}

export interface VendorResponse {
  success: boolean;
  data: Vendor;
  message: string;
}

export interface VendorsResponse {
  success: boolean;
  data: Vendor[];
  count: number;
}
