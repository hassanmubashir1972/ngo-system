import { NextResponse } from 'next/server';
import prisma from '../../../../../lib/db';

export async function GET() {
  try {
    const roles = await prisma.role.findMany({ orderBy: { code: 'asc' } });
    return NextResponse.json(roles);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const newRole = await prisma.role.create({
      data: {
        code: body.code,
        name: body.name,
      },
    });
    return NextResponse.json(newRole, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}