import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  MessageSquare,
  PlusCircle,
  Tags,
  Radar,
  Share2,
  Sparkles,
  Trophy,
  Bell,
  Menu,
  X,
  Search,
  Shield,
  User
} from 'lucide-react';
import { useAuth } from '../shared/auth/AuthContext.jsx';
import { Button } from '../shared/components/Button.jsx';
import { Badge } from '../shared/components/Badge.jsx';
import styles from './Layout.module.css';

const NAV_ITEMS = [
  { to: '/feed', label: 'Q&A Feed', icon: MessageSquare },
  { to: '/ask', label: 'Ask Question', icon: PlusCircle },
  { to: '/tags', label: 'Tags', icon: Tags },
  { to: '/knowledge-gaps', label: 'Knowledge Gap Radar', icon: Radar },
  { to: '/knowledge-graph', label: 'Contribution Graph', icon: Share2 },
  { to: '/recommendations', label: 'For You', icon: Sparkles },
  { to: '/leaderboard', label: 'Leaderboard', icon: Trophy }
];

export function Layout() {
  const { user, isMockAuth } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    if (trimmed) {
      navigate(`/search?q=${encodeURIComponent(trimmed)}`);
    } else {
      navigate('/feed');
    }
  };

  return (
    <div className={styles.shell}>
      {sidebarOpen && (
        <div
          className={styles.overlay}
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside className={`${styles.sidebar} ${sidebarOpen ? styles.sidebarOpen : ''}`}>
        <div className={styles.brand}>
          <NavLink to="/feed" className={styles.brandLink} onClick={() => setSidebarOpen(false)}>
            <span className={styles.brandMark}>S</span>
            <span className={styles.brandName}>StackIt</span>
          </NavLink>
          <button
            type="button"
            className={styles.closeSidebarBtn}
            onClick={() => setSidebarOpen(false)}
            aria-label="Close navigation"
          >
            <X size={18} />
          </button>
        </div>

        <nav className={styles.nav} aria-label="Main navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `${styles.navItem} ${isActive ? styles.navItemActive : ''}`
                }
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}

          {user?.role === 'ADMIN' && (
            <NavLink
              to="/admin"
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `${styles.navItem} ${isActive ? styles.navItemActive : ''}`
              }
            >
              <Shield size={18} />
              <span>Admin Console</span>
            </NavLink>
          )}
        </nav>

        <div className={styles.sidebarFooter}>
          {isMockAuth && (
            <Badge variant="info" className={styles.mockBadge}>
              Mock Auth Active
            </Badge>
          )}
          <div className={styles.userSummary}>
            <div className={styles.avatar}>
              {user?.name?.charAt(0)?.toUpperCase() || <User size={14} />}
            </div>
            <div className={styles.userMeta}>
              <div className={styles.userName}>{user?.name || 'Guest'}</div>
              <div className={styles.userRep}>
                <span className="metric-value">{user?.reputation ?? 0}</span> rep
              </div>
            </div>
          </div>
        </div>
      </aside>

      <div className={styles.mainWrapper}>
        <header className={styles.topbar}>
          <button
            type="button"
            className={styles.menuBtn}
            onClick={() => setSidebarOpen(true)}
            aria-label="Open navigation"
          >
            <Menu size={20} />
          </button>

          <form className={styles.searchForm} onSubmit={handleSearch}>
            <Search size={16} className={styles.searchIcon} />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search questions, tags, or topics..."
              className={styles.searchInput}
              aria-label="Search questions"
            />
          </form>

          <div className={styles.topActions}>
            <Button size="sm" onClick={() => navigate('/ask')}>
              <PlusCircle size={15} />
              Ask Question
            </Button>
            <button
              type="button"
              className={styles.iconAction}
              onClick={() => navigate('/notifications')}
              aria-label="Notifications"
            >
              <Bell size={18} />
            </button>
          </div>
        </header>

        <main className={styles.mainContent}>
          <div className={styles.container}>
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
