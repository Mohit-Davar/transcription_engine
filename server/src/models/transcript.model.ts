import sql from '@/config/database';
import { z } from 'zod';

export const TranscriptSchema = z.object({
    id: z.string().uuid(),
    title: z.string(),
    summary: z.string(),
    speakers: z.string(),
    conference: z.string().nullable(),
    channel_name: z.string().nullable(),
    event_date: z.string().nullable(),
    created_at: z.date(),
    updated_at: z.date(),
    status: z.string(),
});

export type Transcript = z.infer<typeof TranscriptSchema>;

export const TranscriptOptionsSchema = z.object({
    conference: z.string().optional(),
    speaker: z.string().optional(),
    tag: z.string().optional(),
    category: z.string().optional(),
    status: z.string().optional(),
    from_date: z.string().optional(),
    to_date: z.string().optional(),
    q: z.string().optional(),
    sort_by: z.string().optional(),
    order: z.enum(['ASC', 'DESC']).optional(),
    fields: z.array(z.string()).optional(),
});

export type TranscriptOptions = z.infer<typeof TranscriptOptionsSchema>;

export const getTranscripts = async (limit: number = 50, offset: number = 0, options: TranscriptOptions = {}) => {
    const {
        conference, speaker, tag, category, status,
        from_date, to_date, q,
        sort_by = 'created_at',
        order = 'DESC',
        fields = ['id', 'title', 'summary', 'speakers', 'conference', 'channel_name', 'event_date']
    } = options;

    const allowedFields = ['id', 'title', 'summary', 'speakers', 'conference', 'channel_name', 'event_date', 'created_at', 'updated_at', 'status'];
    
    // Build selection
    const selectedFields = fields.filter(f => allowedFields.includes(f));
    const selectClause = selectedFields.length > 0 ? selectedFields.join(', ') : 'id, title, summary';

    // Build sorting
    const validatedSortBy = allowedFields.includes(sort_by) ? sort_by : 'created_at';
    const validatedOrder = order === 'ASC' ? sql`ASC` : sql`DESC`;

    return await sql`
        SELECT ${sql.unsafe(selectClause)}
        FROM transcripts 
        WHERE 1=1
        ${conference ? sql`AND conference = ${conference}` : sql``}
        ${status     ? sql`AND status = ${status}` : sql``}
        ${speaker    ? sql`AND speakers LIKE ${'%' + speaker + '%'}` : sql``}
        ${tag        ? sql`AND ${tag} = ANY(tags)` : sql``}
        ${category   ? sql`AND ${category} = ANY(categories)` : sql``}
        ${from_date  ? sql`AND created_at >= ${from_date}` : sql``}
        ${to_date    ? sql`AND created_at <= ${to_date}` : sql``}
        ${q          ? sql`AND (title ILIKE ${'%' + q + '%'} OR summary ILIKE ${'%' + q + '%'})` : sql``}
        ORDER BY ${sql.unsafe(validatedSortBy)} ${validatedOrder}
        LIMIT ${limit}
        OFFSET ${offset}
    `;
};

export const getTranscriptById = async (id: string) => {
    const [result] = await sql`
        SELECT id, title, summary, speakers, conference, channel_name, event_date 
        FROM transcripts 
        WHERE id = ${id}
    `;
    return result;
};

export const getTranscriptTextById = async (id: string) => {
    const [result] = await sql`
        SELECT raw_text, corrected_text 
        FROM transcripts 
        WHERE id = ${id}
    `;
    return result;
};

export const getTranscriptForDownload = async (id: string) => {
    const [result] = await sql`
        SELECT title, raw_text, corrected_text 
        FROM transcripts 
        WHERE id = ${id}
    `;
    return result;
};
