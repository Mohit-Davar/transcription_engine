import { Router } from 'express';
import { handleKeywordSearch, handleSemanticSearch } from '@/controllers/search.controller';
import { validate } from '@/middleware/validate';
import { keywordSearchSchema, semanticSearchSchema } from '@/schemas/search.schema';

const router = Router();

router.get('/', validate(keywordSearchSchema), handleKeywordSearch);
router.post('/semantic', validate(semanticSearchSchema), handleSemanticSearch);

export default router;
