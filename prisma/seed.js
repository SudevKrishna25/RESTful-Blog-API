/**
 * Database Seed Script
 * Creates an admin user and sample data for development.
 *
 * Usage: npm run db:seed
 */

const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...\n');

  // ─── Create Admin User ──────────────────────────────────────
  const adminPassword = await bcrypt.hash('admin123', 12);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@innobytes.dev' },
    update: {},
    create: {
      username: 'admin',
      email: 'admin@innobytes.dev',
      password_hash: adminPassword,
      role: 'ADMIN',
    },
  });
  console.log(`✅ Admin user created: ${admin.email} (password: admin123)`);

  // ─── Create Regular User ───────────────────────────────────
  const userPassword = await bcrypt.hash('user123', 12);
  const user = await prisma.user.upsert({
    where: { email: 'user@innobytes.dev' },
    update: {},
    create: {
      username: 'johndoe',
      email: 'user@innobytes.dev',
      password_hash: userPassword,
      role: 'USER',
    },
  });
  console.log(`✅ Regular user created: ${user.email} (password: user123)`);

  // ─── Create Sample Posts ────────────────────────────────────
  const post1 = await prisma.post.create({
    data: {
      title: 'Getting Started with RESTful APIs',
      content:
        'REST (Representational State Transfer) is an architectural style for designing networked applications. RESTful APIs use HTTP methods like GET, POST, PUT, and DELETE to perform CRUD operations. In this comprehensive guide, we will explore the fundamentals of REST API design, best practices, and how to build scalable backend systems using Node.js and Express.',
      author_id: admin.id,
    },
  });
  console.log(`✅ Post created: "${post1.title}"`);

  const post2 = await prisma.post.create({
    data: {
      title: 'Understanding JWT Authentication',
      content:
        'JSON Web Tokens (JWT) provide a compact and self-contained way to securely transmit information between parties. JWTs are commonly used for authentication in modern web applications. This post covers how JWTs work, their structure (header, payload, signature), and how to implement JWT-based authentication in your Node.js applications with best security practices.',
      author_id: user.id,
    },
  });
  console.log(`✅ Post created: "${post2.title}"`);

  const post3 = await prisma.post.create({
    data: {
      title: 'Database Design Best Practices',
      content:
        'Good database design is crucial for building scalable applications. This post covers normalization, indexing strategies, foreign key constraints, cascade behaviors, and how to design efficient schemas for relational databases like PostgreSQL. We will also discuss common anti-patterns and how to avoid them in production systems.',
      author_id: admin.id,
    },
  });
  console.log(`✅ Post created: "${post3.title}"`);

  // ─── Create Sample Comments ─────────────────────────────────
  await prisma.comment.createMany({
    data: [
      {
        post_id: post1.id,
        content: 'Excellent introduction to REST APIs! Very clear and comprehensive.',
        author_id: user.id,
      },
      {
        post_id: post1.id,
        content: 'This helped me understand the basics. Looking forward to more advanced topics!',
        author_id: user.id,
      },
      {
        post_id: post2.id,
        content: 'Great explanation of JWT! The security tips are very useful.',
        author_id: admin.id,
      },
      {
        post_id: post3.id,
        content: 'Database design is often overlooked. Thanks for this detailed guide.',
        author_id: user.id,
      },
    ],
  });
  console.log('✅ Sample comments created');

  console.log('\n🎉 Database seeding completed successfully!');
  console.log('\n📋 Test Credentials:');
  console.log('   Admin: admin@innobytes.dev / admin123');
  console.log('   User:  user@innobytes.dev / user123');
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error('❌ Seeding failed:', e);
    await prisma.$disconnect();
    process.exit(1);
  });
