import { NextResponse } from 'next/server';
import prisma from '../../../../../lib/db';

export async function GET() {
  try {
    const donees = await prisma.donee.findMany({
      where: { deletedAt: null },
      orderBy: { createdAt: 'desc' },
    });
    return NextResponse.json(donees);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch donees' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    let defaultUser = await prisma.user.findFirst();

    const newDonee = await prisma.donee.create({
      data: {
        name: body.name,
        fatherName: body.fatherName || null,
        gender: body.gender || 'MALE',
        dob: body.dob ? new Date(body.dob) : null,
        cnicNo: body.cnicNo || null,
        religion: body.religion || null,
        nationality: body.nationality || 'Pakistani',
        qualification: body.qualification || null,
        contactPerson: body.contactPerson || null,
        phoneNo: body.phoneNo || null,
        mobileNo: body.mobileNo || null,
        emailId: body.emailId || null,
        address: body.address || null,
        homeStatus: body.homeStatus || null,
        familyMembers: body.familyMembers ? parseInt(body.familyMembers) : null,
        menMembers: body.menMembers ? parseInt(body.menMembers) : null,
        womenMembers: body.womenMembers ? parseInt(body.womenMembers) : null,
        boyMembers: body.boyMembers ? parseInt(body.boyMembers) : null,
        girlMembers: body.girlMembers ? parseInt(body.girlMembers) : null,
        familyIncome: body.familyIncome || null,
        personalIncome: body.personalIncome || null,
        isSyed: body.isSyed || false,
        hashimiFamilyCheck: body.hashimiFamilyCheck || false,
        zakatEligible: body.zakatEligible || false,
        workAbility: body.workAbility || null,
        problemType: body.problemType || null,
        caseHistory: body.caseHistory || null,
        remarks: body.remarks || null,
        introducerName: body.introducerName || null,
        introducerPhone: body.introducerPhone || null,
        registeredNo: body.registeredNo || null,
        membershipNo: body.membershipNo || null,
        membershipDate: body.membershipDate ? new Date(body.membershipDate) : null,
        caseCoordinator: body.caseCoordinator || null,
        bankAccountTitle: body.bankAccountTitle || null,
        bankAccountNo: body.bankAccountNo || null,
        bankName: body.bankName || null,
        isOldHomeResident: body.isOldHomeResident || false,
        createdById: defaultUser!.id,
      },
    });

    return NextResponse.json(newDonee, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}