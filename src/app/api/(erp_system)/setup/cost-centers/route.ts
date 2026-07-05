import { NextResponse } from 'next/server';
import prisma from '../../../../../lib/db';

export async function GET() {
  try {
    const centers = await prisma.costCenter.findMany({
      include: { parent: true },
      orderBy: { code: 'asc' },
    });
    return NextResponse.json(centers);
  } catch (error: any) {
    return NextResponse.json({ error: 'Failed to fetch cost centers' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const newCenter = await prisma.costCenter.create({
      data: {
        code: body.code,
        name: body.name,
        nameUrdu: body.nameUrdu || null,
        description: body.description || null,
        parentId: body.parentId || null,
      },
    });
    return NextResponse.json(newCenter, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}