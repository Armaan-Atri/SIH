import { NextRequest, NextResponse } from 'next/server';
import { generateResponse } from '../../lib/groq';

function parseCareerQuery(message: string) {
  const roleMatch = message.match(/Role:\s*(.+)/i);
  const companyMatch = message.match(/Company:\s*(.+)/i);
  const skillsMatch = message.match(/My Skills:\s*(.+)/i);
  
  if (roleMatch && companyMatch && skillsMatch) {
    return {
      role: roleMatch[1].trim(),
      company: companyMatch[1].trim(),
      user_skills: skillsMatch[1].trim()
    };
  }
  return null;
}

async function callCareerAPI(data: any) {
  try {
    const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:5000';
    const response = await fetch(`${backendUrl}/analyze-skills`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return await response.json();
  } catch (error) {
    return { error: 'Career guidance service unavailable' };
  }
}

export async function POST(request: NextRequest) {
  try {
    const { messages } = await request.json();

    if (!messages || !Array.isArray(messages)) {
      return NextResponse.json(
        { error: 'Messages array is required' },
        { status: 400 }
      );
    }

    const lastMessage = messages[messages.length - 1]?.content || '';
    const careerQuery = parseCareerQuery(lastMessage);
    
    if (careerQuery) {
      const careerResult = await callCareerAPI(careerQuery);
      const response = careerResult.table || careerResult.message || 'Unable to analyze skills';
      return NextResponse.json({ response });
    }

    const response = await generateResponse(messages);
    return NextResponse.json({ response });
  } catch (error) {
    console.error('Chat API error:', error);
    return NextResponse.json(
      { response: 'Sorry, there was an error processing your request.' },
      { status: 200 }
    );
  }
}