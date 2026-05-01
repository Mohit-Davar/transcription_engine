import express, { type NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import swaggerUi from 'swagger-ui-express';

import apiRoutes from '@/routes/api.routes';
import { swaggerDocs } from '@/config/swagger';
import { errorResponse, validationErrorResponse } from '@/utils/jsonApi';

const app = express();

// Middlewares
app.use(cors());
app.use(helmet());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan('dev'));



// Routes
app.use('/v1', apiRoutes);
app.use('/docs', swaggerUi.serve, swaggerUi.setup(swaggerDocs));

app.use((req, res) => {
  res.status(404).json(errorResponse(404, 'Route Not Found', `The requested path ${req.originalUrl} was not found on this server.`));
});

// Global Error Handler
app.use((err: any, _: express.Request, res: express.Response, next: NextFunction) => {
    console.error(err);
    
    if (err.name === 'ZodError') {
        return res.status(400).json(validationErrorResponse(err.issues || err.errors));
    }

    const status = err.status || 500;
    res.status(status).json(errorResponse(
        status,
        err.name || 'Internal Server Error',
        err.message || 'An unexpected error occurred'
    ));
});

export default app;
