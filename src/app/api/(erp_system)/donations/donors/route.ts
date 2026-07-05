import { NextResponse } from 'next/server';
import prisma from '../../../../../lib/db';

export async function GET() {
  try {
    const donors = await prisma.donor.findMany({
      where: { deletedAt: null },
      orderBy: { createdAt: 'desc' },
    });
    return NextResponse.json(donors);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch donors' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    let defaultUser = await prisma.user.findFirst();
    
    if (!defaultUser) {
      const role = await prisma.role.create({ data: { code: 'ADMIN', name: 'Admin' } });
      defaultUser = await prisma.user.create({
        data: { email: 'admin@ngo.com', name: 'System Admin', passwordHash: 'dummy', roleId: role.id }
      });
    }

    const newDonor = await prisma.donor.create({
      data: {
        name: body.name,
        fatherName: body.fatherName || null,
        gender: body.gender || 'MALE',
        dob: body.dob ? new Date(body.dob) : null,
        cnicNo: body.cnicNo || null,
        nationality: body.nationality || 'Pakistani',
        religion: body.religion || null,
        occupation: body.occupation || null,
        contactPerson: body.contactPerson || null,
        phoneNo: body.phoneNo || null,
        mobileNo: body.mobileNo || null,
        emailId: body.emailId || null,
        permanentAddress: body.permanentAddress || null,
        cityId: body.cityId || null,
        districtId: body.districtId || null,
        provinceId: body.provinceId || null,
        countryId: body.countryId || null,
        donorAcId: body.donorAcId || null,
        ntnNo: body.ntnNo || null,
        registeredNo: body.registeredNo || null,
        membershipNo: body.membershipNo || null,
        membershipDate: body.membershipDate ? new Date(body.membershipDate) : null,
        isRegularDonor: body.isRegularDonor || false,
        type: body.type || 'INDIVIDUAL',
        introducerName: body.introducerName || null,
        supportType: body.supportType || null,
        supportThrough: body.supportThrough || null,
        remarks: body.remarks || null,
        createdById: defaultUser.id,
      },
    });

    return NextResponse.json(newDonor, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}