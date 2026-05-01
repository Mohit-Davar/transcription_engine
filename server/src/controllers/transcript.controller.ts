import type { Request, Response } from 'express';
import * as TranscriptModel from '@/models/transcript.model';
import { asyncHandler } from '@/utils/asyncHandler';
import { successResponse, collectionResponse, errorResponse } from '@/utils/jsonApi';

/**
 * @swagger
 * /v1/transcripts:
 *   get:
 *     tags: [Transcripts]
 *     summary: List transcripts with advanced filtering and sorting
 *     responses:
 *       200:
 *         description: Structured list of transcripts (JSON:API)
 *       400:
 *         $ref: '#/components/responses/ErrorResponse'
 *       500:
 *         $ref: '#/components/responses/ErrorResponse'
 * */
export const listTranscripts = asyncHandler(async (req: Request, res: Response) => {
    const query = req.query as any;
    const results = await TranscriptModel.getTranscripts(query.limit, query.offset, query);

    res.json(collectionResponse(results, 'transcripts', {
        limit: query.limit,
        offset: query.offset
    }));
});

/**
 * @swagger
 * /v1/transcripts/{id}:
 *   get:
 *     tags: [Transcripts]
 *     summary: Get transcript metadata
 *     responses:
 *       200:
 *         description: Transcript metadata (JSON:API)
 *       404:
 *         $ref: '#/components/responses/ErrorResponse'
 *       500:
 *         $ref: '#/components/responses/ErrorResponse'
 * */
export const getTranscript = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params as { id: string };
    const result = await TranscriptModel.getTranscriptById(id);
    
    if (!result) {
        return res.status(404).json(errorResponse(404, 'Transcript Not Found', `No transcript found with ID: ${id}`));
    }
    
    res.json(successResponse(result, 'transcripts'));
});

/**
 * @swagger
 * /v1/transcripts/{id}/text:
 *   get:
 *     tags: [Transcripts]
 *     summary: Get transcript text content
 *     responses:
 *       200:
 *         description: Transcript text content (JSON:API)
 *       404:
 *         $ref: '#/components/responses/ErrorResponse'
 *       500:
 *         $ref: '#/components/responses/ErrorResponse'
 * */
export const getTranscriptText = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params as { id: string };
    const result = await TranscriptModel.getTranscriptTextById(id);
    
    if (!result) {
        return res.status(404).json(errorResponse(404, 'Transcript Not Found', `No transcript found with ID: ${id}`));
    }
    
    res.json(successResponse(result, 'transcript-texts'));
});
