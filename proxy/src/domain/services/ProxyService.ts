import type { HttpClient, AuthService, HttpRequest, HttpResponse } from '../../types';
import logger from '../../logger';

export class ProxyService {
  private refresh?: Promise<void>;
  private generation = 0;
  constructor(private httpClient: HttpClient, private authService: AuthService) {}

  private refreshSession(): Promise<void> {
    if (!this.refresh) {
      this.httpClient.setCookie('');
      this.refresh = this.authService.login().then(cookie => {
        if (!cookie) throw new Error('No ERP session cookie');
        this.httpClient.setCookie(cookie);
        this.generation++;
      }).finally(() => { this.refresh = undefined; });
    }
    return this.refresh;
  }

  async proxyRequest(request: HttpRequest): Promise<HttpResponse> {
    let refreshed = false;
    let retries = 0;
    for (;;) {
      if (this.refresh) await this.refresh;
      const generation = this.generation;
      try {
        return await this.httpClient.request(request);
      } catch (error: unknown) {
        const failure = error as {response?: {status?: number}; code?: string} | null;
        const status = failure?.response?.status;
        if (status === 403 && !refreshed) {
          refreshed = true;
          if (generation === this.generation) await this.refreshSession();
          continue;
        }
        const transient = [502, 503, 504].includes(status ?? 0) || ['ECONNRESET','ETIMEDOUT','ECONNABORTED'].includes(failure?.code ?? '');
        if (!transient || !['GET','HEAD'].includes(request.method.toUpperCase()) || retries >= 2) throw error;
        const delayMs = 100 * 2 ** retries++ + Math.floor(Math.random() * 50);
        logger.info('upstream_retry', {status, delayMs});
        await new Promise(resolve => setTimeout(resolve, delayMs));
      }
    }
  }
}
