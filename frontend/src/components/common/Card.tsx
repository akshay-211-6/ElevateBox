import React from 'react';

interface CardProps {
  children: React.ReactNode;
  style?: React.CSSProperties;
  className?: string;
}

export const Card: React.FC<CardProps> = ({ children, style }) => {
  return (
    <div
      style={{
        background: 'var(--card-bg)',
        border: '1px solid var(--border-color)',
        borderRadius: '12px',
        padding: '1.5rem 2rem',
        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
        ...style,
      }}
    >
      {children}
    </div>
  );
};

interface StatCardProps {
  title: string;
  value: number | string;
  icon?: string;
  color?: string;
}

export const StatCard: React.FC<StatCardProps> = ({ title, value, color = 'var(--accent-color)' }) => {
  return (
    <Card style={{ flex: 1, minWidth: '180px' }}>
      <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600 }}>{title}</div>
      <div style={{ fontSize: '2rem', fontWeight: 800, color, marginTop: '0.4rem' }}>{value}</div>
    </Card>
  );
};

export default Card;
