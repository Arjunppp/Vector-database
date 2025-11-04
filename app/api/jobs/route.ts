import { createClient } from '@/utils/supabase/server';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const { job_name, company_name, job_details } = await req.json();

    // Validate required fields
    if (!job_name || !company_name) {
      return NextResponse.json(
        { error: 'Job name and company name are required' },
        { status: 400 }
      );
    }

    // Initialize Gemini client
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);
    const model = genAI.getGenerativeModel({ 
      model: 'text-embedding-004'
    });

    // Create text for embedding
    const embeddingText = `${job_name} ${company_name} ${job_details || ''}`.trim();

    // Generate embedding
    const result = await model.embedContent(embeddingText);
    const embedding = result.embedding.values;

    // Prepare job details as JSON
    const jobDetailsJson = {
      details: job_details || null
    };

    // Initialize Supabase client
    const supabase = await createClient();

    // Insert into database
    const { data, error } = await supabase
      .from('jobs')
      .insert({
        job_name,
        company_name,
        job_details: jobDetailsJson,
        job_embedding: embedding
      })
      .select();

    if (error) {
      console.error('Supabase error:', error);
      return NextResponse.json(
        { error: 'Failed to save job', details: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json({ 
      success: true, 
      data: data[0] 
    });

  } catch (error) {
    console.error('Error:', error);
    return NextResponse.json(
      { error: 'Internal server error', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
