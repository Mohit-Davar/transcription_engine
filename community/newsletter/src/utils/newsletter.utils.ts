import type { TranscriptSummary } from '../types';

export interface GroupedTranscripts {
    grouped: Record<string, TranscriptSummary[]>;
    standalone: TranscriptSummary[];
}

/**
 * Groups transcripts by conference name.
 */
export function groupTranscripts(transcripts: TranscriptSummary[]): GroupedTranscripts {
    const grouped: Record<string, TranscriptSummary[]> = {};
    const standalone: TranscriptSummary[] = [];

    for (const t of transcripts) {
        const conf = t.conference;
        if (conf && conf.trim() !== '') {
            const confKey = conf.trim();
            if (!grouped[confKey]) {
                grouped[confKey] = [];
            }
            grouped[confKey]!.push(t);
        } else {
            standalone.push(t);
        }
    }
    return { grouped, standalone };
}
