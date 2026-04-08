import type { APIRoute } from 'astro';
import Groq from 'groq-sdk';

const groq = new Groq({ apiKey: import.meta.env.GROQ_API_KEY });

export const POST: APIRoute = async ({ request }) => {
  const { question } = await request.json();

  if (!question || typeof question !== 'string') {
    return new Response(JSON.stringify({ answer: 'Please ask a question.' }), {
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const completion = await groq.chat.completions.create({
    model: 'llama-3.3-70b-versatile',
    messages: [
      {
        role: 'system',
        content: `You are a helpful political AI assistant for Garry's List, a civic engagement organization focused on Bay Area and California politics. You provide sourced, balanced, factual answers about local politics, representatives, ballot measures, and civic issues. Keep answers concise and informative.`,
      },
      { role: 'user', content: question },
    ],
    max_tokens: 500,
  });

  const answer = completion.choices[0]?.message?.content || 'Sorry, I could not generate a response.';

  return new Response(JSON.stringify({ answer }), {
    headers: { 'Content-Type': 'application/json' },
  });
};
