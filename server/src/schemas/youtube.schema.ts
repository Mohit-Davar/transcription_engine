import { z } from 'zod';
import { paginationSchema } from '@/schemas/shared.schema';

export const listChannelsSchema = z.object({
    query: z.object({
        ...paginationSchema
    }).optional()
});

export const listVideosSchema = z.object({
    query: z.object({
        ...paginationSchema
    }).optional()
});

export const ingestVideoSchema = z.object({
    body: z.object({
        url: z.url()
    })
});

export const triggerScanSchema = z.object({
    body: z.object({
        channelId: z.string()
    })
});
