const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // Clean existing data in reverse order of dependencies
  await prisma.goal.deleteMany();
  await prisma.session.deleteMany();
  await prisma.skill.deleteMany();
  await prisma.user.deleteMany();

  console.log('Cleared existing data.');

  // Hash passwords (all demo users share 'password123' for ease of testing)
  const passwordHash = await bcrypt.hash('password123', 10);

  // 1. Create demo users
  const user1 = await prisma.user.create({
    data: {
      name: 'Alice Smith',
      email: 'alice@example.com',
      password: passwordHash
    }
  });

  const user2 = await prisma.user.create({
    data: {
      name: 'Bob Johnson',
      email: 'bob@example.com',
      password: passwordHash
    }
  });

  const user3 = await prisma.user.create({
    data: {
      name: 'Charlie Brown',
      email: 'charlie@example.com',
      password: passwordHash
    }
  });

  console.log('Created 3 demo users.');

  // 2. Create sample skills
  // Alice's skills
  const aliceSkill1 = await prisma.skill.create({
    data: {
      name: 'JavaScript',
      category: 'Programming',
      color: '#F7DF1E',
      icon: 'logo-javascript',
      proficiency: 'INTERMEDIATE',
      userId: user1.id
    }
  });

  const aliceSkill2 = await prisma.skill.create({
    data: {
      name: 'Piano',
      category: 'Music',
      color: '#000000',
      icon: 'musical-notes',
      proficiency: 'BEGINNER',
      userId: user1.id
    }
  });

  // Bob's skills
  const bobSkill1 = await prisma.skill.create({
    data: {
      name: 'React',
      category: 'Programming',
      color: '#61DAFB',
      icon: 'logo-react',
      proficiency: 'ADVANCED',
      userId: user2.id
    }
  });

  const bobSkill2 = await prisma.skill.create({
    data: {
      name: 'Spanish',
      category: 'Languages',
      color: '#FFD700',
      icon: 'language',
      proficiency: 'INTERMEDIATE',
      userId: user2.id
    }
  });

  // Charlie's skills
  const charlieSkill1 = await prisma.skill.create({
    data: {
      name: 'Public Speaking',
      category: 'Soft Skills',
      color: '#FF5733',
      icon: 'megaphone',
      proficiency: 'BEGINNER',
      userId: user3.id
    }
  });

  const charlieSkill2 = await prisma.skill.create({
    data: {
      name: 'Node.js',
      category: 'Programming',
      color: '#339933',
      icon: 'logo-nodejs',
      proficiency: 'EXPERT',
      userId: user3.id
    }
  });

  console.log('Created sample skills.');

  // 3. Create sample sessions
  // Alice practiced JavaScript
  await prisma.session.create({
    data: {
      duration: 45,
      notes: 'Learned about ES6 Promises and Async/Await functions.',
      date: new Date(Date.now() - 24 * 60 * 60 * 1000 * 2), // 2 days ago
      skillId: aliceSkill1.id,
      userId: user1.id
    }
  });

  await prisma.session.create({
    data: {
      duration: 60,
      notes: 'Built a simple calculator using clean JS OOP patterns.',
      date: new Date(Date.now() - 24 * 60 * 60 * 1000 * 1), // 1 day ago
      skillId: aliceSkill1.id,
      userId: user1.id
    }
  });

  // Alice practiced Piano
  await prisma.session.create({
    data: {
      duration: 30,
      notes: 'Practiced scales and started learning Moonlight Sonata 1st movement.',
      date: new Date(Date.now() - 24 * 60 * 60 * 1000 * 3), // 3 days ago
      skillId: aliceSkill2.id,
      userId: user1.id
    }
  });

  // Bob practiced React
  await prisma.session.create({
    data: {
      duration: 90,
      notes: 'Implemented state management and custom hooks.',
      date: new Date(Date.now() - 24 * 60 * 60 * 1000 * 1),
      skillId: bobSkill1.id,
      userId: user2.id
    }
  });

  // 4. Create sample goals
  // Alice wants to be advanced in JS
  await prisma.goal.create({
    data: {
      targetLevel: 'ADVANCED',
      targetDate: new Date(Date.now() + 24 * 60 * 60 * 1000 * 30), // 30 days from now
      achieved: false,
      skillId: aliceSkill1.id,
      userId: user1.id
    }
  });

  // Bob wants to be expert in React
  await prisma.goal.create({
    data: {
      targetLevel: 'EXPERT',
      targetDate: new Date(Date.now() + 24 * 60 * 60 * 1000 * 60), // 60 days from now
      achieved: false,
      skillId: bobSkill1.id,
      userId: user2.id
    }
  });

  console.log('Created sample sessions and goals.');
  console.log('Seeding completed successfully.');
}

main()
  .catch((e) => {
    console.error('Error during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
