import OpenAI from 'openai';
import { type NewsletterData, NewsletterDataSchema } from '../types';

export class LlmService {
    private openai: OpenAI;

    constructor(apiKey: string) {
        this.openai = new OpenAI({ apiKey });
    }

    /**
     * Generates engaging newsletter content from grouped transcripts.
     */
    async generateNewsletterContent(grouped: any, standalone: any): Promise<NewsletterData> {
        
        const prompt = `
You are a technical editor for a newsletter summarizing recent Bitcoin and open-source tech talks.
I will provide you with grouped summaries of recent talks.
Rewrite the summaries to be engaging, concise, and professional. 
Also, write a catchy introduction paragraph for the newsletter.

Return ONLY a valid JSON object matching this schema:
{
  "intro": "A catchy introductory paragraph for the newsletter",
  "conferences": [
     {
       "title": "Conference Name",
       "description": "Short paragraph about the conference context based on the talks",
       "talks": [
          { "title": "Talk Title", "summary": "Engaging summary of the talk (2-3 sentences max)" }
       ]
     }
  ],
  "standaloneTalks": {
     "title": "Other Notable Talks",
     "talks": [
        { "title": "Talk Title", "summary": "Engaging summary of the talk (2-3 sentences max)" }
     ]
  }
}

Data:
Conferences: ${JSON.stringify(grouped)}
Standalone Talks: ${JSON.stringify(standalone)}
`;

        const response = await this.openai.chat.completions.create({
            model: 'gpt-5-nano',
            messages: [{ role: 'user', content: prompt }],
            response_format: { type: 'json_object' },
        });

        const content = response.choices?.[0]?.message?.content;
        if (!content) throw new Error('LLM failed to return content');
        
        const parsed = JSON.parse(content);
        return NewsletterDataSchema.parse(parsed);
    }
}
