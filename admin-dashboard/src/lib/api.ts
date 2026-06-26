const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

class ApiClient {
  private baseURL: string;
  private token: string | null = null;

  constructor(baseURL: string) {
    this.baseURL = baseURL;
    if (typeof window !== 'undefined') {
      this.token = localStorage.getItem('token');
    }
  }

  setToken(token: string) {
    this.token = token;
    if (typeof window !== 'undefined') {
      localStorage.setItem('token', token);
    }
  }

  clearToken() {
    this.token = null;
    if (typeof window !== 'undefined') {
      localStorage.removeItem('token');
    }
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.baseURL}${endpoint}`;
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    // Always try to get the latest token from localStorage
    let currentToken = this.token;
    if (typeof window !== 'undefined') {
      const localToken = localStorage.getItem('token');
      if (localToken) currentToken = localToken;
    }

    if (currentToken) {
      headers.Authorization = `Bearer ${currentToken}`;
    }

    const response = await fetch(url, {
      ...options,
      headers,
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Request failed' }));
      throw new Error(error.message || `HTTP ${response.status}`);
    }

    return response.json();
  }

  // Auth endpoints
  async login(email: string, password: string) {
    const response = await this.request<{ token: string; user: any }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    this.setToken(response.token);
    return response;
  }

  async logout() {
    this.clearToken();
  }

  // Dashboard endpoints
  async getDashboard() {
    return this.request<any>('/api/dashboard');
  }

  // Tables endpoints
  async getTables() {
    return this.request<any[]>('/api/tables');
  }

  async createTable(data: any) {
    return this.request<any>('/api/tables', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateTable(id: string, data: any) {
    return this.request<any>(`/api/tables/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteTable(id: string) {
    return this.request<void>(`/api/tables/${id}`, {
      method: 'DELETE',
    });
  }

  async generateQRCode(id: string) {
    const response = await fetch(`${this.baseURL}/api/tables/${id}/qr`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        ...(this.token ? { Authorization: `Bearer ${this.token}` } : {}),
      },
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Request failed' }));
      throw new Error(error.message || `HTTP ${response.status}`);
    }

    const qrCode = await response.text();
    return { qrCode };
  }

  // Products endpoints
  async getProducts() {
    return this.request<any[]>('/api/products');
  }

  async createProduct(data: any) {
    return this.request<any>('/api/products', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateProduct(id: string, data: any) {
    return this.request<any>(`/api/products/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteProduct(id: string) {
    return this.request<void>(`/api/products/${id}`, {
      method: 'DELETE',
    });
  }

  // Orders endpoints
  async getOrders() {
    return this.request<any[]>('/api/orders');
  }

  async updateOrderStatus(id: string, status: string) {
    return this.request<any>(`/api/orders/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  }

  async confirmOrder(id: string) {
    return this.request<any>(`/api/orders/${id}/confirm`, {
      method: 'PATCH',
    });
  }

  async startPreparing(id: string) {
    return this.request<any>(`/api/orders/${id}/start-preparing`, {
      method: 'PATCH',
    });
  }

  async markReady(id: string) {
    return this.request<any>(`/api/orders/${id}/mark-ready`, {
      method: 'PATCH',
    });
  }

  async completeOrder(id: string) {
    return this.request<any>(`/api/orders/${id}/complete`, {
      method: 'PATCH',
    });
  }

  async cancelOrder(id: string) {
    return this.request<any>(`/api/orders/${id}/cancel`, {
      method: 'PATCH',
    });
  }
}

export const apiClient = new ApiClient(API_BASE_URL);

