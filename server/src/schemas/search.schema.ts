import { z } from 'zod';
import { paginationSchema } from '@/schemas/shared.schema';

export const keywordSearchSchema = z.object({
    query: z.object({
        ...paginationSchema,
        q: z.string().min(1)
    })
});

export const semanticSearchSchema = z.object({
    body: z.object({
        query: z.string().min(3),
        limit: z.number().optional().default(5)
    })
});
