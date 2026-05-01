import { z } from 'zod';
import { paginationSchema, idParamSchema } from '@/schemas/shared.schema';
import { TranscriptOptionsSchema } from '@/models/transcript.model';

export const listTranscriptsSchema = z.object({
    query: TranscriptOptionsSchema.extend({
        ...paginationSchema,
        // Override fields to handle comma-separated string from URL
        fields: z.string().optional().transform(v => v ? v.split(',').map(f => f.trim()) : undefined),
        // Handle case-insensitive order from URL
        order: z.enum(['ASC', 'DESC', 'asc', 'desc']).optional().transform(v => v?.toUpperCase() as 'ASC' | 'DESC' || 'DESC'),
    })
});

export const getTranscriptSchema = idParamSchema;
export const getTranscriptTextSchema = idParamSchema;
