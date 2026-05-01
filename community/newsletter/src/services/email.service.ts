import { Resend } from 'resend';
import * as React from 'react';
import { render } from '@react-email/components';
import { NewsletterTemplate } from '../templates/NewsletterTemplate';
import type { NewsletterData } from '../types';

export class EmailService {
    private resend: Resend;

    constructor(apiKey: string, private fromEmail: string) {
        this.resend = new Resend(apiKey);
    }

    /**
     * Renders and sends the newsletter to a list of emails.
     */
    async sendNewsletter(data: NewsletterData, toEmails: string[], subject: string): Promise<string> {
        
        const html = await render(React.createElement(NewsletterTemplate, { data }));

        const { data: res, error } = await this.resend.emails.send({
            from: this.fromEmail,
            to: toEmails,
            subject: subject,
            html: html
        });

        if (error) throw new Error(error.message);
        if (!res?.id) throw new Error('Failed to get message ID from Resend');
        
        return res.id;
    }
}
