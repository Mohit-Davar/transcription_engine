import type { Request, Response, NextFunction } from 'express';
import { ZodError, type ZodObject } from 'zod';
import { validationErrorResponse } from '@/utils/jsonApi';

/**
 * Middleware factory for Zod validation
 * @param schema Zod schema to validate against
 */
export const validate = (schema: ZodObject<any>) => {
    return async (req: Request, res: Response, next: NextFunction) => {
        try {
            const result = await schema.parseAsync({
                body: req.body,
                query: req.query,
                params: req.params,
            });

            // Use Object.defineProperty for all properties to avoid "readonly" assignment errors in Express 5
            if (result.body) {
                Object.defineProperty(req, 'body', {
                    value: result.body,
                    writable: true,
                    configurable: true,
                    enumerable: true
                });
            }
            
            if (result.query) {
                Object.defineProperty(req, 'query', {
                    value: result.query,
                    writable: true,
                    configurable: true,
                    enumerable: true
                });
            }
            
            if (result.params) {
                Object.defineProperty(req, 'params', {
                    value: result.params,
                    writable: true,
                    configurable: true,
                    enumerable: true
                });
            }

            return next();
        } catch (error) {
            if (error instanceof ZodError) {
                return res.status(400).json(validationErrorResponse(error.issues));
            }
            return next(error);
        }
    };
};
