# Backend API Reference

Base URL: `/api`

All endpoints require authentication (JWT session via NextAuth) unless noted.

---

## Auth
| Method | Route | Access | Description |
|--------|-------|--------|-------------|
| POST | `/api/auth/signin` | Public | Login (NextAuth) |
| POST | `/api/auth/signout` | Auth | Logout |
| POST | `/api/users/change-password` | Auth | Change own password |

---

## Users (Admin only)
| Method | Route | Description |
|--------|-------|-------------|
| GET | `/api/users` | List all users |
| POST | `/api/users` | Create user |
| DELETE | `/api/users/:id` | Delete user |

---

## Products
| Method | Route | Description |
|--------|-------|-------------|
| GET | `/api/products` | List products (search, category, lowStock, page, pageSize) |
| POST | `/api/products` | Create product |
| GET | `/api/products/:id` | Get product detail |
| PATCH | `/api/products/:id` | Update product |
| DELETE | `/api/products/:id` | Delete product (admin) |

---

## Categories
| Method | Route | Description |
|--------|-------|-------------|
| GET | `/api/categories` | List all categories |
| POST | `/api/categories` | Create category |
| GET | `/api/categories/:id` | Get category |
| PATCH | `/api/categories/:id` | Update category |
| DELETE | `/api/categories/:id` | Delete category (admin) |

---

## Inventory
| Method | Route | Description |
|--------|-------|-------------|
| GET | `/api/inventory` | List all inventory levels |
| POST | `/api/inventory/adjust` | Manual stock adjustment |
| GET | `/api/inventory/transactions` | Inventory transaction log (productId, type, from, to) |

---

## Orders (POS)
| Method | Route | Description |
|--------|-------|-------------|
| GET | `/api/orders` | List orders (customerId, status, paymentMethod, from, to) |
| POST | `/api/orders` | Create order → auto deducts stock, creates invoice, records debt/payment |
| GET | `/api/orders/:id` | Order detail with invoice |
| POST | `/api/orders/:id/cancel` | Cancel order → restores stock, reverses debt |

---

## Customers
| Method | Route | Description |
|--------|-------|-------------|
| GET | `/api/customers` | List customers (search) |
| POST | `/api/customers` | Create customer |
| GET | `/api/customers/:id` | Customer detail + debt balance |
| PATCH | `/api/customers/:id` | Update customer |

---

## Suppliers
| Method | Route | Description |
|--------|-------|-------------|
| GET | `/api/suppliers` | List suppliers (search) |
| POST | `/api/suppliers` | Create supplier |
| GET | `/api/suppliers/:id` | Supplier detail + debt balance |
| PATCH | `/api/suppliers/:id` | Update supplier |

---

## Imports (Stock Entry)
| Method | Route | Description |
|--------|-------|-------------|
| GET | `/api/imports` | List imports (supplierId, status, from, to) |
| POST | `/api/imports` | Create import (status: PENDING) |
| GET | `/api/imports/:id` | Import detail |
| POST | `/api/imports/:id/complete` | Complete import → increments stock, records expense |
| POST | `/api/imports/:id/cancel` | Cancel import |

---

## Debts (Ledger)
| Method | Route | Description |
|--------|-------|-------------|
| GET | `/api/debts` | List debt transactions (entityType, entityId, from, to) |
| GET | `/api/debts/balances?entityType=CUSTOMER\|SUPPLIER` | All balances (SUM grouped) |
| POST | `/api/debts/payment` | Record debt repayment |

---

## Payments / Cashflow
| Method | Route | Description |
|--------|-------|-------------|
| GET | `/api/payments` | List payments (type, method, from, to) |
| POST | `/api/payments` | Create manual payment record |
| GET | `/api/payments/cashflow` | Income / expense summary (from, to) |

---

## Dashboard
| Method | Route | Description |
|--------|-------|-------------|
| GET | `/api/dashboard` | Stats: today/month revenue, inventory, pending imports |
| GET | `/api/dashboard/revenue?days=30` | Revenue per day chart data |
| GET | `/api/dashboard/top-products?limit=10` | Best-selling products |

---

## Response Format

### Success
```json
{
  "data": { ... },
  "meta": { "total": 100, "page": 1, "pageSize": 20, "totalPages": 5 }
}
```

### Error
```json
{
  "code": "PRODUCT_NOT_FOUND",
  "message": "PRODUCT not found"
}
```

---

## Business Logic Notes

- **Create Order**: validates stock → deducts inventory → creates invoice → records debt (if DEBT payment) → records payment cashflow
- **Cancel Order**: restores inventory → reverses debt transaction
- **Complete Import**: increments inventory → records expense payment → records supplier debt
- **Debt ledger**: no balance field — always `SUM(amount)`. Positive = owed to us (customer debt). Negative payment reversal = reduction.
- **Inventory transactions**: full audit log for every stock change (import/export/adjustment)
