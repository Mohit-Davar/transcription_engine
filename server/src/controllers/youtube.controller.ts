import type { Request, Response } from 'express';
import * as YoutubeModel from '@/models/youtube.model';
import { asyncHandler } from '@/utils/asyncHandler';
import { successResponse, collectionResponse } from '@/utils/jsonApi';

/**
 * @swagger
 * /v1/youtube/channels:
 *   get:
 *     tags: [Youtube]
 *     summary: List monitored channels
 *     responses:
 *       200:
 *         description: Successfully retrieved channels (JSON:API)
 *       500:
 *         $ref: '#/components/responses/ErrorResponse'
 */
export const listChannels = asyncHandler(async (req: Request, res: Response) => {
    const results = await YoutubeModel.getChannels();
    res.json(collectionResponse(results, 'youtube-channels'));
});

/**
 * @swagger
 * /v1/youtube/videos:
 *   get:
 *     tags: [Youtube]
 *     summary: List indexed videos
 *     responses:
 *       200:
 *         description: Successfully retrieved videos (JSON:API)
 *       500:
 *         $ref: '#/components/responses/ErrorResponse'
 */
export const listVideos = asyncHandler(async (req: Request, res: Response) => {
    const { limit, offset } = req.query as any;
    const results = await YoutubeModel.getVideos(limit, offset);
    res.json(collectionResponse(results, 'youtube-videos', { limit, offset }));
});

/**
 * @swagger
 * /v1/youtube/ingest/video:
 *   post:
 *     tags: [Ingestion]
 *     summary: Submit video for ingestion
 *     responses:
 *       200:
 *         description: Successfully submitted (JSON:API)
 *       400:
 *         $ref: '#/components/responses/ErrorResponse'
 *       500:
 *         $ref: '#/components/responses/ErrorResponse'
 */
export const ingestVideo = asyncHandler(async (req: Request, res: Response) => {
    const { url } = req.body;
    console.log('Ingest video requested:', url);
    // Proxy logic or background job trigger would go here
    res.json(successResponse({ success: true, url }, 'ingestion-tasks'));
});

/**
 * @swagger
 * /v1/youtube/ingest/scan:
 *   post:
 *     tags: [Ingestion]
 *     summary: Trigger channel scan
 *     responses:
 *       200:
 *         description: Successfully triggered (JSON:API)
 *       400:
 *         $ref: '#/components/responses/ErrorResponse'
 *       500:
 *         $ref: '#/components/responses/ErrorResponse'
 */
export const triggerScan = asyncHandler(async (req: Request, res: Response) => {
    const { channelId } = req.body;
    console.log('Channel scan requested:', channelId);
    res.json(successResponse({ success: true, channelId }, 'scan-tasks'));
});
