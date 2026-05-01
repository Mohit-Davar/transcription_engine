import { z } from 'zod';

export const TranscriptSummarySchema = z.object({
    id: z.string(),
    title: z.string(),
    summary: z.string(),
    conference: z.string().nullable().optional(),
    event_date: z.string().nullable().optional(),
    channel_name: z.string().nullable().optional(),
});

export type TranscriptSummary = z.infer<typeof TranscriptSummarySchema>;

export const SectionDataSchema = z.object({
    title: z.string(),
    description: z.string().optional(),
    talks: z.array(z.object({
        title: z.string(),
        summary: z.string(),
    })),
});

export type SectionData = z.infer<typeof SectionDataSchema>;

export const NewsletterDataSchema = z.object({
    intro: z.string(),
    conferences: z.array(SectionDataSchema),
    standaloneTalks: SectionDataSchema,
});

export type NewsletterData = z.infer<typeof NewsletterDataSchema>;
