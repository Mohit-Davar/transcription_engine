import type { Request, Response } from 'express';
import * as TranscriptModel from '@/models/transcript.model';
import { asyncHandler } from '@/utils/asyncHandler';
import { errorResponse } from '@/utils/jsonApi';

/**
 * @swagger
 * /v1/files/transcripts/{id}/download/{format}:
 *   get:
 *     tags: [Files]
 *     summary: Download transcript file
 *     responses:
 *       200:
 *         description: File download
 *       400:
 *         $ref: '#/components/responses/ErrorResponse'
 *       404:
 *         $ref: '#/components/responses/ErrorResponse'
 *       500:
 *         $ref: '#/components/responses/ErrorResponse'
 */
export const downloadTranscript = asyncHandler(async (req: Request, res: Response) => {
    const { id, format } = req.params as { id: string, format: string };
    
    const result = await TranscriptModel.getTranscriptForDownload(id);
    if (!result) {
        return res.status(404).json(errorResponse(404, 'Transcript Not Found', `No transcript found with ID: ${id}`));
    }

    const content = format === 'md' ? result.corrected_text || result.raw_text : JSON.stringify(result);
    
    // Sanitize filename
    const safeTitle = (result.title || 'transcript').replace(/[^a-z0-9]/gi, '_').toLowerCase();
    
    res.setHeader('Content-Type', 'application/octet-stream');
    res.setHeader('Content-Disposition', `attachment; filename="${safeTitle}.${format}"`);
    res.send(content);
});
