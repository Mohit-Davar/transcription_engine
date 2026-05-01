/**
 * @swagger
 * components:
 *   schemas:
 *     ErrorResponse:
 *       type: object
 *       properties:
 *         error:
 *           type: string
 *           description: Error message detail
 *       example:
 *         error: "An unexpected error occurred"
 *
 *     SuccessResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *       example:
 *         success: true
 *
 *     YoutubeChannel:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           format: uuid
 *           description: Internal UUID from database
 *         channel_id:
 *           type: string
 *           description: YouTube's unique channel identifier
 *         name:
 *           type: string
 *           description: Display name of the channel
 *         url:
 *           type: string
 *           description: Full URL to the channel
 *         category:
 *           type: string
 *           description: Category of the channel
 *         description:
 *           type: string
 *           description: Description of the channel
 *         priority:
 *           type: integer
 *           description: Ingestion priority (1-5)
 *
 *     YoutubeVideo:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           format: uuid
 *           description: Internal UUID from database
 *         video_id:
 *           type: string
 *           description: YouTube's unique video identifier
 *         title:
 *           type: string
 *           description: Title of the video
 *         published:
 *           type: string
 *           format: date-time
 *           description: Date video was published
 *         duration:
 *           type: integer
 *           description: Duration in seconds
 *         thumbnail_url:
 *           type: string
 *           description: Thumbnail URL of the video
 *         view_count:
 *           type: integer
 *           description: Number of views on the video
 *         transcript_id:
 *           type: string
 *           format: uuid
 *           description: Linked transcript ID if available
 *         status:
 *           type: string
 *           description: Processing status (pending, processing, completed)
 *         is_technical:
 *           type: boolean
 *           description: Whether the video content is technical
 *
 *     Speaker:
 *       type: object
 *       properties:
 *         name:
 *           type: string
 *           description: Speaker name as extracted from transcripts
 *
 *     Transcript:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           format: uuid
 *         title:
 *           type: string
 *           description: Title of the transcript
 *         date:
 *           type: string
 *           format: date
 *           description: Date of the event
 *         speakers:
 *           type: array
 *           items:
 *             type: string
 *         summary:
 *           type: string
 *           description: Summary of the transcript
 *         conference:
 *           type: string
 *           description: Name of the conference
 *         channel:
 *           type: string
 *           description: Name of the source YouTube channel
 *
 *     SearchMatch:
 *       type: object
 *       properties:
 *         transcriptId:
 *           type: string
 *           format: uuid
 *         text:
 *           type: string
 *           description: Snippet or title containing the match
 *         score:
 *           type: number
 *         start:
 *           type: number
 *         end:
 *           type: number
 *
 *   responses:
 *     SuccessResponse:
 *       description: Successful operation
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/SuccessResponse'
 *
 *     ErrorResponse:
 *       description: Error operation
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ErrorResponse'
 */
