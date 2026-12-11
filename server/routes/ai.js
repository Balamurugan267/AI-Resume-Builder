import { Router } from 'express';
import Anthropic from '@anthropic-ai/sdk';
import { protect } from '../middleware/auth.js';

const router = Router();
router.use(protect);

let client;
async function ask(system, prompt, maxTokens = 800) {
  if (!process.env.ANTHROPIC_API_KEY) {
    const err = new Error('ANTHROPIC_API_KEY is not set on the server.');
    err.status = 500;
    throw err;
  }
  client ??= new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
  const msg = await client.messages.create({
    model: process.env.ANTHROPIC_MODEL || 'claude-sonnet-4-6',
    max_tokens: maxTokens,
    system,
    messages: [{ role: 'user', content: prompt }],
  });
  return msg.content.filter((b) => b.type === 'text').map((b) => b.text).join('\n').trim();
}

const wrap = (fn) => async (req, res) => {
  try {
    res.json(await fn(req.body));
  } catch (e) {
    console.error('AI error:', e.message);
    res.status(e.status && e.status >= 400 ? e.status : 500).json({ message: `AI request failed: ${e.message}` });
  }
};

const RULES =
  'You are an expert resume writer. Never invent employers, degrees, numbers or facts the user did not provide. Output only the requested text with no preamble, quotes or markdown.';

router.post(
  '/summary',
  wrap(async ({ personal = {}, experience = [], skills = [], education = [] }) => {
    const prompt = `Write a professional resume summary of 2-3 sentences (max 60 words), first-person implied (no "I").
Name: ${personal.fullName || ''}
Target headline: ${personal.headline || ''}
Skills: ${skills.join(', ')}
Experience: ${experience.map((e) => `${e.role} at ${e.company}: ${e.description || ''}`).join(' | ')}
Education: ${education.map((e) => `${e.degree} at ${e.school}`).join(' | ')}`;
    return { text: await ask(RULES, prompt, 300) };
  })
);

router.post(
  '/improve',
  wrap(async ({ role = '', company = '', description = '' }) => {
    if (!description.trim()) {
      const err = new Error('Add a few notes about this role first.');
      err.status = 400;
      throw err;
    }
    const prompt = `Rewrite these notes as 3-5 strong resume bullet points for the role "${role}" at "${company}".
Start each with a strong action verb, keep each under 25 words, be specific, and keep any numbers the user gave. Do not add invented metrics.
Output one bullet per line with no bullet symbols.

Notes:
${description}`;
    return { text: await ask(RULES, prompt, 500) };
  })
);

router.post(
  '/skills',
  wrap(async ({ personal = {}, experience = [], skills = [] }) => {
    const prompt = `Suggest up to 10 additional relevant skills for this person that are not already listed.
Headline: ${personal.headline || ''}
Current skills: ${skills.join(', ')}
Experience: ${experience.map((e) => `${e.role}: ${e.description || ''}`).join(' | ')}
Return a single comma-separated line.`;
    const text = await ask(RULES, prompt, 200);
    return { skills: text.split(',').map((s) => s.trim()).filter(Boolean) };
  })
);

router.post(
  '/match',
  wrap(async ({ resume = {}, jobDescription = '' }) => {
    if (!jobDescription.trim()) {
      const err = new Error('Paste a job description first.');
      err.status = 400;
      throw err;
    }
    const { personal, summary, experience, education, skills, projects } = resume;
    const prompt = `Compare this resume to the job description like an applicant tracking system.
Return ONLY valid JSON: {"score": number 0-100, "missingKeywords": string[], "suggestions": string[]} with at most 8 missing keywords and 5 short, actionable suggestions.

RESUME:
${JSON.stringify({ personal, summary, experience, education, skills, projects })}

JOB DESCRIPTION:
${jobDescription}`;
    const text = await ask('You are an ATS analysis engine. Output JSON only.', prompt, 700);
    const json = text.replace(/```json|```/g, '').trim();
    return JSON.parse(json);
  })
);

export default router;
