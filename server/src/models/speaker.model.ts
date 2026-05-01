import sql from '@/config/database';

export const getSpeakers = async () => {
    const results = await sql`
        SELECT DISTINCT UNNEST(speakers) as name 
        FROM transcripts 
        WHERE speakers IS NOT NULL
        ORDER BY name
    `;
    return results.map(r => ({ name: r.name }));
};

export const getSpeakerTalks = async (name: string) => {
    return await sql`
        SELECT id, title, summary, speakers, conference, channel_name, event_date 
        FROM transcripts 
        WHERE ${name} = ANY(speakers)
    `;
};
