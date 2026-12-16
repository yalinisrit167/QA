import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { FIXTURE_IDS } from '../src/shared/fixtures.js';

const prisma = new PrismaClient();

function tiptapDoc(paragraphs) {
  return {
    type: 'doc',
    content: paragraphs.map((text) => ({
      type: 'paragraph',
      content: [{ type: 'text', text }]
    }))
  };
}

async function main() {
  const passwordHash = await bcrypt.hash('Password123!', 10);

  // 1. Seed Users
  const alice = await prisma.user.upsert({
    where: { id: FIXTURE_IDS.USERS.ALICE },
    update: {},
    create: {
      id: FIXTURE_IDS.USERS.ALICE,
      email: 'alice@stackit.dev',
      passwordHash,
      name: 'Alice Chen',
      bio: 'Senior Frontend Architect focusing on React, TypeScript, and performance.',
      role: 'USER',
      status: 'ACTIVE',
      reputation: 420
    }
  });

  const bob = await prisma.user.upsert({
    where: { id: FIXTURE_IDS.USERS.BOB },
    update: {},
    create: {
      id: FIXTURE_IDS.USERS.BOB,
      email: 'bob@stackit.dev',
      passwordHash,
      name: 'Bob Martinez',
      bio: 'Backend & PostgreSQL Engineer. Loves Prisma and query optimization.',
      role: 'USER',
      status: 'ACTIVE',
      reputation: 185
    }
  });

  await prisma.user.upsert({
    where: { id: FIXTURE_IDS.USERS.CAROL },
    update: {},
    create: {
      id: FIXTURE_IDS.USERS.CAROL,
      email: 'carol@stackit.dev',
      passwordHash,
      name: 'Carol Admin',
      bio: 'Platform Administrator & Community Moderator.',
      role: 'ADMIN',
      status: 'ACTIVE',
      reputation: 950
    }
  });

  // 2. Seed Tags
  const tagRecords = [
    { id: FIXTURE_IDS.TAGS.REACT, name: 'react', description: 'React.js library for building user interfaces' },
    { id: FIXTURE_IDS.TAGS.JAVASCRIPT, name: 'javascript', description: 'ECMAScript / JavaScript language and runtime' },
    { id: FIXTURE_IDS.TAGS.POSTGRESQL, name: 'postgresql', description: 'PostgreSQL relational database and SQL queries' },
    { id: FIXTURE_IDS.TAGS.NODEJS, name: 'nodejs', description: 'Node.js server-side JavaScript runtime' },
    { id: FIXTURE_IDS.TAGS.PRISMA, name: 'prisma', description: 'Prisma ORM for TypeScript and Node.js' }
  ];

  for (const tag of tagRecords) {
    await prisma.tag.upsert({
      where: { id: tag.id },
      update: {},
      create: tag
    });
  }

  // 3. Seed Questions
  await prisma.question.upsert({
    where: { id: FIXTURE_IDS.QUESTIONS.Q1 },
    update: {},
    create: {
      id: FIXTURE_IDS.QUESTIONS.Q1,
      title: 'How to prevent infinite re-renders in React useEffect?',
      content: tiptapDoc([
        'I have a React component fetching data inside useEffect, but updating state inside it triggers an infinite loop.',
        'What is the recommended dependency array pattern when passing an options object?'
      ]),
      plainText:
        'I have a React component fetching data inside useEffect, but updating state inside it triggers an infinite loop. What is the recommended dependency array pattern when passing an options object?',
      authorId: alice.id,
      acceptedAnswerId: FIXTURE_IDS.ANSWERS.A1,
      viewCount: 128,
      tags: {
        create: [{ tagId: FIXTURE_IDS.TAGS.REACT }, { tagId: FIXTURE_IDS.TAGS.JAVASCRIPT }]
      }
    }
  });

  await prisma.question.upsert({
    where: { id: FIXTURE_IDS.QUESTIONS.Q2 },
    update: {},
    create: {
      id: FIXTURE_IDS.QUESTIONS.Q2,
      title: 'Best practices for Prisma connection pooling in Express?',
      content: tiptapDoc([
        'When running Express in development with --watch and in production, should PrismaClient be instantiated as a singleton?',
        'How do we avoid exhausting PostgreSQL connections?'
      ]),
      plainText:
        'When running Express in development with --watch and in production, should PrismaClient be instantiated as a singleton? How do we avoid exhausting PostgreSQL connections?',
      authorId: bob.id,
      viewCount: 74,
      tags: {
        create: [
          { tagId: FIXTURE_IDS.TAGS.PRISMA },
          { tagId: FIXTURE_IDS.TAGS.NODEJS },
          { tagId: FIXTURE_IDS.TAGS.POSTGRESQL }
        ]
      }
    }
  });

  await prisma.question.upsert({
    where: { id: FIXTURE_IDS.QUESTIONS.Q3 },
    update: {},
    create: {
      id: FIXTURE_IDS.QUESTIONS.Q3,
      title: 'How to index JSONB columns in PostgreSQL for Tiptap documents?',
      content: tiptapDoc([
        'We store Tiptap rich-text documents as JSONB in PostgreSQL.',
        'Should we use a GIN index on the JSON column or maintain a separate extracted plainText column for search?'
      ]),
      plainText:
        'We store Tiptap rich-text documents as JSONB in PostgreSQL. Should we use a GIN index on the JSON column or maintain a separate extracted plainText column for search?',
      authorId: alice.id,
      viewCount: 31,
      tags: {
        create: [{ tagId: FIXTURE_IDS.TAGS.POSTGRESQL }, { tagId: FIXTURE_IDS.TAGS.PRISMA }]
      }
    }
  });

  // 4. Seed Answers
  await prisma.answer.upsert({
    where: { id: FIXTURE_IDS.ANSWERS.A1 },
    update: {},
    create: {
      id: FIXTURE_IDS.ANSWERS.A1,
      questionId: FIXTURE_IDS.QUESTIONS.Q1,
      authorId: bob.id,
      content: tiptapDoc([
        'Avoid passing newly created object literals directly into the useEffect dependency array.',
        'Instead, memoize the options object with useMemo or destructure primitive values into the dependency array.'
      ]),
      plainText:
        'Avoid passing newly created object literals directly into the useEffect dependency array. Instead, memoize the options object with useMemo or destructure primitive values into the dependency array.',
      isAccepted: true,
      voteScore: 5,
      references: ['https://react.dev/reference/react/useEffect']
    }
  });

  await prisma.answer.upsert({
    where: { id: FIXTURE_IDS.ANSWERS.A2 },
    update: {},
    create: {
      id: FIXTURE_IDS.ANSWERS.A2,
      questionId: FIXTURE_IDS.QUESTIONS.Q2,
      authorId: alice.id,
      content: tiptapDoc([
        'Export a single shared PrismaClient instance from src/config/db.js and attach it to globalThis in development so hot-reloads reuse the same pool.'
      ]),
      plainText:
        'Export a single shared PrismaClient instance from src/config/db.js and attach it to globalThis in development so hot-reloads reuse the same pool.',
      isAccepted: false,
      voteScore: 3,
      references: ['https://www.prisma.io/docs/orm/prisma-client/setup-and-configuration/databases-connections']
    }
  });

  // 5. Seed Followed Tags for Alice
  await prisma.followedTag.upsert({
    where: { userId_tagId: { userId: alice.id, tagId: FIXTURE_IDS.TAGS.REACT } },
    update: {},
    create: { userId: alice.id, tagId: FIXTURE_IDS.TAGS.REACT }
  });

  console.log('StackIt database seeded successfully.');
}

main()
  .catch((err) => {
    console.error('Seed error:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
