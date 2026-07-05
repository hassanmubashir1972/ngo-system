import { NextResponse } from 'next/server';
import prisma from '../../../../../lib/db';

export async function GET() {
  const data = await prisma.district.findMany({ include: { province: true } });
  return NextResponse.json(data);
}

export async function POST(req: Request) {
  const { name, provinceId } = await req.json();
  const data = await prisma.district.create({ data: { name, provinceId } });
  return NextResponse.json(data);
}