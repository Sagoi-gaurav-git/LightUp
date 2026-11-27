import { createClient } from '@supabase/supabase-js';
import { env } from '../config/env';
import { AppError } from '../middleware/errorHandler';

const admin = env.supabaseUrl && env.supabaseSecretKey
  ? createClient(env.supabaseUrl, env.supabaseSecretKey, { auth: { persistSession: false, autoRefreshToken: false } })
  : null;

type AiAssessment = {
  relevant: boolean;
  observed_issue: 'streetlight_out' | 'poor_lighting' | 'blocked_path' | 'other' | 'unclear';
  visible_evidence: string;
  confidence: 'low' | 'medium' | 'high';
  limitations: string;
  human_review_required: true;
};

function parseModelJson(text: string): AiAssessment {
  const cleaned = text.trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '');
  const parsed = JSON.parse(cleaned) as Partial<AiAssessment>;
  const issues = ['streetlight_out', 'poor_lighting', 'blocked_path', 'other', 'unclear'];
  const confidence = ['low', 'medium', 'high'];
  if (typeof parsed.relevant !== 'boolean' || !issues.includes(String(parsed.observed_issue)) ||
      typeof parsed.visible_evidence !== 'string' || !confidence.includes(String(parsed.confidence)) ||
      typeof parsed.limitations !== 'string') {
    throw new AppError(502, 'AI returned an unexpected analysis format.');
  }
  return {
    relevant: parsed.relevant,
    observed_issue: parsed.observed_issue as AiAssessment['observed_issue'],
    visible_evidence: parsed.visible_evidence.slice(0, 500),
    confidence: parsed.confidence as AiAssessment['confidence'],
    limitations: parsed.limitations.slice(0, 500),
    human_review_required: true,
  };
}

export async function analyzeReportImage(reportId: string, requesterId: string) {
  if (!admin) throw new AppError(503, 'Supabase server credentials are not configured.');
  if (!env.geminiApiKey) throw new AppError(503, 'AI image analysis is not configured. Add GEMINI_API_KEY to the backend environment.');

  const { data: report, error: reportError } = await admin.from('reports')
    .select('id,user_id,category,image_path,status').eq('id', reportId).maybeSingle();
  if (reportError || !report) throw new AppError(404, 'Report not found.');
  const { data: profile } = await admin.from('profiles').select('role').eq('id', requesterId).maybeSingle();
  if (report.user_id !== requesterId && profile?.role !== 'admin') throw new AppError(403, 'You cannot analyze this report.');
  if (!report.image_path) throw new AppError(422, 'This report does not include a photo.');

  const { data: signed, error: signedError } = await admin.storage.from('report-images').createSignedUrl(report.image_path, 60);
  if (signedError || !signed?.signedUrl) throw new AppError(502, 'Could not access the private report photo.');
  const imageResponse = await fetch(signed.signedUrl);
  if (!imageResponse.ok) throw new AppError(502, 'Could not download the report photo for analysis.');
  const contentType = imageResponse.headers.get('content-type') ?? '';
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(contentType)) throw new AppError(415, 'Unsupported image format.');
  const imageBytes = Buffer.from(await imageResponse.arrayBuffer());
  if (imageBytes.length > 5 * 1024 * 1024) throw new AppError(413, 'Report photo exceeds 5 MB.');

  const model = env.geminiModel;
  const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': env.geminiApiKey },
    body: JSON.stringify({
      contents: [{ parts: [
        { text: `You are assisting a human moderator for a pedestrian infrastructure report. Inspect only visible evidence in this image. Do not infer the exact location, time, ownership, cause, or whether a street is safe. Do not identify people. Return ONLY valid JSON with keys: relevant (boolean), observed_issue (one of streetlight_out, poor_lighting, blocked_path, other, unclear), visible_evidence (short factual description), confidence (low, medium, high), limitations (what cannot be verified). User-selected report category: ${report.category}. A photo cannot prove a streetlight is functioning at night or establish overall safety. Always state uncertainty. Human review is mandatory.` },
        { inline_data: { mime_type: contentType, data: imageBytes.toString('base64') } },
      ] }],
      generationConfig: { responseMimeType: 'application/json', temperature: 0.1, maxOutputTokens: 400 },
    }),
  });
  if (!response.ok) {
    const details = await response.text().catch(() => '');
    console.error('Gemini request failed:', response.status, details.slice(0, 500));
    throw new AppError(response.status === 429 ? 429 : 502, 'AI image analysis provider could not complete the request.');
  }
  const payload = await response.json() as { candidates?: { content?: { parts?: { text?: string }[] } }[] };
  const modelText = payload.candidates?.[0]?.content?.parts?.map(part => part.text ?? '').join('').trim();
  if (!modelText) throw new AppError(502, 'AI provider returned an empty response.');
  const analysis = parseModelJson(modelText);
  const stored = { ...analysis, provider: 'gemini', model, analyzed_at: new Date().toISOString(), report_category: report.category };
  const { error: updateError } = await admin.from('reports').update({ ai_analysis: stored }).eq('id', reportId);
  if (updateError) throw new AppError(500, 'AI result could not be saved.');
  return stored;
}

export async function getRequester(accessToken: string) {
  if (!admin) throw new AppError(503, 'Supabase server credentials are not configured.');
  const { data, error } = await admin.auth.getUser(accessToken);
  if (error || !data.user) throw new AppError(401, 'Please sign in again.');
  return data.user;
}
