import { createClient } from '@/utils/supabase/server';
import { NextResponse } from 'next/server';

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Await params before accessing its properties
    const { id: jobseekerId } = await params;
    
    const supabase = await createClient();

    // First, get the jobseeker's embedding
    const { data: jobseeker, error: jobseekerError } = await supabase
      .from('jobseekers')
      .select('jobseeker_name, mobile_number, jobseeker_embedding')
      .eq('id', jobseekerId)
      .single();

    if (jobseekerError || !jobseeker) {
      return NextResponse.json(
        { error: 'Jobseeker not found' },
        { status: 404 }
      );
    }

    if (!jobseeker.jobseeker_embedding) {
      return NextResponse.json(
        { error: 'Jobseeker does not have an embedding' },
        { status: 400 }
      );
    }

    // Call the similarity search function
    const { data: matches, error: matchError } = await supabase
      .rpc('match_jobs_for_jobseeker', {
        jobseeker_embedding_query: jobseeker.jobseeker_embedding,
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
      jobseeker: {
        name: jobseeker.jobseeker_name,
        mobile: jobseeker.mobile_number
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
