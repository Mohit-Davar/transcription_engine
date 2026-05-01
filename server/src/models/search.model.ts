import sql from '@/config/database';

export const keywordSearch = async (query: string, limit: number = 20) => {
    return await sql`
        SELECT id as "transcriptId", title as text, 0 as start, 0 as end, 1 as score 
        FROM transcripts 
        WHERE title ILIKE ${'%' + query + '%'} OR raw_text ILIKE ${'%' + query + '%'}
        LIMIT ${limit}
    `;
};

export const semanticSearch = async (query: string, top_k: number = 5) => {
    // Placeholder: In a real app, this would use pgvector or an external search service
    // For now, we reuse keyword search with a higher confidence score
    return await sql`
        SELECT id as "transcriptId", raw_text as text, 0 as start, 0 as end, 0.95 as score 
        FROM transcripts 
        WHERE raw_text ILIKE ${'%' + query + '%'}
        LIMIT ${top_k}
    `;
};
