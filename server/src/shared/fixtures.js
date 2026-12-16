export const FIXTURE_IDS = {
  USERS: {
    ALICE: '11111111-1111-4111-8111-111111111111',
    BOB: '22222222-2222-4222-8222-222222222222',
    CAROL: '33333333-3333-4333-8333-333333333333'
  },
  TAGS: {
    REACT: 'aaaa1111-1111-4111-8111-111111111111',
    JAVASCRIPT: 'aaaa2222-2222-4222-8222-222222222222',
    POSTGRESQL: 'aaaa3333-3333-4333-8333-333333333333',
    NODEJS: 'aaaa4444-4444-4444-8444-444444444444',
    PRISMA: 'aaaa5555-5555-4555-8555-555555555555'
  },
  QUESTIONS: {
    Q1: 'bbbb1111-1111-4111-8111-111111111111',
    Q2: 'bbbb2222-2222-4222-8222-222222222222',
    Q3: 'bbbb3333-3333-4333-8333-333333333333'
  },
  ANSWERS: {
    A1: 'cccc1111-1111-4111-8111-111111111111',
    A2: 'cccc2222-2222-4222-8222-222222222222'
  }
};

export const MOCK_USERS = {
  [FIXTURE_IDS.USERS.ALICE]: {
    id: FIXTURE_IDS.USERS.ALICE,
    email: 'alice@stackit.dev',
    name: 'Alice Chen',
    role: 'USER',
    status: 'ACTIVE',
    reputation: 420
  },
  [FIXTURE_IDS.USERS.BOB]: {
    id: FIXTURE_IDS.USERS.BOB,
    email: 'bob@stackit.dev',
    name: 'Bob Martinez',
    role: 'USER',
    status: 'ACTIVE',
    reputation: 185
  },
  [FIXTURE_IDS.USERS.CAROL]: {
    id: FIXTURE_IDS.USERS.CAROL,
    email: 'carol@stackit.dev',
    name: 'Carol Admin',
    role: 'ADMIN',
    status: 'ACTIVE',
    reputation: 950
  }
};
