import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';

export async function POST(req: NextRequest) {
  try {
    const { relationship, boundaryNeeds } = await req.json();

    const client = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
      baseURL: 'https://api.deepseek.com/v1',
    });

    const systemPrompt =
      'You are an expert boundary-setting coach and communication therapist. Generate specific, empathetic communication scripts for setting healthy boundaries. Include: (1) a "start from the heart" opening that acknowledges the relationship, (2) specific I-statements for the boundary, (3) alternative phrasings at different intensity levels, (4) responses to common pushbacks or reactions, (5) follow-up framing to maintain the boundary, and (6) tips for tone, timing, and delivery. Be compassionate but firm.';

    const userPrompt = [
      relationship ? `Relationship and situation: "${relationship}"` : '',
      boundaryNeeds ? `Boundary needs: "${boundaryNeeds}"` : '',
    ].filter(Boolean).join('\n');

    const completion = await client.chat.completions.create({
      model: 'deepseek-chat',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      max_tokens: 900,
    });

    const output = completion.choices[0]?.message?.content || 'No response generated.';

    return NextResponse.json({ output });
  } catch (err: unknown) {
    console.error('Generation error:', err);
    const message = err instanceof Error ? err.message : 'Unknown error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
