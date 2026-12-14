import express from 'express';
import { pinoHttp } from 'pino-http';
import { logger } from './config/logger.js';
import routes from './routes/index.js';

const app = express();
app.use(pinoHttp({ logger }));
app.use(express.json());

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));
app.use('/api', routes);

app.use((req, res) => res.status(404).json({ error: 'Not found' }));
app.use((err, req, res, next) => {
  req.log.error(err);
  const status = err.status || 500;
  res.status(status).json({ error: status === 500 ? 'Server error' : 'Bad request' });
});

export default app;