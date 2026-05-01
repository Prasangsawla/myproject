import axios, { AxiosInstance } from 'axios';

const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:8000/api';

class ApiService {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: API_BASE,
      headers: { 'Content-Type': 'application/json' },
      timeout: 30000,
    });

    // Request interceptor — attach auth token when available
    this.client.interceptors.request.use(config => {
      const token = localStorage.getItem('auth_token');
      if (token) config.headers.Authorization = `Bearer ${token}`;
      return config;
    });

    // Response interceptor — global error handling
    this.client.interceptors.response.use(
      response => response,
      error => {
        if (error.response?.status === 401) {
          localStorage.removeItem('auth_token');
          window.location.href = '/login';
        }
        return Promise.reject(error);
      }
    );
  }

  // ── HCP ────────────────────────────────────────────────
  async getHCPs() {
    const res = await this.client.get('/hcp');
    return res.data;
  }

  async getHCP(id: number) {
    const res = await this.client.get(`/hcp/${id}`);
    return res.data;
  }

  async searchHCPs(query: string) {
    const res = await this.client.get(`/hcp/search/${encodeURIComponent(query)}`);
    return res.data;
  }

  async createHCP(data: Record<string, unknown>) {
    const res = await this.client.post('/hcp', data);
    return res.data;
  }

  // ── Interactions ────────────────────────────────────────
  async getInteractions(hcpId?: number) {
    const params = hcpId ? { hcp_id: hcpId } : {};
    const res = await this.client.get('/interactions', { params });
    return res.data;
  }

  async createInteraction(data: Record<string, unknown>) {
    const res = await this.client.post('/interactions', data);
    return res.data;
  }

  async updateInteraction(id: number, data: Record<string, unknown>) {
    const res = await this.client.put(`/interactions/${id}`, data);
    return res.data;
  }

  async deleteInteraction(id: number) {
    const res = await this.client.delete(`/interactions/${id}`);
    return res.data;
  }

  // ── AI Chat ─────────────────────────────────────────────
  async sendChatMessage(messages: { role: string; content: string }[], hcpId?: number) {
    const res = await this.client.post('/chat/message', { messages, hcp_id: hcpId });
    return res.data;
  }

  async generateSummary(notes: string, hcpName?: string) {
    const res = await this.client.post('/chat/generate-summary', null, {
      params: { notes, hcp_name: hcpName || '' }
    });
    return res.data;
  }
}

export const apiService = new ApiService();
export default apiService;
