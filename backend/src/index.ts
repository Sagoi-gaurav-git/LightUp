import { app } from './app';
import { env } from './config/env';

app.listen(env.port, () => console.log(`LIGHTUP API on :${env.port} (${env.demoMode ? 'DEMO mode' : 'live ORS'})`));
