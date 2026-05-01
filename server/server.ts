import app from '@/app';
import { ENV } from '@/config/env';

const server = app.listen(ENV.PORT, () => {
    console.log(`Genesis-KB running on http://localhost:${ENV.PORT}`);
    console.log(`Docs available at http://localhost:${ENV.PORT}/docs`);
});

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

function shutdown() {
    console.log('Shutting down server...');
    server.close(() => {
        process.exit(0);
    });
}
