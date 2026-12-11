import { Request, Response } from 'express';
import { ProxyService } from '../../domain/services/ProxyService';
import { AxiosHttpClient } from '../../infrastructure/http/AxiosHttpClient';
import { AuthService } from '../../domain/services/AuthService';
import config from '../../infrastructure/config/config';

export class ProxyController {
  private proxyService: ProxyService;

  constructor() {
    const httpClient = new AxiosHttpClient(config.rahkaran.url);
    const authService = new AuthService(config, httpClient.getInstance(), new AxiosHttpClient(config.rsa.url).getInstance());
    this.proxyService = new ProxyService(httpClient, authService);
  }

  async handle(req: Request, res: Response): Promise<void> {
    const { method, body } = req;
    const headers: Record<string,string> = {};
    for (const key of ['accept','content-type','accept-language']) {
      const value = req.get(key);
      if (value) headers[key] = value;
    }
    const url = config.rahkaran.url + req.url;

    try {
      const response = await this.proxyService.proxyRequest({ url, method, headers, data: body });
      res.status(response.status).json(response.data);
    } catch {
      res.status(500).json({ error: 'Upstream request failed' });
    }
  }
}
