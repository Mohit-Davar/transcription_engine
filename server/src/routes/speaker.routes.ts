import { Router } from 'express';
import { listSpeakers, getSpeakerProfile } from '@/controllers/speaker.controller';
import { validate } from '@/middleware/validate';
import { listSpeakersSchema, getSpeakerProfileSchema } from '@/schemas/speaker.schema';

const router = Router();

router.get('/', validate(listSpeakersSchema), listSpeakers);
router.get('/:name', validate(getSpeakerProfileSchema), getSpeakerProfile);

export default router;
