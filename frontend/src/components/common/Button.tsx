import React from 'react';

export type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'success' | 'warning' | 'outline';
export type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'primary',
  size = 'md',
  isLoading = false,
  disabled,
  style,
  ...props
}) => {
  const getVariantStyles = (): React.CSSProperties => {
    switch (variant) {
      case 'primary':
        return { background: 'var(--accent-color)', color: '#0f172a', border: 'none' };
      case 'secondary':
        return { background: 'var(--border-color)', color: 'var(--text-color)', border: 'none' };
      case 'danger':
        return { background: '#ef4444', color: '#ffffff', border: 'none' };
      case 'success':
        return { background: '#22c55e', color: '#0f172a', border: 'none' };
      case 'warning':
        return { background: '#f59e0b', color: '#0f172a', border: 'none' };
      case 'outline':
        return { background: 'transparent', color: 'var(--accent-color)', border: '1px solid var(--accent-color)' };
      default:
        return {};
    }
  };

  const getSizeStyles = (): React.CSSProperties => {
    switch (size) {
      case 'sm':
        return { padding: '0.35rem 0.7rem', fontSize: '0.8rem' };
      case 'lg':
        return { padding: '0.75rem 1.5rem', fontSize: '1rem' };
      case 'md':
      default:
        return { padding: '0.55rem 1.1rem', fontSize: '0.9rem' };
    }
  };

  return (
    <button
      disabled={disabled || isLoading}
      style={{
        borderRadius: '6px',
        fontWeight: 700,
        cursor: disabled || isLoading ? 'not-allowed' : 'pointer',
        opacity: disabled || isLoading ? 0.65 : 1,
        transition: 'all 0.15s ease-in-out',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '0.5rem',
        ...getVariantStyles(),
        ...getSizeStyles(),
        ...style,
      }}
      {...props}
    >
      {isLoading ? 'Loading...' : children}
    </button>
  );
};

export default Button;
