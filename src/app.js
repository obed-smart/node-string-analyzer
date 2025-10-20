import express from 'express';
import stringRoutes from './routes/string.route.js';
const app = express();

app.use(express.json());

app.get('/health', (req, res) => {
  res.json({
    message: 'String Analyzer API',
    status: 'running',
  });
});

app.use('/', stringRoutes);

export default app;
