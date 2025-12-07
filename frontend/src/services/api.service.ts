import axios from 'axios';
import type { CreateRfpRequest, CreateRfpResponse } from '../types/rfp.types';
import type { CreateVendorRequest, UpdateVendorRequest, VendorResponse, VendorsResponse } from '../types/vendor.types';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 1200000, // 2 minutes for AI processing
});

// Request interceptor for logging
apiClient.interceptors.request.use(
  (config) => {
    console.log(`API Request: ${config.method?.toUpperCase()} ${config.url}`);
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
apiClient.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    console.error('API Error:', error.response?.data || error.message);
    return Promise.reject(error);
  }
);

export const rfpApi = {
  /**
   * Create RFP from natural language input
   */
  createRfp: async (data: CreateRfpRequest): Promise<CreateRfpResponse> => {
    const response = await apiClient.post<CreateRfpResponse>('/rfp/create', data);
    return response.data;
  },

  /**
   * Get RFP by ID
   */
  getRfpById: async (id: string) => {
    const response = await apiClient.get(`/rfp/${id}`);
    return response.data;
  },

  /**
   * Get all RFPs
   */
  getAllRfps: async (status?: string) => {
    const params = status ? { status } : {};
    const response = await apiClient.get('/rfp', { params });
    return response.data;
  },

  /**
   * Update RFP status
   */
  updateRfpStatus: async (id: string, status: string) => {
    const response = await apiClient.patch(`/rfp/${id}/status`, { status });
    return response.data;
  },

  /**
   * Delete RFP
   */
  deleteRfp: async (id: string) => {
    const response = await apiClient.delete(`/rfp/${id}`);
    return response.data;
  },

  /**
   * Send RFP to vendors
   */
  sendRfpToVendors: async (id: string, vendorIds: string[]) => {
    const response = await apiClient.post(`/rfp/${id}/send`, { vendorIds });
    return response.data;
  },

  /**
   * Update RFP email body
   */
  updateRfpEmail: async (id: string, emailBody: string) => {
    const response = await apiClient.patch(`/rfp/${id}/email`, { emailBody });
    return response.data;
  },
};

export const vendorApi = {
  /**
   * Create vendor
   */
  createVendor: async (data: CreateVendorRequest): Promise<VendorResponse> => {
    const response = await apiClient.post<VendorResponse>('/vendor', data);
    return response.data;
  },

  /**
   * Get all vendors
   */
  getAllVendors: async (search?: string): Promise<VendorsResponse> => {
    const params = search ? { search } : {};
    const response = await apiClient.get<VendorsResponse>('/vendor', { params });
    return response.data;
  },

  /**
   * Get vendor by ID
   */
  getVendorById: async (id: string) => {
    const response = await apiClient.get(`/vendor/${id}`);
    return response.data;
  },

  /**
   * Update vendor
   */
  updateVendor: async (id: string, data: UpdateVendorRequest): Promise<VendorResponse> => {
    const response = await apiClient.put<VendorResponse>(`/vendor/${id}`, data);
    return response.data;
  },

  /**
   * Delete vendor
   */
  deleteVendor: async (id: string) => {
    const response = await apiClient.delete(`/vendor/${id}`);
    return response.data;
  },

  /**
   * Get vendor statistics
   */
  getStats: async () => {
    const response = await apiClient.get('/vendor/stats');
    return response.data;
  },
};

export const proposalApi = {
  /**
   * Get all proposals for an RFP
   */
  getProposalsByRfpId: async (rfpId: string) => {
    const response = await apiClient.get(`/proposal/rfp/${rfpId}`);
    return response.data;
  },

  /**
   * Get single proposal by ID
   */
  getProposalById: async (id: string) => {
    const response = await apiClient.get(`/proposal/${id}`);
    return response.data;
  },

  /**
   * Manually trigger analysis for a proposal
   */
  analyzeProposal: async (id: string) => {
    const response = await apiClient.post(`/proposal/${id}/analyze`);
    return response.data;
  },
};

export default apiClient;
