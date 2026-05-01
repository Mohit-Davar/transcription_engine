import { Router } from 'express';
import transcriptRoutes from '@/routes/transcript.routes';
import youtubeRoutes from '@/routes/youtube.routes';
import speakerRoutes from '@/routes/speaker.routes';
import searchRoutes from '@/routes/search.routes';
import fileRoutes from '@/routes/file.routes';

const router = Router();

router.use('/transcripts', transcriptRoutes);
router.use('/youtube', youtubeRoutes);
router.use('/speakers', speakerRoutes);
router.use('/search', searchRoutes);
router.use('/files', fileRoutes);

export default router;
