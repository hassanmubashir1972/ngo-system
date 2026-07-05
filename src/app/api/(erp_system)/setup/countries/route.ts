import { NextResponse } from 'next/server';
import prisma from '../../../../../lib/db';

export async function GET() {
  const data = await prisma.country.findMany();
  return NextResponse.json(data);
}

export async function POST(req: Request) {
  const { name } = await req.json();
  const data = await prisma.country.create({ data: { name } });
  return NextResponse.json(data);
}