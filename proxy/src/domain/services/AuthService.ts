import {AxiosInstance} from 'axios';
import {ServiceConfig} from '../../types';

export class AuthService {
    private config: ServiceConfig;
    private axiosInstance: AxiosInstance;

    constructor(config: ServiceConfig, axiosInstance: AxiosInstance, private rsaClient: AxiosInstance) {
        this.config = config;
        this.axiosInstance = axiosInstance;
    }

    async login(): Promise<string | undefined> {
        const {url, username, password, salesOfficeId} = this.config.rahkaran;

        const {data} = await this.axiosInstance.get(`${url}/DSD/API/system.svc/session`);
        if (!data || !((typeof data.id === 'string' && data.id.length > 0) || Number.isSafeInteger(data.id)) ||
            typeof data.rsa?.M !== 'string' || !/^[a-f\d]+$/i.test(data.rsa.M) ||
            typeof data.rsa.E !== 'string' || !/^[a-f\d]+$/i.test(data.rsa.E)) {
            throw new Error('Invalid ERP session challenge');
        }
        const sessionId = data.id;

        const encryptedPassword = await this.encryptPassword(
            sessionId + "**" + password,
            data.rsa.M,
            data.rsa.E);

        const response = await this.axiosInstance.post(
            `${url}/DSD/API/system.svc/newLogin`,
            {
                username,
                password: encryptedPassword,
                salesOfficeId,
                sessionId,
            }
        );

        return response.headers['set-cookie']?.map(cookie => cookie.split(';', 1)[0]).join('; ');
    }

    private async encryptPassword(password: string, m: string, e: string): Promise<string> {
        const {url} = this.config.rsa;

        const {data} = await this.rsaClient.get<string>(`${url}/encrypt`, {params: {password, m, e}, responseType: 'text'});

        if (typeof data !== 'string' || !/^(?:[a-f\d]{2})+$/i.test(data)) throw new Error('Invalid RSA helper response');
        return data;
    }
}
