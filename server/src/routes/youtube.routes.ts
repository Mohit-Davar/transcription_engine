import { Router } from 'express';
import { listChannels, listVideos, ingestVideo, triggerScan } from '@/controllers/youtube.controller';
import { validate } from '@/middleware/validate';
import { listChannelsSchema, listVideosSchema, ingestVideoSchema, triggerScanSchema } from '@/schemas/youtube.schema';

const router = Router();

// GET routes
router.get('/channels', validate(listChannelsSchema), listChannels);
router.get('/videos', validate(listVideosSchema), listVideos);

// Ingestion routes
router.post('/ingest/video', validate(ingestVideoSchema), ingestVideo);
router.post('/ingest/scan', validate(triggerScanSchema), triggerScan);

export default router;
