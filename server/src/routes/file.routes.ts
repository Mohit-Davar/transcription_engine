import { Router } from 'express';
import { downloadTranscript } from '@/controllers/file.controller';
import { validate } from '@/middleware/validate';
import { downloadTranscriptSchema } from '@/schemas/file.schema';

const router = Router();

router.get('/transcripts/:id/download/:format', validate(downloadTranscriptSchema), downloadTranscript);

export default router;
