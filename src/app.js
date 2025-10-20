import express from 'express';
import stringRoutes from './routes/string.route.js';
const app = express();

app.use(express.json());

app.get('/', (req, res) => {
  res.send('String Analyzer API is running');
});

app.use('/api/v1/strings', stringRoutes);

export default app;
