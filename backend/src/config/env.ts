import 'dotenv/config';

// Single place that reads environment variables.
export const env = {
  port: Number(process.env.PORT ?? 4000),
  frontendOrigin: process.env.FRONTEND_ORIGIN ?? 'http://localhost:5174',
  orsApiKey: process.env.ORS_API_KEY?.trim() ?? '',
  orsBaseUrl: (process.env.ORS_BASE_URL ?? 'https://api.openrouteservice.org').replace(/\/$/, ''),
  supabaseUrl: process.env.SUPABASE_URL?.trim() ?? '',
  supabaseSecretKey: process.env.SUPABASE_SECRET_KEY?.trim() ?? '',
  geminiApiKey: process.env.GEMINI_API_KEY?.trim() ?? '',
  geminiModel: process.env.GEMINI_MODEL?.trim() || 'gemini-3.8-flash',
  get demoMode() { return this.orsApiKey === ''; },
};
