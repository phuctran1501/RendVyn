import { PrismaClient, UserStatus } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function seedAdmin(): Promise<void> {
  const email = process.env.ADMIN_SEED_EMAIL?.trim();
  const password = process.env.ADMIN_SEED_PASSWORD;

  if (!email || !password) {
    throw new Error(
      'Thiếu ADMIN_SEED_EMAIL hoặc ADMIN_SEED_PASSWORD trong biến môi trường khi chạy seed.',
    );
  }

  const passwordHash = await bcrypt.hash(password, 10);

  await prisma.user.upsert({
    where: { email },
    update: {
      passwordHash,
      roles: ['ADMIN'],
      status: UserStatus.ACTIVE,
    },
    create: {
      email,
      passwordHash,
      fullName: 'Quản trị viên RENDVYN',
      roles: ['ADMIN'],
      status: UserStatus.ACTIVE,
      emailVerifiedAt: new Date(),
    },
  });
}

async function seedShippingZoneRates(): Promise<void> {
  const rates = [
    {
      zoneCode: 'SAME_PROVINCE',
      zoneName: 'Cùng tỉnh / thành phố',
      feeVnd: 30000,
    },
    {
      zoneCode: 'SAME_REGION',
      zoneName: 'Nội miền',
      feeVnd: 50000,
    },
    {
      zoneCode: 'CROSS_REGION',
      zoneName: 'Liên miền',
      feeVnd: 80000,
    },
  ];

  for (const rate of rates) {
    await prisma.shippingZoneRate.upsert({
      where: { zoneCode: rate.zoneCode },
      update: { zoneName: rate.zoneName, feeVnd: rate.feeVnd, isActive: true },
      create: { ...rate, isActive: true },
    });
  }
}

async function seedCatalogBasics(): Promise<void> {
  const categories = [
    { name: 'Sofa', slug: 'sofa' },
    { name: 'Bàn trà', slug: 'ban-tra' },
    { name: 'Giường ngủ', slug: 'giuong-ngu' },
    { name: 'Tủ quần áo', slug: 'tu-quan-ao' },
    { name: 'Bàn làm việc', slug: 'ban-lam-viec' },
    { name: 'Ghế', slug: 'ghe' },
  ];

  for (const category of categories) {
    await prisma.category.upsert({
      where: { slug: category.slug },
      update: { name: category.name, isActive: true },
      create: { ...category, isActive: true },
    });
  }

  const brands = [
    { name: 'RendVyn Studio', slug: 'rendvyn-studio' },
    { name: 'Nordic Home', slug: 'nordic-home' },
    { name: 'Minimal Craft', slug: 'minimal-craft' },
  ];

  for (const brand of brands) {
    await prisma.brand.upsert({
      where: { slug: brand.slug },
      update: { name: brand.name },
      create: brand,
    });
  }
}

async function seedSampleRooms(): Promise<void> {
  const sampleName = 'Phòng ngủ tối giản 15m²';
  const existing = await prisma.sampleRoomSpace.findFirst({
    where: { name: sampleName },
  });

  const payload = {
    name: sampleName,
    lengthCm: 400,
    widthCm: 375,
    heightCm: 280,
    presetLayoutJson: {
      walls: ['north', 'east', 'south', 'west'],
      doors: [{ wall: 'south', offsetCm: 60, widthCm: 90, heightCm: 210 }],
      windows: [{ wall: 'north', offsetCm: 110, widthCm: 150, heightCm: 140 }],
    },
    isActive: true,
  };

  if (existing) {
    await prisma.sampleRoomSpace.update({
      where: { id: existing.id },
      data: payload,
    });
    return;
  }

  await prisma.sampleRoomSpace.create({ data: payload });
}

async function main(): Promise<void> {
  await seedAdmin();
  await seedShippingZoneRates();
  await seedCatalogBasics();
  await seedSampleRooms();
}

main()
  .catch((error: unknown) => {
    console.error('Lỗi khi chạy prisma seed:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
