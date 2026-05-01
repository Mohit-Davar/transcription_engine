import axios from 'axios';
import type { TranscriptSummary } from '../types';

export class ApiService {
    constructor(private baseUrl: string) {}

    /**
     * Fetches transcripts created within the last N days.
     */
    async fetchRecentTranscripts(days: number = 7): Promise<TranscriptSummary[]> {
        const fromDate = new Date();
        fromDate.setDate(fromDate.getDate() - days);
        const fromDateStr = fromDate.toISOString();

        const response = await axios.get(`${this.baseUrl}/transcripts`, {
            params: { 
                limit: 100,
                from_date: fromDateStr 
            }
        });
        
        const resources = response.data.data || [];
        
        // Map JSON:API resources back to plain objects for the CLI
        const transcripts = resources.map((r: any) => ({
            id: r.id,
            ...r.attributes
        }));

        return transcripts.filter((t: any) => t.summary && t.summary.trim() !== '');
    }
}
