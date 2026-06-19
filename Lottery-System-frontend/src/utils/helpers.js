export const formatCurrency = (value) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(value);
};

export const formatNumber = (value) => {
  return new Intl.NumberFormat('en-US').format(value);
};

export const formatDate = (date) => {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
};

export const getStatusColor = (status) => {
  // Returns CSS classes compatible with the .badge utility in index.css
  const colors = {
    active:    'badge-success',
    completed: 'badge-indigo',
    upcoming:  'badge-warn',
    live:      'badge-danger',
    won:       'badge-success',
    lost:      'badge-slate',
    ACTIVE:    'badge-success',
    COMPLETED: 'badge-indigo',
    PENDING:   'badge-warn',
  };
  return colors[status] || 'badge-slate';
};