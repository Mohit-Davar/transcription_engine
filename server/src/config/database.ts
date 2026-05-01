import postgres from 'postgres';

import { ENV } from '@/config/env';

const sql = postgres(ENV.DATABASE_URL!);

export default sql;
