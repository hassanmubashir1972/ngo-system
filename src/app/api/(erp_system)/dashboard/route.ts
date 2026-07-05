import { NextResponse } from 'next/server';

export async function GET() {
  // Yahan aap database se data mangwa sakte hain
  const data = {
    beneficiaries: 1250,
    donations: 500000,
    projects: 12
  };
  
  return NextResponse.json(data);
}

