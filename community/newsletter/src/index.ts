import { program } from 'commander';
import dotenv from 'dotenv';
import ora from 'ora';
import chalk from 'chalk';
import { validateEnv } from './types/env';
import { ApiService } from './services/api.service';
import { LlmService } from './services/llm.service';
import { EmailService } from './services/email.service';
import { groupTranscripts } from './utils/newsletter.utils';

import figlet from 'figlet';

dotenv.config();

function printHeader() {
    const banner = figlet.textSync('GENESIS', {
        font: 'Broadway',
        horizontalLayout: 'default',
        verticalLayout: 'default',
    });

    console.log(chalk.bold.hex('#FF9900')(banner));
    console.log(chalk.dim('Your Weekly Bitcoin Dose\n'));
}

async function main() {
    const env = validateEnv();
    
    const apiService = new ApiService(env.API_BASE_URL);
    const llmService = new LlmService(env.OPENAI_API_KEY);
    const emailService = new EmailService(env.RESEND_API_KEY, env.SENDER_EMAIL);

    program
        .name('newsletter')
        .description('Professional tool to generate and send newsletters from transcripts')
        .version('1.0.0')
        .requiredOption('-e, --emails <emails>', 'Comma-separated list of recipient emails')
        .option('-d, --days <number>', 'Number of days to look back for transcripts', '7')
        .option('-s, --subject <text>', 'Email subject line', 'Bitcoin Weekly Transcripts Roundup')
        .action(async (options) => {
            printHeader();
            
            const emailList = options.emails.split(',').map((e: string) => e.trim());
            const days = parseInt(options.days);
            const fromDate = new Date();
            fromDate.setDate(fromDate.getDate() - days);

            const spinner = ora();
            try {
                // Fetching
                spinner.start(chalk.blue('Fetching summarised transcripts...'));
                const transcripts = await apiService.fetchRecentTranscripts(days);
                
                if (transcripts.length === 0) {
                    spinner.info(chalk.yellow(`No summarised transcripts found for the last ${days} days. Skipping.`));
                    return;
                }
                spinner.succeed(chalk.green(`Retrieved ${transcripts.length} summarised transcripts.`));

                // Grouping
                const { grouped, standalone } = groupTranscripts(transcripts);
                const confCount = Object.keys(grouped).length;
                console.log(chalk.dim(`   • Grouped into ${confCount} conferences and ${standalone.length} standalone talks.`));

                // Processing with LLM
                spinner.start(chalk.magenta('Architecting newsletter content...'));
                const newsletterData = await llmService.generateNewsletterContent(grouped, standalone);
                spinner.succeed(chalk.green('Newsletter content synthesised and validated.'));

                // Sending
                spinner.start(chalk.yellow(`Dispatching to ${emailList.length} recipients...`));
                const messageId = await emailService.sendNewsletter(newsletterData, emailList, options.subject);
                spinner.succeed(chalk.bold.green(`Success! Newsletter deployed. (ID: ${messageId})`));

                console.log(chalk.cyan('\Process complete. Enjoy your newsletter!'));

            } catch (error: any) {
                spinner.fail(chalk.red(`Deployment failed: ${error.message}`));
                process.exit(1);
            }
        });

    program.parse();
}

main();
