/**
 * API service for REST endpoints
 */
import axios, { AxiosInstance } from 'axios';
import type {
  CreateRoomRequest,
  CreateRoomResponse,
  Room,
  AutocompleteRequest,
  AutocompleteResponse,
} from '@/types';

class ApiService {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1',
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Request interceptor
    this.client.interceptors.request.use(
      (config) => {
        console.log(`[API] ${config.method?.toUpperCase()} ${config.url}`);
        return config;
      },
      (error) => {
        console.error('[API] Request error:', error);
        return Promise.reject(error);
      }
    );

    // Response interceptor
    this.client.interceptors.response.use(
      (response) => {
        console.log(`[API] Response from ${response.config.url}:`, response.status);
        return response;
      },
      (error) => {
        console.error('[API] Response error:', error.response?.data || error.message);
        return Promise.reject(error);
      }
    );
  }

  /**
   * Create a new room
   */
  async createRoom(data: CreateRoomRequest = {}): Promise<CreateRoomResponse> {
    const response = await this.client.post<CreateRoomResponse>('/rooms', data);
    return response.data;
  }

  /**
   * Get room details
   */
  async getRoom(roomId: string): Promise<Room> {
    const response = await this.client.get<Room>(`/rooms/${roomId}`);
    return response.data;
  }

  /**
   * Get room statistics
   */
  async getRoomStats(roomId: string): Promise<any> {
    const response = await this.client.get(`/rooms/${roomId}/stats`);
    return response.data;
  }

  /**
   * Get autocomplete suggestions
   */
  async getAutocompleteSuggestions(
    request: AutocompleteRequest
  ): Promise<AutocompleteResponse> {
    const response = await this.client.post<AutocompleteResponse>(
      '/autocomplete',
      request
    );
    return response.data;
  }

  /**
   * Health check
   */
  async healthCheck(): Promise<boolean> {
    try {
      const response = await this.client.get('/health');
      return response.status === 200;
    } catch {
      return false;
    }
  }
}

export const apiService = new ApiService();