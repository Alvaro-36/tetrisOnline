import { NextResponse } from 'next/server';
import { getSupabaseClient } from '@/lib/supabase';

type HighscoreRow = {
  id: string;
  name: string;
  score: number;
  created_at: string;
};

function getRequiredApiKey() {
  return process.env.HIGH_SCORES_API_KEY || null;
}

async function loadLeaderboard() {
  const supabase = getSupabaseClient();

  const { data, error } = await supabase
    .from('highscores')
    .select('id, name, score, created_at')
    .order('score', { ascending: false })
    .order('created_at', { ascending: true })
    .limit(10);

  if (error) {
    throw error;
  }

  return data as HighscoreRow[];
}

export async function GET() {
  try {
    const leaderboard = await loadLeaderboard();

    return NextResponse.json({ leaderboard });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unexpected error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const supabase = getSupabaseClient();

    const requiredApiKey = getRequiredApiKey();
    const providedApiKey = request.headers.get('x-api-key');

    if (requiredApiKey && providedApiKey !== requiredApiKey) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = (await request.json()) as { name?: unknown; score?: unknown };
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const score = typeof body.score === 'number' ? body.score : Number(body.score);

    if (!name || name.length > 24) {
      return NextResponse.json({ error: 'Invalid name' }, { status: 400 });
    }

    if (!Number.isInteger(score) || score < 0) {
      return NextResponse.json({ error: 'Invalid score' }, { status: 400 });
    }

    const { error: insertError } = await supabase.from('highscores').insert({
      name,
      score
    });

    if (insertError) {
      throw insertError;
    }

    const leaderboard = await loadLeaderboard();

    return NextResponse.json(
      {
        ok: true,
        leaderboard
      },
      { status: 201 }
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unexpected error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}