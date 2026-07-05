import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { Pool } from 'pg';
import { PrismaPg } from '@prisma/adapter-pg';
import * as dotenv from 'dotenv';

// یہ لائن .env فائل سے DATABASE_URL کو لوڈ کرے گی
dotenv.config();

// Prisma 7 نیا کنکشن سیٹ اپ
const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  const email = 'admin@ngo.com';
  const newPassword = 'password123';
  
  // نیا پاسورڈ ہیش (Encrypt) کریں
  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(newPassword, salt);

  // ایڈمن کا رول تلاش کریں
  let adminRole = await prisma.role.findUnique({ where: { code: 'ADMIN' } });
  
  // اگر رول موجود نہیں تو نیا بنا لیں
  if (!adminRole) {
    adminRole = await prisma.role.create({
      data: { code: 'ADMIN', name: 'Administrator', isSystemRole: true }
    });
  }

  // یوزر کو اپڈیٹ کریں (یا اگر نہیں ہے تو نیا بنا دیں)
  const user = await prisma.user.upsert({
    where: { email: email },
    update: { passwordHash: hashedPassword },
    create: {
      name: 'System Admin',
      email: email,
      passwordHash: hashedPassword,
      roleId: adminRole.id
    }
  });

  console.log(`✅ Admin Password Reset Successful!`);
  console.log(`📧 Email: ${email}`);
  console.log(`🔑 Password: ${newPassword}`);
}

main()
  .catch(e => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });