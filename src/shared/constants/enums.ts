// shared/constants/enums.ts

export const USER_ROLES = {
  ADMIN: "ADMIN",
  STAFF: "STAFF",
} as const;

export const PAYMENT_METHODS = {
  CASH: "CASH",
  TRANSFER: "TRANSFER",
  DEBT: "DEBT",
} as const;

export const ORDER_STATUSES = {
  COMPLETED: "COMPLETED",
  CANCELLED: "CANCELLED",
} as const;

export const IMPORT_STATUSES = {
  PENDING: "PENDING",
  COMPLETED: "COMPLETED",
  CANCELLED: "CANCELLED",
} as const;

export const INVENTORY_TX_TYPES = {
  IMPORT: "IMPORT",
  EXPORT: "EXPORT",
  ADJUSTMENT: "ADJUSTMENT",
} as const;

export const ENTITY_TYPES = {
  CUSTOMER: "CUSTOMER",
  SUPPLIER: "SUPPLIER",
} as const;

export const PAYMENT_TYPES = {
  INCOME: "INCOME",
  EXPENSE: "EXPENSE",
} as const;

export const REFERENCE_TYPES = {
  ORDER: "order",
  IMPORT: "import",
  PAYMENT: "payment",
  MANUAL: "manual",
} as const;

export const DEFAULT_PAGE_SIZE = 20;
export const MAX_PAGE_SIZE = 100;
