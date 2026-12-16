import { createBrowserRouter, Navigate } from 'react-router-dom';
import { Layout } from './Layout.jsx';
import { EmptyState } from '../shared/components/States.jsx';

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
      // Developer A routes (to be wired in Dev A phase)
      { path: 'feed', element: <ModuleSlot title="Q&A Feed" owner="Developer A" /> },
      { path: 'ask', element: <ModuleSlot title="Ask Question" owner="Developer A" /> },
      { path: 'questions/:id', element: <ModuleSlot title="Question Details" owner="Developer A" /> },
      { path: 'search', element: <ModuleSlot title="Search Results" owner="Developer A" /> },
      { path: 'tags', element: <ModuleSlot title="Tags" owner="Developer A" /> },
      { path: 'knowledge-gaps', element: <ModuleSlot title="Knowledge Gap Radar" owner="Developer A" /> },
      { path: 'knowledge-graph', element: <ModuleSlot title="Knowledge Contribution Graph" owner="Developer A" /> },
      { path: 'recommendations', element: <ModuleSlot title="Personalized Recommendations" owner="Developer A" /> },
      // Developer B routes (to be wired in Dev B phase)
      { path: 'notifications', element: <ModuleSlot title="Notifications" owner="Developer B" /> },
      { path: 'leaderboard', element: <ModuleSlot title="Leaderboard" owner="Developer B" /> },
      { path: 'admin', element: <ModuleSlot title="Admin Console" owner="Developer B" /> }
    ]
  }
]);
