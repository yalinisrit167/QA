import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { analyticsApi } from '../analytics/analyticsApi.js';
import { Card } from '../../shared/components/Card.jsx';
import { Badge } from '../../shared/components/Badge.jsx';
import { Button } from '../../shared/components/Button.jsx';
import { LoadingState, EmptyState, ErrorState } from '../../shared/components/States.jsx';
import styles from './KnowledgeGraphPage.module.css';

const NODE_COLORS = {
  TAG: '#714B67',
  QUESTION: '#3B82F6',
  UNANSWERED_QUESTION: '#F59E0B',
  CONTRIBUTOR: '#22C55E'
};

export function KnowledgeGraphPage() {
  const [graph, setGraph] = useState(null);
  const [selectedNode, setSelectedNode] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadGraph = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await analyticsApi.getKnowledgeGraph();
      setGraph(res.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadGraph();
  }, []);

  const layout = useMemo(() => {
    if (!graph || !graph.nodes?.length) return { positioned: new Map(), edges: [], height: 420 };

    const tags = graph.nodes.filter((n) => n.type === 'TAG');
    const questions = graph.nodes.filter(
      (n) => n.type === 'QUESTION' || n.type === 'UNANSWERED_QUESTION'
    );
    const contributors = graph.nodes.filter((n) => n.type === 'CONTRIBUTOR');

    const maxCol = Math.max(tags.length, questions.length, contributors.length, 1);
    const height = Math.max(420, maxCol * 68 + 60);

    const positioned = new Map();
    const placeColumn = (items, x) => {
      const step = height / (items.length + 1);
      items.forEach((node, idx) => {
        positioned.set(node.id, { ...node, x, y: (idx + 1) * step });
      });
    };

    placeColumn(tags, 140);
    placeColumn(questions, 460);
    placeColumn(contributors, 780);

    return { positioned, edges: graph.edges || [], height };
  }, [graph]);

  if (loading) return <LoadingState message="Constructing Knowledge Contribution Graph..." />;
  if (error) return <ErrorState message={error} onRetry={loadGraph} />;

  if (!graph || graph.nodes.length === 0) {
    return (
      <EmptyState
        title="Insufficient data for Knowledge Graph"
        description="Ask questions, add topic tags, and contribute answers to visualize how topics, questions, and contributors connect."
        action={
          <Link to="/ask">
            <Button>Ask First Question</Button>
          </Link>
        }
      />
    );
  }

  const connectedEdges = selectedNode
    ? layout.edges.filter((e) => e.source === selectedNode.id || e.target === selectedNode.id)
    : [];

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Knowledge Contribution Graph</h1>
          <p className="page-subtitle">
            Visualizing live relationships across{' '}
            <strong className="metric-value">{graph.stats.tags}</strong> topics,{' '}
            <strong className="metric-value">{graph.stats.questions}</strong> questions, and{' '}
            <strong className="metric-value">{graph.stats.contributors}</strong> contributors.
          </p>
        </div>
      </div>

      <div className={styles.legend}>
        <span className={styles.legendItem}>
          <span className={styles.dot} style={{ backgroundColor: NODE_COLORS.TAG }} />
          Topic Tag
        </span>
        <span className={styles.legendItem}>
          <span className={styles.dot} style={{ backgroundColor: NODE_COLORS.QUESTION }} />
          Answered Question
        </span>
        <span className={styles.legendItem}>
          <span className={styles.dot} style={{ backgroundColor: NODE_COLORS.UNANSWERED_QUESTION }} />
          Unanswered Gap
        </span>
        <span className={styles.legendItem}>
          <span className={styles.dot} style={{ backgroundColor: NODE_COLORS.CONTRIBUTOR }} />
          Contributor
        </span>
      </div>

      <div className={styles.grid}>
        <Card padding="sm" className={styles.canvasCard}>
          <svg
            viewBox={`0 0 920 ${layout.height}`}
            className={styles.svg}
            role="img"
            aria-label="Knowledge Contribution Graph"
          >
            <text x="140" y="24" textAnchor="middle" className={styles.colHeader}>
              TOPICS
            </text>
            <text x="460" y="24" textAnchor="middle" className={styles.colHeader}>
              QUESTIONS
            </text>
            <text x="780" y="24" textAnchor="middle" className={styles.colHeader}>
              CONTRIBUTORS
            </text>

            {layout.edges.map((edge, idx) => {
              const s = layout.positioned.get(edge.source);
              const t = layout.positioned.get(edge.target);
              if (!s || !t) return null;
              const isHighlighted =
                selectedNode && (edge.source === selectedNode.id || edge.target === selectedNode.id);

              return (
                <line
                  key={`${edge.source}-${edge.target}-${idx}`}
                  x1={s.x}
                  y1={s.y}
                  x2={t.x}
                  y2={t.y}
                  stroke={isHighlighted ? '#714B67' : '#CBD5E1'}
                  strokeWidth={isHighlighted ? 2.4 : 1.2}
                  strokeOpacity={selectedNode && !isHighlighted ? 0.2 : 0.85}
                />
              );
            })}

            {Array.from(layout.positioned.values()).map((node) => {
              const isSelected = selectedNode?.id === node.id;
              const radius = node.type === 'TAG' ? 14 : 11;
              return (
                <g
                  key={node.id}
                  transform={`translate(${node.x}, ${node.y})`}
                  className={styles.nodeGroup}
                  onClick={() => setSelectedNode(node)}
                >
                  <circle
                    r={isSelected ? radius + 3 : radius}
                    fill={NODE_COLORS[node.type] || '#6C757D'}
                    stroke={isSelected ? '#1E293B' : '#FFFFFF'}
                    strokeWidth={isSelected ? 3 : 2}
                  />
                  <text y={radius + 15} textAnchor="middle" className={styles.nodeLabel}>
                    {node.label}
                  </text>
                </g>
              );
            })}
          </svg>
        </Card>

        <Card padding="md">
          <h2 className={styles.inspectorTitle}>Node Inspector</h2>
          {!selectedNode ? (
            <p className={styles.inspectorHint}>
              Click any topic, question, or contributor node in the graph to inspect its connections.
            </p>
          ) : (
            <div className={styles.inspectorBody}>
              <Badge variant="primary">{selectedNode.type.replace('_', ' ')}</Badge>
              <div className={styles.selectedTitle}>
                {selectedNode.fullTitle || selectedNode.label}
              </div>
              <div className={styles.connectionsCount}>
                <strong className="metric-value">{connectedEdges.length}</strong> direct connections
              </div>
              {(selectedNode.type === 'QUESTION' || selectedNode.type === 'UNANSWERED_QUESTION') && (
                <Link to={`/questions/${selectedNode.entityId}`}>
                  <Button size="sm">Open Question</Button>
                </Link>
              )}
              {selectedNode.type === 'TAG' && (
                <Link to={`/feed?tag=${encodeURIComponent(selectedNode.label.replace('#', ''))}`}>
                  <Button size="sm">Filter by Topic</Button>
                </Link>
              )}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
