import React from 'react';

interface BadgeProps {
  label: string;
  variant?: 'status' | 'role';
  status?: string;
  style?: React.CSSProperties;
}

export const Badge: React.FC<BadgeProps> = ({ label, variant = 'status', status, style }) => {
  const getBadgeStyles = (): React.CSSProperties => {
    const key = status || label;
    switch (key) {
      case 'Draft':
        return { background: 'rgba(56, 189, 248, 0.15)', color: '#38bdf8', border: '1px solid #38bdf8' };
      case 'Submitted':
        return { background: 'rgba(245, 158, 11, 0.15)', color: '#fde047', border: '1px solid #f59e0b' };
      case 'Approved':
        return { background: 'rgba(59, 130, 246, 0.15)', color: '#93c5fd', border: '1px solid #3b82f6' };
      case 'Rejected':
        return { background: 'rgba(239, 68, 68, 0.15)', color: '#fca5a5', border: '1px solid #ef4444' };
      case 'Published':
        return { background: 'rgba(34, 197, 94, 0.15)', color: '#86efac', border: '1px solid #22c55e' };
      case 'Archived':
        return { background: 'rgba(148, 163, 184, 0.15)', color: '#cbd5e1', border: '1px solid #94a3b8' };
      case 'author':
      case 'reviewer':
      case 'admin':
      case 'viewer':
        return { background: 'var(--accent-color)', color: '#0f172a', textTransform: 'uppercase' };
      default:
        return { background: 'rgba(148, 163, 184, 0.15)', color: '#cbd5e1', border: '1px solid #94a3b8' };
    }
  };

  return (
    <span
      style={{
        padding: '0.2rem 0.6rem',
        borderRadius: '12px',
        fontSize: '0.75rem',
        fontWeight: 700,
        display: 'inline-block',
        ...getBadgeStyles(),
        ...style,
      }}
    >
      {label}
    </span>
  );
};

export default Badge;
