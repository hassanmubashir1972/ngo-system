import { NextResponse } from 'next/server';
import prisma from '../../../../../lib/db';

export async function GET() {
  const data = await prisma.province.findMany({ include: { country: true } });
  return NextResponse.json(data);
}

export async function POST(req: Request) {
  const { name, countryId } = await req.json();
  const data = await prisma.province.create({ data: { name, countryId } });
  return NextResponse.json(data);
}