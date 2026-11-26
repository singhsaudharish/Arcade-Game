import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { CheckCircle2, AlertCircle, Info } from 'lucide-react';

const Toast = () => {
  const { toast } = useAuth();
  if (!toast) return null;

  const icons = {
    success: <CheckCircle2 className="w-5 h-5 text-neon-green" />,
    error: <AlertCircle className="w-5 h-5 text-neon-pink" />,
    info: <Info className="w-5 h-5 text-neon-cyan" />
  };

  const borders = {
    success: 'border-neon-green shadow-neon-green',
    error: 'border-neon-pink shadow-neon-pink',
    info: 'border-neon-cyan shadow-neon-cyan'
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 animate-bounce-in max-w-sm">
      <div
        className={`glass-cyber px-5 py-3.5 rounded-lg border flex items-center gap-3 shadow-lg ${
          borders[toast.type] || borders.info
        }`}
      >
        {icons[toast.type] || icons.info}
        <span className="text-sm font-semibold tracking-wide text-white">
          {toast.message}
        </span>
      </div>
    </div>
  );
};

export default Toast;

