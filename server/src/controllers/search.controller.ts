import type { Request, Response } from 'express';
import * as SearchModel from '@/models/search.model';
import { asyncHandler } from '@/utils/asyncHandler';
import { successResponse, collectionResponse } from '@/utils/jsonApi';

/**
 * @swagger
 * /v1/search:
 *   get:
 *     tags: [Search]
 *     summary: Keyword search
 *     responses:
 *       200:
 *         description: Search results (JSON:API)
 *       400:
 *         $ref: '#/components/responses/ErrorResponse'
 *       500:
 *         $ref: '#/components/responses/ErrorResponse'
 */
export const handleKeywordSearch = asyncHandler(async (req: Request, res: Response) => {
    const { q, limit, offset } = req.query as any;
    const results = await SearchModel.keywordSearch(q);
    res.json(collectionResponse(results, 'search-results', { q, limit, offset }));
});

/**
 * @swagger
 * /v1/search/semantic:
 *   post:
 *     tags: [Search]
 *     summary: Semantic vector search
 *     responses:
 *       200:
 *         description: Semantic results (JSON:API)
 *       400:
 *         $ref: '#/components/responses/ErrorResponse'
 *       500:
 *         $ref: '#/components/responses/ErrorResponse'
 */
export const handleSemanticSearch = asyncHandler(async (req: Request, res: Response) => {
    const { query, limit } = req.body;
    const results = await SearchModel.semanticSearch(query, limit);
    res.json(successResponse({ query, results }, 'semantic-search-results'));
});
