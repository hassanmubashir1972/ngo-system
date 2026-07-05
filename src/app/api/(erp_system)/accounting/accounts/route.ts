import { NextResponse } from 'next/server';
import prisma from '../../../../../lib/db';

export async function GET() {
  try {
    const accounts = await prisma.account.findMany({
      include: { parent: true },
      orderBy: { code: 'asc' },
    });
    return NextResponse.json(accounts);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    
    const newAccount = await prisma.account.create({
      data: {
        code: body.code,
        name: body.name,
        nameUrdu: body.nameUrdu || null,
        type: body.type, // ASSET, LIABILITY, EQUITY, REVENUE, EXPENSE
        description: body.description || null,
        parentId: body.parentId || null,
        fundType: body.fundType || null,
        openingBalance: body.openingBalance ? parseFloat(body.openingBalance) : 0,
        currentBalance: body.openingBalance ? parseFloat(body.openingBalance) : 0,
      },
    });

    return NextResponse.json(newAccount, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}