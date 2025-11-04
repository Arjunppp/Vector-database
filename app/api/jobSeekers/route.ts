import { createClient } from '@/utils/supabase/server';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const { jobseeker_name, mobile_number, email, jobseeker_data } = await req.json();

    // Validate required fields
    if (!jobseeker_name || !mobile_number) {
      return NextResponse.json(
        { error: 'Name and mobile number are required' },
        { status: 400 }
      );
    }

    // Initialize Gemini client
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);
    
    // Use the embedding model
    const model = genAI.getGenerativeModel({ 
      model: 'text-embedding-004'
    });

    // Create text for embedding (combine all relevant data)
    const embeddingText = `${jobseeker_name} ${email || ''} ${jobseeker_data || ''}`.trim();

    // Generate embedding - Simple format for text-embedding-004
    const result = await model.embedContent(embeddingText);
    
    const embedding = result.embedding.values;

    // Prepare jobseeker details as JSON
    const jobseekerDetails = {
      email: email || null,
      data: jobseeker_data || null
    };

    // Initialize Supabase client using your existing pattern
    const supabase = await createClient();

    // Insert into database
    const { data, error } = await supabase
      .from('jobseekers')
      .insert({
        jobseeker_name,
        mobile_number,
        jobseeker_details: jobseekerDetails,
        jobseeker_embedding: embedding
      })
      .select();

    if (error) {
      console.error('Supabase error:', error);
      return NextResponse.json(
        { error: 'Failed to save jobseeker', details: error.message },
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
