import { NextResponse } from 'next/server';
import prisma from '../../../../../lib/db';

export async function GET() {
  const data = await prisma.city.findMany({ include: { district: true } });
  return NextResponse.json(data);
}

export async function POST(req: Request) {
  const { name, districtId } = await req.json();
  const data = await prisma.city.create({ data: { name, districtId } });
  return NextResponse.json(data);
}