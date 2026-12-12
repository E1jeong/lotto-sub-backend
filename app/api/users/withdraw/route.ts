import { NextRequest, NextResponse } from 'next/server';
import pool from '@/lib/db';
import { ResultSetHeader } from 'mysql2';
import { getSessionPrincipal } from '@/lib/session';

export async function POST(req: NextRequest) {
  try {
    const principal = getSessionPrincipal(req);
    if (!principal) {
      return NextResponse.json({ status: '8704' });
    }

    const [result] = await pool.execute<ResultSetHeader>(
      'DELETE FROM T_USER_INFO WHERE user_index = ? AND email = ?',
      [principal.userIndex, principal.email]
    );

    if (result.affectedRows === 0) {
      return NextResponse.json({ status: '8699' });
    }

    return NextResponse.json({ status: '8200' });
  } catch (error) {
    console.error('회원탈퇴 에러:', error);
    return NextResponse.json({ status: '8655' });
  }
}
