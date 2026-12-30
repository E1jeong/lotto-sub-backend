import { NextRequest, NextResponse } from 'next/server';
import pool from '@/lib/db';
import { RowDataPacket } from 'mysql2';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const round = searchParams.get('round');

    if (!round) {
      return NextResponse.json({ status: '8677' });
    }

    const columns = "lotto_round, DATE_FORMAT(pick_date, '%Y-%m-%d') AS pick_date, no1, no2, no3, no4, no5, no6, bonus, `1_count`, `1_money`, `2_count`, `2_money`, `3_count`, `3_money`, `4_count`, `4_money`, `5_count`, `5_money`, full_text";
    const query = Number(round) === 0
      ? `SELECT ${columns} FROM T_WINNER_NUM ORDER BY lotto_round DESC LIMIT 1`
      : `SELECT ${columns} FROM T_WINNER_NUM WHERE lotto_round = ? LIMIT 1`;
    const params = Number(round) === 0 ? [] : [round];

    const [rows] = await pool.execute<RowDataPacket[]>(query, params);

    if (rows.length === 0) {
      return NextResponse.json({ status: '8404' });
    }

    const r = rows[0];
    return NextResponse.json({
      status: '8200',
      lottoRound: r.lotto_round,
      pickDate: r.pick_date,
      no1: r.no1,
      no2: r.no2,
      no3: r.no3,
      no4: r.no4,
      no5: r.no5,
      no6: r.no6,
      bonus: r.bonus,
      firstCount: r['1_count'],
      firstMoney: r['1_money'],
      secondCount: r['2_count'],
      secondMoney: r['2_money'],
      thirdCount: r['3_count'],
      thirdMoney: r['3_money'],
      fourthCount: r['4_count'],
      fourthMoney: r['4_money'],
      fifthCount: r['5_count'],
      fifthMoney: r['5_money'],
      fullText: r.full_text,
    });
  } catch (error) {
    console.error('당첨 번호 조회 에러:', error);
    return NextResponse.json({ status: '8655' });
  }
}
