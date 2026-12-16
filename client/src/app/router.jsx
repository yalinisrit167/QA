import { createBrowserRouter, Navigate } from 'react-router-dom';
import { Layout } from './Layout.jsx';
import { EmptyState } from '../shared/components/States.jsx';
import { FeedPage } from '../features/questions/FeedPage.jsx';
import { AskQuestionPage } from '../features/questions/AskQuestionPage.jsx';
import { QuestionDetailPage } from '../features/questions/QuestionDetailPage.jsx';
import { SearchPage } from '../features/questions/SearchPage.jsx';
import { TagsPage } from '../features/tags/TagsPage.jsx';
import { KnowledgeGapRadarPage } from '../features/analytics/KnowledgeGapRadarPage.jsx';
import { RecommendationsPage } from '../features/analytics/RecommendationsPage.jsx';
import { KnowledgeGraphPage } from '../features/knowledge-graph/KnowledgeGraphPage.jsx';

function ModuleSlot({ title, owner }) {
  return (
    <EmptyState
      title={title}
      description={`This route is owned by ${owner} and will be connected during integration.`}
    />
  );
}

export const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    children: [
      { index: true, element: <Navigate to="/feed" replace /> },
      // Developer A routes
      { path: 'feed', element: <FeedPage /> },
      { path: 'ask', element: <AskQuestionPage /> },
      { path: 'questions/:id', element: <QuestionDetailPage /> },
      { path: 'search', element: <SearchPage /> },
      { path: 'tags', element: <TagsPage /> },
      { path: 'knowledge-gaps', element: <KnowledgeGapRadarPage /> },
      { path: 'knowledge-graph', element: <KnowledgeGraphPage /> },
      { path: 'recommendations', element: <RecommendationsPage /> },
      // Developer B routes (to be wired in Dev B phase)
      { path: 'notifications', element: <ModuleSlot title="Notifications" owner="Developer B" /> },
      { path: 'leaderboard', element: <ModuleSlot title="Leaderboard" owner="Developer B" /> },
      { path: 'admin', element: <ModuleSlot title="Admin Console" owner="Developer B" /> }
    ]
  }
]);
