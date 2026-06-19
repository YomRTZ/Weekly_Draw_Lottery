export const ROLES = {
  SUPER_ADMIN: 'super_admin',
  ADMIN: 'admin',
  MANAGER: 'manager',
  USER: 'user'
};

export const PERMISSIONS = {
  MANAGE_DRAWS: 'manage_draws',
  MANAGE_TICKETS: 'manage_tickets',
  MANAGE_USERS: 'manage_users',
  VIEW_REPORTS: 'view_reports',
  TRIGGER_DRAW: 'trigger_draw',
  MANAGE_SETTINGS: 'manage_settings'
};

export const DRAW_STATUS = {
  UPCOMING: 'upcoming',
  LIVE: 'live',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled'
};

export const TICKET_STATUS = {
  ACTIVE: 'active',
  WON: 'won',
  LOST: 'lost'
};

export const APP_ROUTES = {
  // Auth
  LOGIN: '/login',
  OTP_LOGIN: '/otp-login',
  UNAUTHORIZED: '/unauthorized',
  
  // Admin
  ADMIN_HOME: '/admin',
  ADMIN_DASHBOARD: '/admin/dashboard',
  ADMIN_DRAWS: '/admin/draws',
  ADMIN_TICKETS: '/admin/tickets',
  ADMIN_USERS: '/admin/users',
  ADMIN_REPORTS: '/admin/reports',
  ADMIN_SETTINGS: '/admin/settings',
  
  // User
  USER_HOME: '/',
  USER_BUY_TICKETS: '/buy-tickets',
  USER_MY_TICKETS: '/my-tickets',
  USER_DRAW_RESULTS: '/draw-results',
  USER_PROFILE: '/profile'
};

export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: '/auth/login',
    OTP_REQUEST: '/auth/otp-request',
    OTP_VERIFY: '/auth/otp-verify',
    LOGOUT: '/auth/logout',
    REFRESH: '/auth/refresh'
  },
  DRAWS: {
    LIST: '/draws',
    CREATE: '/draws',
    UPDATE: '/draws/:id',
    TRIGGER: '/draws/:id/trigger',
    HISTORY: '/draws/history'
  },
  TICKETS: {
    LIST: '/tickets',
    PURCHASE: '/tickets/purchase',
    MY_TICKETS: '/tickets/my',
    VERIFY: '/tickets/verify'
  },
  USERS: {
    LIST: '/users',
    UPDATE: '/users/:id',
    PROFILE: '/users/profile'
  }
};