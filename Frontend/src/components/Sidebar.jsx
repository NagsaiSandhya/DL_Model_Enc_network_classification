import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { IconGrid, IconUpload, IconHistory, IconInfo, IconChevrons, IconWave } from './icons.jsx';

const LINKS = [
  { to: '/', label: 'Dashboard', Icon: IconGrid },
  { to: '/analyze', label: 'Analyze Traffic', Icon: IconUpload },
  { to: '/history', label: 'Analysis History', Icon: IconHistory },
  { to: '/about', label: 'About Project', Icon: IconInfo },
];

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  return (
    <aside className={`sidebar${collapsed ? ' collapsed' : ''}`} aria-label="Main navigation">
      <div className="side-brand">
        <span className="side-brand-mark" aria-hidden="true">
          <IconWave />
        </span>
        <span className="side-brand-text">
          Traffic Classifier
          <small>Encrypted traffic insights</small>
        </span>
      </div>
      <nav className="side-nav" aria-label="Pages">
        {LINKS.map(({ to, label, Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) => (isActive ? 'side-link active' : 'side-link')}
            title={collapsed ? label : undefined}
          >
            <Icon />
            <span className="side-label">{label}</span>
          </NavLink>
        ))}
      </nav>
      <button
        type="button"
        className="side-collapse"
        onClick={() => setCollapsed((c) => !c)}
        aria-expanded={!collapsed}
        aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
      >
        <IconChevrons collapsed={collapsed} />
        <span className="side-label">{collapsed ? 'Expand' : 'Collapse'}</span>
      </button>
    </aside>
  );
}
