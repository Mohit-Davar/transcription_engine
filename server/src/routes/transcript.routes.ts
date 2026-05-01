import { Router } from 'express';
import { listTranscripts, getTranscript, getTranscriptText } from '@/controllers/transcript.controller';
import { validate } from '@/middleware/validate';
import { listTranscriptsSchema, getTranscriptSchema, getTranscriptTextSchema } from '@/schemas/transcript.schema';

const router = Router();

router.get('/', validate(listTranscriptsSchema), listTranscripts);
router.get('/:id', validate(getTranscriptSchema), getTranscript);
router.get('/:id/text', validate(getTranscriptTextSchema), getTranscriptText);

export default router;
