import { z } from 'zod';

export const paginationSchema = {
    limit: z.string().optional().transform(v => parseInt(v || '50')).pipe(z.number().min(1).max(100)),
    offset: z.string().optional().transform(v => parseInt(v || '0')).pipe(z.number().min(0)),
};

export const idParamSchema = z.object({
    params: z.object({
        id: z.uuid().or(z.string())
    })
});
