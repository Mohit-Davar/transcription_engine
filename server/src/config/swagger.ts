import swaggerJsDoc from 'swagger-jsdoc';
import path from 'path';
import { ENV } from '@/config/env';

const options: swaggerJsDoc.Options = {
    definition: {
        openapi: '3.0.3',
        info: {
            title: 'Genesis-KB API',
            version: '1.0.0',
            description:
                'Genesis-KB API exposes Bitcoin knowledge for builders and researchers from conference videos.',
        },
        servers: [
            {
                url:
                    ENV.NODE_ENV === 'production'
                        ? 'https://domain.com'
                        : `http://localhost:${ENV.PORT}`,
            },
        ]
    },
    apis: [
        path.join(__dirname, '../routes/*.ts'),
        path.join(__dirname, '../controllers/*.ts'),
        path.join(__dirname, '../docs/*.ts'),
    ],
};

export const swaggerDocs = swaggerJsDoc(options);
