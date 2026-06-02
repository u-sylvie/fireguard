import 'dotenv/config';
import bcrypt from 'bcryptjs';
import prisma from '../config/database';
import { Role, ExtinguisherType } from '@prisma/client';

async function seed() {
  console.log('🌱 Starting database seed...');

  // Clean up
  await prisma.notification.deleteMany();
  await prisma.fireExtinguisher.deleteMany();
  await prisma.customer.deleteMany();
  await prisma.otpVerification.deleteMany();
  await prisma.passwordResetToken.deleteMany();
  await prisma.user.deleteMany();

  const adminPassword = await bcrypt.hash('Admin123@', 12);
  const admin = await prisma.user.create({
    data: {
      email: 'admin@fireguard.com',
      password: adminPassword,
      role: Role.ADMIN,
      isEmailVerified: true,
      accountStatus: 'ACTIVE',
    },
  });
  console.log('✅ Admin created:', admin.email);

  // Sample customers
  const customersData = [
    {
      email: 'john.doe@school.com',
      fullName: 'John Doe',
      nationalId: 'NID001',
      phoneNumber: '+250788001001',
      address: 'Kigali, Rwanda',
    },
    {
      email: 'manager@grandhotel.com',
      fullName: 'Alice Manager',
      nationalId: 'NID002',
      phoneNumber: '+250788002002',
      address: 'Musanze, Rwanda',
    },
    {
      email: 'admin@techoffice.com',
      fullName: 'Bob Tech',
      nationalId: 'NID003',
      phoneNumber: '+250788003003',
      address: 'Huye, Rwanda',
    },
    {
      email: 'owner@shopmart.com',
      fullName: 'Carol Shop',
      nationalId: 'NID004',
      phoneNumber: '+250788004004',
      address: 'Rubavu, Rwanda',
    },
  ];

  const customerPassword = await bcrypt.hash('Customer123@', 12);
  const createdCustomers = [];

  for (const c of customersData) {
    const user = await prisma.user.create({
      data: {
        email: c.email,
        password: customerPassword,
        role: Role.CUSTOMER,
        isEmailVerified: true,
        accountStatus: 'ACTIVE',
      },
    });

    const customer = await prisma.customer.create({
      data: {
        userId: user.id,
        fullName: c.fullName,
        nationalId: c.nationalId,
        phoneNumber: c.phoneNumber,
        address: c.address,
      },
    });

    createdCustomers.push(customer);
    console.log('✅ Customer created:', c.fullName);
  }

  // Sample fire extinguishers
  const now = new Date();
  const extinguishersData = [
    {
      customerId: createdCustomers[0].id,
      serialNumber: 'FE-001',
      type: ExtinguisherType.DRY_POWDER,
      purchaseDate: new Date('2022-01-15'),
      expiryDate: new Date(now.getTime() + 60 * 24 * 60 * 60 * 1000), // 60 days from now
    },
    {
      customerId: createdCustomers[0].id,
      serialNumber: 'FE-002',
      type: ExtinguisherType.CO2,
      purchaseDate: new Date('2022-06-10'),
      expiryDate: new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000), // 7 days (expiring soon)
    },
    {
      customerId: createdCustomers[1].id,
      serialNumber: 'FE-003',
      type: ExtinguisherType.FOAM,
      purchaseDate: new Date('2021-03-20'),
      expiryDate: new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000), // 5 days ago (expired)
    },
    {
      customerId: createdCustomers[1].id,
      serialNumber: 'FE-004',
      type: ExtinguisherType.WATER,
      purchaseDate: new Date('2023-01-01'),
      expiryDate: new Date(now.getTime() + 180 * 24 * 60 * 60 * 1000),
    },
    {
      customerId: createdCustomers[2].id,
      serialNumber: 'FE-005',
      type: ExtinguisherType.WET_CHEMICAL,
      purchaseDate: new Date('2022-09-15'),
      expiryDate: new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000), // 14 days (expiring soon)
    },
    {
      customerId: createdCustomers[3].id,
      serialNumber: 'FE-006',
      type: ExtinguisherType.CLEAN_AGENT,
      purchaseDate: new Date('2023-05-01'),
      expiryDate: new Date(now.getTime() + 365 * 24 * 60 * 60 * 1000),
    },
  ];

  for (const ext of extinguishersData) {
    const daysLeft = Math.ceil((ext.expiryDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    const status =
      daysLeft <= 0 ? 'EXPIRED' : daysLeft <= 30 ? 'EXPIRING_SOON' : 'ACTIVE';

    await prisma.fireExtinguisher.create({
      data: { ...ext, status: status as any },
    });
    console.log(`✅ Extinguisher ${ext.serialNumber} created (${status})`);
  }

  // Sample notifications
  const users = await prisma.user.findMany({ where: { role: Role.CUSTOMER } });
  for (const user of users) {
    await prisma.notification.create({
      data: {
        userId: user.id,
        title: 'Welcome to FireGuard',
        message: 'Your account has been set up successfully. You can now track your fire extinguishers.',
        isRead: false,
      },
    });
  }

  console.log('✅ Sample notifications created');
  console.log('\n🎉 Seed completed successfully!');
  console.log('\n📋 Login Credentials:');
  console.log('  Admin:    admin@fireguard.com / Admin123@');
  console.log('  Customer: john.doe@school.com / Customer123@');
  console.log('  Customer: manager@grandhotel.com / Customer123@');
}

seed()
  .catch((e) => {
    console.error('Seed failed:', e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
