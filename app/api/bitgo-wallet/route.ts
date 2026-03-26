/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from 'next/server';
import { getWalletContext } from '../../../lib/bitgo';

export const runtime = 'nodejs';

export async function GET() {
  try {
    const ctx = await getWalletContext();
    return NextResponse.json({ ok: true, wallet: ctx });
  } catch (err: any) {
    return NextResponse.json({ ok: false, error: String(err?.message ?? err) }, { status: 500 });
  }
}
