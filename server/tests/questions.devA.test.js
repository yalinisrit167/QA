import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
import { FIXTURE_IDS } from '../src/shared/fixtures.js';

vi.mock('../src/config/db.js', () => {
  const mockQuestion = {
    id: FIXTURE_IDS.QUESTIONS.Q1,
    title: 'How to prevent infinite re-renders in React useEffect?',
    content: { type: 'doc', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Details about useEffect loop.' }] }] },
    plainText: 'Details about useEffect loop.',
    authorId: FIXTURE_IDS.USERS.ALICE,
    acceptedAnswerId: null,
    viewCount: 10,
    isRemoved: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    author: { id: FIXTURE_IDS.USERS.ALICE, name: 'Alice Chen', avatarUrl: null, reputation: 420 },
    tags: [{ tag: { id: FIXTURE_IDS.TAGS.REACT, name: 'react' } }],
    answers: []
  };

  return {
    prisma: {
      question: {
        findMany: vi.fn().mockResolvedValue([mockQuestion]),
        count: vi.fn().mockResolvedValue(1),
        findFirst: vi.fn().mockResolvedValue(mockQuestion),
        create: vi.fn().mockResolvedValue(mockQuestion),
        update: vi.fn().mockResolvedValue(mockQuestion)
      },
      tag: {
        findMany: vi.fn().mockResolvedValue([
          {
            id: FIXTURE_IDS.TAGS.REACT,
            name: 'react',
            description: 'React library',
            createdAt: new Date().toISOString(),
            _count: { questions: 1, followers: 1 },
            questions: [
              {
                question: {
                  id: FIXTURE_IDS.QUESTIONS.Q1,
                  title: mockQuestion.title,
                  createdAt: mockQuestion.createdAt,
                  acceptedAnswerId: null,
                  answers: []
                }
              }
            ]
          }
        ]),
        upsert: vi.fn().mockResolvedValue({ id: FIXTURE_IDS.TAGS.REACT, name: 'react' })
      },
      answer: {
        findFirst: vi.fn().mockResolvedValue({
          id: FIXTURE_IDS.ANSWERS.A2,
          questionId: FIXTURE_IDS.QUESTIONS.Q2,
          authorId: FIXTURE_IDS.USERS.ALICE,
          voteScore: 3,
          isRemoved: false,
          question: {
            id: FIXTURE_IDS.QUESTIONS.Q2,
            authorId: FIXTURE_IDS.USERS.BOB,
            title: 'Prisma pooling',
            acceptedAnswerId: null,
            isRemoved: false,
            tags: []
          }
        }),
        count: vi.fn().mockResolvedValue(0)
      },
      vote: {
        findUnique: vi.fn().mockResolvedValue(null)
      }
    }
  };
});

import { createApp } from '../src/app.js';

const app = createApp();

describe('Developer A – Independent Q&A & Analytics API', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('GET /api/v1/health returns ok with mockAuth status', async () => {
    const res = await request(app).get('/api/v1/health');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.status).toBe('ok');
  });

  it('GET /api/v1/questions returns paginated questions', async () => {
    const res = await request(app).get('/api/v1/questions');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.data)).toBe(true);
    expect(res.body.data[0].title).toContain('useEffect');
  });

  it('POST /api/v1/questions rejects invalid short title', async () => {
    const res = await request(app).post('/api/v1/questions').send({
      title: 'Short',
      content: { type: 'doc', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Valid body text here.' }] }] },
      tags: ['react']
    });
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it('POST /api/v1/questions creates question using mock auth', async () => {
    const res = await request(app).post('/api/v1/questions').send({
      title: 'How to prevent infinite re-renders in React useEffect?',
      content: {
        type: 'doc',
        content: [
          {
            type: 'paragraph',
            content: [{ type: 'text', text: 'I am seeing repeated fetches inside useEffect.' }]
          }
        ]
      },
      tags: ['react']
    });
    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.id).toBe(FIXTURE_IDS.QUESTIONS.Q1);
  });

  it('POST /api/v1/answers/:id/vote prevents self-voting', async () => {
    const res = await request(app)
      .post(`/api/v1/answers/${FIXTURE_IDS.ANSWERS.A2}/vote`)
      .send({ value: 1 });
    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/cannot vote on your own answer/i);
  });

  it('POST /api/v1/answers/:id/accept forbids non-question-author', async () => {
    const res = await request(app).post(`/api/v1/answers/${FIXTURE_IDS.ANSWERS.A2}/accept`);
    expect(res.status).toBe(403);
    expect(res.body.message).toMatch(/only the question author/i);
  });

  it('GET /api/v1/analytics/knowledge-gaps returns gap metrics', async () => {
    const res = await request(app).get('/api/v1/analytics/knowledge-gaps');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.gaps.length).toBeGreaterThan(0);
    expect(res.body.data.gaps[0].tagName).toBe('react');
  });

  it('GET /api/v1/knowledge-graph returns nodes and edges', async () => {
    const res = await request(app).get('/api/v1/knowledge-graph');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.data.nodes)).toBe(true);
    expect(Array.isArray(res.body.data.edges)).toBe(true);
  });
});
