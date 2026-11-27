import React from 'react';
import { useApp } from '../context/AppContext';

export default function Toast() {
  const { toast } = useApp();
  return (
    <div className={`toast${toast.visible ? ' show' : ''}`} role="status" aria-live="polite">
      <span className="dot" />
      <span>{toast.text}</span>
    </div>
  );
}
