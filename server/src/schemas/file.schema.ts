import { z } from 'zod';
import { idParamSchema } from '@/schemas/shared.schema';

export const downloadTranscriptSchema = z.object({
    params: idParamSchema.shape.params.extend({
        format: z.enum(['txt', 'md', 'json'])
    })
});
