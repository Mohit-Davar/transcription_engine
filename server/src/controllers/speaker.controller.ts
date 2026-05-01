import type { Request, Response } from 'express';
import * as SpeakerModel from '@/models/speaker.model';
import { asyncHandler } from '@/utils/asyncHandler';
import { successResponse, collectionResponse, errorResponse } from '@/utils/jsonApi';

/**
 * @swagger
 * /v1/speakers:
 *   get:
 *     tags: [Speakers]
 *     summary: List speakers
 *     responses:
 *       200:
 *         description: Successfully retrieved speakers list (JSON:API)
 *       500:
 *         $ref: '#/components/responses/ErrorResponse'
 */
export const listSpeakers = asyncHandler(async (req: Request, res: Response) => {
    const results = await SpeakerModel.getSpeakers();
    res.json(collectionResponse(results, 'speakers'));
});

/**
 * @swagger
 * /v1/speakers/{name}:
 *   get:
 *     tags: [Speakers]
 *     summary: Get speaker profile
 *     responses:
 *       200:
 *         description: Speaker profile and their talks (JSON:API)
 *       400:
 *         $ref: '#/components/responses/ErrorResponse'
 *       500:
 *         $ref: '#/components/responses/ErrorResponse'
 */
export const getSpeakerProfile = asyncHandler(async (req: Request, res: Response) => {
    const { name } = req.params as { name: string };
    const talks = await SpeakerModel.getSpeakerTalks(name);
    
    if (!talks || talks.length === 0) {
        return res.status(404).json(errorResponse(404, 'Speaker Not Found', `No talks found for speaker: ${name}`));
    }
    
    res.json(successResponse({ name, talks }, 'speaker-profiles'));
});
