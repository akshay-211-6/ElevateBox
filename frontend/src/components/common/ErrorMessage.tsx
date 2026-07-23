import React from 'react';

interface ErrorMessageProps {
  message: string | null;
  onDismiss?: () => void;
}

export const ErrorMessage: React.FC<ErrorMessageProps> = ({ message, onDismiss }) => {
  if (!message) return null;

  return (
    <div
      style={{
        background: 'rgba(239, 68, 68, 0.15)',
        border: '1px solid #ef4444',
        color: '#fca5a5',
        padding: '0.85rem 1.25rem',
        borderRadius: '8px',
        fontSize: '0.9rem',
        marginBottom: '1.25rem',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
      }}
    >
      <span>{message}</span>
      {onDismiss && (
        <button
          onClick={onDismiss}
          style={{
            background: 'transparent',
            border: 'none',
            color: '#fca5a5',
            fontSize: '1.2rem',
            cursor: 'pointer',
            marginLeft: '1rem',
          }}
        >
          &times;
        </button>
      )}
    </div>
  );
};

export default ErrorMessage;
