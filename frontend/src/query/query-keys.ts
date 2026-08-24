export const queryKeys = {
  tasks: {
    list: (filters: unknown) => ["tasks", "list", filters] as const,
    detail: (id: string) => ["tasks", "detail", id] as const,
    updates: (id: string) => ["tasks", "updates", id] as const,
  },
  notifications: {
    list: () => ["notifications", "list"] as const,
    unreadCount: () => ["notifications", "unread-count"] as const,
  },
  provinces: {
    list: () => ["provinces", "list"] as const,
  },
  terms: {
    list: () => ["terms", "list"] as const,
  },
  users: {
    list: (filters: unknown) => ["users", "list", filters] as const,
  },
  reports: {
    summary: () => ["reports", "summary"] as const,
    overdue: () => ["reports", "overdue"] as const,
    byProvince: () => ["reports", "by-province"] as const,
    byTerm: () => ["reports", "by-term"] as const,
  },
};
