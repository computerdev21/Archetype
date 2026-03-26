/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from 'next/server';
import { generateStrategy, Answers } from '../../../lib/strategist';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { goal, walletContext, answers } = body;

    const typed: Answers = {
      painTolerance: answers?.painTolerance ?? '',
      regretStyle: answers?.regretStyle ?? '',
      trustLevel: answers?.trustLevel ?? '',
      investorMode: answers?.investorMode ?? '',
      goal: goal ?? '',
    };

    const strategy = await generateStrategy(typed, walletContext ?? {});
    return NextResponse.json({ ok: true, strategy });
  } catch (err: any) {
    return NextResponse.json({ ok: false, error: String(err?.message ?? err) }, { status: 500 });
  }
}
