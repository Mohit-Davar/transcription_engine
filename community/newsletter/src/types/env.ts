import { z } from 'zod';

export const EnvSchema = z.object({
    API_BASE_URL: z.string().url().default('http://localhost:8000/v1'),
    OPENAI_API_KEY: z.string().min(1),
    RESEND_API_KEY: z.string().min(1),
    SENDER_EMAIL: z.string().min(1).default('Newsletter <genesis@resend.dev>'),
});

export type Env = z.infer<typeof EnvSchema>;

export function validateEnv(): Env {
    const result = EnvSchema.safeParse(process.env);
    
    if (!result.success) {
        console.error('❌ Invalid environment variables:', JSON.stringify(result.error.format(), null, 2));
        process.exit(1);
    }
    
    return result.data;
}
