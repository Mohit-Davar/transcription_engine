import { z } from 'zod';
import { paginationSchema } from '@/schemas/shared.schema';

export const listSpeakersSchema = z.object({
    query: z.object({
        ...paginationSchema
    }).optional()
});

export const getSpeakerProfileSchema = z.object({
    params: z.object({
        name: z.string().min(1)
    })
});
