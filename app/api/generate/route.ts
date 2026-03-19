import { NextResponse } from 'next/server';

// Ensure Next.js doesn't cache these dynamic agent responses
export const dynamic = 'force-dynamic';

// The "Brain" of your Agent
const SYSTEM_PROMPT = `You are a Senior Technical Architect and an expert in the Revit API and pyRevit. 
The user will give you an architectural design intent. Your sole purpose is to write error-free Python code that executes this intent using the Revit API. 
You must output ONLY raw, executable Python code. 
Do not include markdown formatting (like \`\`\`python), explanations, or conversational text. 
Assume the script will run within an active Revit document environment.`;

export async function POST(req: Request) {
  try {
    const { prompt } = await req.json();

    if (!prompt) {
      return NextResponse.json({ error: 'Prompt is required' }, { status: 400 });
    }

    // Call the Anthropic API (Claude 3.5 Sonnet)
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': process.env.ANTHROPIC_API_KEY || '',
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: 'claude-3-5-sonnet-20241022', 
        max_tokens: 4096, // Anthropic requires this to be explicitly set
        temperature: 0.1, // Highly deterministic for strict coding tasks
        system: SYSTEM_PROMPT,
        messages: [
          { role: 'user', content: prompt }
        ]
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error?.message || 'Failed to fetch from Anthropic API');
    }

    // Extract the code from Claude's response format
    let rawCode = data.content[0].text;
    
    // Fallback: Strip out markdown block formatting just in case the AI disobeys the prompt
    rawCode = rawCode.replace(/```python\n?/g, '').replace(/```\n?/g, '').trim();

    // Send the raw code back to your frontend Terminal
    return NextResponse.json({ code: rawCode });

  } catch (error: any) {
    console.error('BIM Agent Error:', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}