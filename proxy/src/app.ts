import express from 'express';
import { ProxyController } from './presentation/controllers/ProxyController';
import logger from './logger';


const app = express();
app.use(express.json());
app.use((req, res, next) => {
    const start = Date.now();
    res.once('finish', () => logger.info('request_complete', {method:req.method, status:res.statusCode, durationMs:Date.now()-start}));

    next();
});

const proxyController = new ProxyController();

app.all(/.*/, (req, res) => proxyController.handle(req, res));

export { app };
