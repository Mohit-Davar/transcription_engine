import sql from '@/config/database';

export const getChannels = async () => {
    return await sql`
        SELECT id, channel_id, channel_name, channel_url, category, description, priority 
        FROM youtube_channels 
        WHERE is_active = true
    `;
};

export const getVideos = async (limit: number = 50, offset: number = 0) => {
    return await sql`
        SELECT id, video_id, title, published_at, duration, thumbnail_url, view_count, transcript_id, status, is_technical 
        FROM youtube_videos 
        ORDER BY published_at DESC 
        LIMIT ${limit}
        OFFSET ${offset}
    `;
};

// Placeholder for ingestion related DB updates if needed
export const createIngestionRequest = async (data: any) => {
    // Logic to store ingestion request in DB if desired
    return { success: true };
};
