import express from 'express';
import helmet from 'helmet';
import { sessionMiddleware } from './session.js';
import auth from './routes/auth.js';
import recipes from './routes/recipes.js';
import mealplans from './routes/mealplans.js';
import external from './routes/external.js';
import { notFound, errorHandler } from './middleware/errors.js';

const app = express();

app.set('trust proxy', 1);
app.use(helmet());
app.use(express.json({ limit: '100kb' }));
app.use(sessionMiddleware);

app.use('/api/auth', auth);
app.use('/api/recipes', recipes);
app.use('/api/mealplans', mealplans);
app.use('/api/external', external);

app.use(notFound);
app.use(errorHandler);

export default app;