import axios, { AxiosError } from 'axios';
import { OllamaRequest, OllamaResponse, OllamaError } from '../types/ollama.types';

class OllamaService {
  private baseUrl: string;
  private model: string;

  constructor() {
    this.baseUrl = process.env.OLLAMA_BASE_URL || 'http://127.0.0.1:11434';
    this.model = process.env.OLLAMA_MODEL || 'deepseek-r1:8b ';
  }

  /**
   * Generate a response from Ollama with JSON format
   * @param prompt - The prompt to send to the LLM
   * @param systemPrompt - Optional system prompt for context
   * @param temperature - Optional temperature (0-1, default 0.7)
   * @returns Parsed JSON response from the model
   */
  async generateJSON<T = any>(
    prompt: string,
    systemPrompt?: string,
    temperature: number = 0.7
  ): Promise<T> {
    try {
      // Combine system prompt with user prompt if provided
      const fullPrompt = systemPrompt
        ? `${systemPrompt}\n\n${prompt}\n\nIMPORTANT: Respond ONLY with valid JSON, no additional text.`
        : `${prompt}\n\nIMPORTANT: Respond ONLY with valid JSON, no additional text.`;

      const requestBody: OllamaRequest = {
        model: this.model,
        prompt: fullPrompt,
        stream: false,
        format: 'json',
        options: {
          temperature,
          top_p: 0.9,
        }
      };

      const response = await axios.post<OllamaResponse>(
        `${this.baseUrl}/api/generate`,
        requestBody,
        {
          headers: {
            'Content-Type': 'application/json',
          },
          timeout: 1200000, // 2 minutes timeout for large responses
        }
      );

      if (!response.data || !response.data.response) {
        throw new Error('Invalid response from Ollama');
      }

      // Parse the JSON response
      const jsonResponse = JSON.parse(response.data.response);
      return jsonResponse as T;

    } catch (error) {
      if (axios.isAxiosError(error)) {
        const axiosError = error as AxiosError<OllamaError>;
        if (axiosError.response?.data?.error) {
          throw new Error(`Ollama Error: ${axiosError.response.data.error}`);
        }
        if (axiosError.code === 'ECONNREFUSED') {
          throw new Error(`Cannot connect to Ollama at ${this.baseUrl}. Make sure Ollama is running.`);
        }
      }

      if (error instanceof SyntaxError) {
        throw new Error('Ollama returned invalid JSON. Try adjusting the prompt or temperature.');
      }

      throw error;
    }
  }

  /**
   * Generate a plain text response from Ollama
   * @param prompt - The prompt to send to the LLM
   * @param systemPrompt - Optional system prompt for context
   * @param temperature - Optional temperature (0-1, default 0.7)
   * @returns Plain text response from the model
   */
  async generateText(
    prompt: string,
    systemPrompt?: string,
    temperature: number = 0.7
  ): Promise<string> {
    try {
      const fullPrompt = systemPrompt
        ? `${systemPrompt}\n\n${prompt}`
        : prompt;

      const requestBody: OllamaRequest = {
        model: this.model,
        prompt: fullPrompt,
        stream: false,
        options: {
          temperature,
          top_p: 0.9,
        }
      };

      const response = await axios.post<OllamaResponse>(
        `${this.baseUrl}/api/generate`,
        requestBody,
        {
          headers: {
            'Content-Type': 'application/json',
          },
          timeout: 1200000,
        }
      );

      if (!response.data || !response.data.response) {
        throw new Error('Invalid response from Ollama');
      }

      return response.data.response;

    } catch (error) {
      if (axios.isAxiosError(error)) {
        const axiosError = error as AxiosError<OllamaError>;
        if (axiosError.response?.data?.error) {
          throw new Error(`Ollama Error: ${axiosError.response.data.error}`);
        }
        if (axiosError.code === 'ECONNREFUSED') {
          throw new Error(`Cannot connect to Ollama at ${this.baseUrl}. Make sure Ollama is running.`);
        }
      }

      throw error;
    }
  }

  /**
   * Check if Ollama is running and accessible
   * @returns boolean indicating if Ollama is available
   */
  async healthCheck(): Promise<boolean> {
    try {
      await axios.get(`${this.baseUrl}/api/tags`, { timeout: 5000 });
      return true;
    } catch (error) {
      return false;
    }
  }

  /**
   * Get the current model being used
   * @returns Current model name
   */
  getModel(): string {
    return this.model;
  }

  /**
   * Set a different model to use
   * @param model - Model name
   */
  setModel(model: string): void {
    this.model = model;
  }
}

// Export singleton instance
export default new OllamaService();

