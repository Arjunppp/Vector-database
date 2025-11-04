import { createClient } from '@/utils/supabase/server';
import { NextResponse } from 'next/server';

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Await params before accessing its properties
    const { id: jobId } = await params;
    
    const supabase = await createClient();

    // First, get the job's embedding
    const { data: job, error: jobError } = await supabase
      .from('jobs')
      .select('job_name, company_name, job_embedding')
      .eq('id', jobId)
      .single();

    if (jobError || !job) {
      return NextResponse.json(
        { error: 'Job not found' },
        { status: 404 }
      );
    }

    if (!job.job_embedding) {
      return NextResponse.json(
        { error: 'Job does not have an embedding' },
        { status: 400 }
      );
    }

    // Call the similarity search function
    const { data: matches, error: matchError } = await supabase
      .rpc('match_jobseekers_for_job', {
        job_embedding_query: job.job_embedding,
        match_count: 10
      });

    if (matchError) {
      console.error('Match error:', matchError);
      return NextResponse.json(
        { error: 'Failed to find matches' },
        { status: 500 }
      );
    }

    return NextResponse.json({ 
      job: {
        name: job.job_name,
        company: job.company_name
      },
      matches: matches || []
    });

  } catch (error) {
    console.error('Error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
