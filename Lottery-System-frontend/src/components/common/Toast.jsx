import { useEffect } from 'react';
import { CheckCircle, AlertCircle, X, Info } from 'lucide-react';

const config = {
  success: { icon: CheckCircle, cls: 'bg-indigo-600 text-white' },
  error:   { icon: AlertCircle, cls: 'bg-red-500 text-white'    },
  info:    { icon: Info,        cls: 'bg-slate-700 text-white'  },
};

const Toast = ({ type = 'info', message, onClose }) => {
  useEffect(() => {
    const t = setTimeout(onClose, 5000);
    return () => clearTimeout(t);
  }, [onClose]);

  const { icon: Icon, cls } = config[type] || config.info;

  return (
    <div className={`fixed top-5 right-5 z-50 flex items-center gap-3 px-4 py-3 rounded-xl shadow-lg max-w-sm animate-slideIn ${cls}`}>
      <Icon className="w-4 h-4 flex-shrink-0" />
      <p className="text-sm font-medium flex-1">{message}</p>
      <button onClick={onClose} className="p-0.5 rounded-lg hover:bg-white/20 transition-colors flex-shrink-0">
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
};

export default Toast;
