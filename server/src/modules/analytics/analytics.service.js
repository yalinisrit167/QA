import { analyticsRepository } from './analytics.repository.js';

export const analyticsService = {
  async getKnowledgeGaps() {
    const [tags, summary] = await Promise.all([
      analyticsRepository.getTagQuestionStats(),
      analyticsRepository.getRecentActivityCounts()
    ]);

    const now = Date.now();
    const tagGaps = tags
      .map((tag) => {
        const questions = tag.questions.map((qt) => qt.question);
        const totalQuestions = questions.length;
        const unanswered = questions.filter((q) => q.answers.length === 0);
        const unansweredCount = unanswered.length;
        const noAcceptedCount = questions.filter((q) => !q.acceptedAnswerId).length;
        const unansweredRate =
          totalQuestions > 0 ? Math.round((unansweredCount / totalQuestions) * 100) : 0;

        const oldestUnansweredDays =
          unanswered.length > 0
            ? Math.max(
                ...unanswered.map((q) =>
                  Math.floor((now - new Date(q.createdAt).getTime()) / (1000 * 60 * 60 * 24))
                )
              )
            : 0;

        let severity = 'HEALTHY';
        if (unansweredCount > 0 && (unansweredRate >= 50 || oldestUnansweredDays >= 7)) {
          severity = 'CRITICAL';
        } else if (unansweredCount > 0 || noAcceptedCount > totalQuestions / 2) {
          severity = 'MODERATE';
        }

        return {
          tagId: tag.id,
          tagName: tag.name,
          totalQuestions,
          unansweredCount,
          noAcceptedCount,
          unansweredRate,
          oldestUnansweredDays,
          severity,
          sampleUnanswered: unanswered.slice(0, 3).map((q) => ({
            id: q.id,
            title: q.title,
            createdAt: q.createdAt
          }))
        };
      })
      .filter((t) => t.totalQuestions > 0)
      .sort((a, b) => b.unansweredCount - a.unansweredCount || b.totalQuestions - a.totalQuestions);

    return {
      summary,
      gaps: tagGaps
    };
  },

  async getContributions() {
    const [tags, summary] = await Promise.all([
      analyticsRepository.getTagQuestionStats(),
      analyticsRepository.getRecentActivityCounts()
    ]);

    const topicBreakdown = tags
      .map((tag) => {
        const questions = tag.questions.map((qt) => qt.question);
        const answerCount = questions.reduce((sum, q) => sum + q.answers.length, 0);
        return {
          tagName: tag.name,
          questions: questions.length,
          answers: answerCount
        };
      })
      .filter((t) => t.questions > 0)
      .sort((a, b) => b.questions + b.answers - (a.questions + a.answers));

    return {
      summary,
      topicBreakdown
    };
  },

  async getRecommendations(userId) {
    const followedTagIds = await analyticsRepository.getFollowedTagIds(userId);
    const [{ questions }, topContributors] = await Promise.all([
      analyticsRepository.getRecommendedQuestions({ followedTagIds, userId }),
      analyticsRepository.getTopTopicContributors(5)
    ]);

    const followedSet = new Set(followedTagIds);

    const scored = questions.map((q) => {
      const qTagIds = q.tags.map((qt) => qt.tag.id);
      const matchedFollowed = qTagIds.filter((id) => followedSet.has(id)).length;
      const isUnanswered = q.answers.length === 0;
      const totalVotes = q.answers.reduce((s, a) => s + a.voteScore, 0);

      let reason = 'Popular discussion';
      let score = totalVotes + q.viewCount * 0.1;

      if (matchedFollowed > 0 && isUnanswered) {
        reason = 'Unanswered in a topic you follow';
        score += 50 * matchedFollowed;
      } else if (matchedFollowed > 0) {
        reason = 'Matches your followed topics';
        score += 30 * matchedFollowed;
      } else if (isUnanswered) {
        reason = 'Needs community answer';
        score += 15;
      }

      return {
        id: q.id,
        title: q.title,
        plainText: q.plainText,
        answerCount: q.answers.length,
        totalVotes,
        hasAcceptedAnswer: Boolean(q.acceptedAnswerId),
        author: q.author,
        tags: q.tags.map((qt) => qt.tag),
        createdAt: q.createdAt,
        reason,
        _score: score
      };
    });

    scored.sort((a, b) => b._score - a._score);

    return {
      followedTagCount: followedTagIds.length,
      recommendedQuestions: scored.slice(0, 8).map(({ _score, ...rest }) => rest),
      unansweredOpportunities: scored.filter((q) => q.answerCount === 0).slice(0, 5),
      topContributors: topContributors.map((u) => ({
        id: u.id,
        name: u.name,
        avatarUrl: u.avatarUrl,
        reputation: u.reputation,
        answerCount: u._count.answers,
        questionCount: u._count.questions
      }))
    };
  },

  async getKnowledgeGraph() {
    const { tags, questions } = await analyticsRepository.getGraphData();

    if (questions.length === 0) {
      return { nodes: [], edges: [], stats: { tags: 0, questions: 0, contributors: 0 } };
    }

    const nodeMap = new Map();
    const edgeSet = new Set();
    const edges = [];

    const addEdge = (source, target, relation) => {
      const key = `${source}->${target}:${relation}`;
      if (!edgeSet.has(key)) {
        edgeSet.add(key);
        edges.push({ source, target, relation });
      }
    };

    for (const tag of tags) {
      if (tag._count.questions > 0) {
        nodeMap.set(`tag:${tag.id}`, {
          id: `tag:${tag.id}`,
          entityId: tag.id,
          label: `#${tag.name}`,
          type: 'TAG',
          weight: tag._count.questions
        });
      }
    }

    for (const q of questions) {
      const qNodeId = `question:${q.id}`;
      const isUnanswered = q.answers.length === 0;
      nodeMap.set(qNodeId, {
        id: qNodeId,
        entityId: q.id,
        label: q.title.length > 42 ? `${q.title.slice(0, 40)}...` : q.title,
        fullTitle: q.title,
        type: isUnanswered ? 'UNANSWERED_QUESTION' : 'QUESTION',
        weight: Math.max(1, q.answers.length + 1)
      });

      const authorNodeId = `user:${q.author.id}`;
      if (!nodeMap.has(authorNodeId)) {
        nodeMap.set(authorNodeId, {
          id: authorNodeId,
          entityId: q.author.id,
          label: q.author.name,
          type: 'CONTRIBUTOR',
          weight: Math.max(1, Math.round(q.author.reputation / 100))
        });
      }
      addEdge(authorNodeId, qNodeId, 'ASKED');

      for (const qt of q.tags) {
        const tagNodeId = `tag:${qt.tag.id}`;
        if (!nodeMap.has(tagNodeId)) {
          nodeMap.set(tagNodeId, {
            id: tagNodeId,
            entityId: qt.tag.id,
            label: `#${qt.tag.name}`,
            type: 'TAG',
            weight: 1
          });
        }
        addEdge(tagNodeId, qNodeId, 'TAGGED');
      }

      for (const ans of q.answers) {
        const ansAuthorId = `user:${ans.author.id}`;
        if (!nodeMap.has(ansAuthorId)) {
          nodeMap.set(ansAuthorId, {
            id: ansAuthorId,
            entityId: ans.author.id,
            label: ans.author.name,
            type: 'CONTRIBUTOR',
            weight: Math.max(1, Math.round(ans.author.reputation / 100))
          });
        }
        addEdge(ansAuthorId, qNodeId, ans.isAccepted ? 'ACCEPTED_ANSWER' : 'ANSWERED');
      }
    }

    const nodes = Array.from(nodeMap.values());
    return {
      nodes,
      edges,
      stats: {
        tags: nodes.filter((n) => n.type === 'TAG').length,
        questions: nodes.filter((n) => n.type === 'QUESTION' || n.type === 'UNANSWERED_QUESTION').length,
        contributors: nodes.filter((n) => n.type === 'CONTRIBUTOR').length
      }
    };
  }
};
