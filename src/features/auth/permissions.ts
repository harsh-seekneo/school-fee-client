export const permissions = {
  users: {
    create: 'users:create',
    read: 'users:read',
    update: 'users:update',
    delete: 'users:delete',
  },
  roles: {
    create: 'roles:create',
    read: 'roles:read',
    update: 'roles:update',
    delete: 'roles:delete',
  },
  academicSessions: {
    create: 'academic-sessions:create',
    read: 'academic-sessions:read',
    update: 'academic-sessions:update',
    delete: 'academic-sessions:delete',
  },
  classes: {
    create: 'classes:create',
    read: 'classes:read',
    update: 'classes:update',
    delete: 'classes:delete',
  },
  students: {
    create: 'students:create',
    read: 'students:read',
    update: 'students:update',
    delete: 'students:delete',
  },
  feeComponents: {
    create: 'fee-components:create',
    read: 'fee-components:read',
    update: 'fee-components:update',
    delete: 'fee-components:delete',
  },
  feeStructures: {
    create: 'fee-structures:create',
    read: 'fee-structures:read',
    update: 'fee-structures:update',
    delete: 'fee-structures:delete',
    assign: 'fee-structures:assign',
  },
  discounts: {
    create: 'discounts:create',
    read: 'discounts:read',
    update: 'discounts:update',
    delete: 'discounts:delete',
    apply: 'discounts:apply',
  },
  payments: {
    create: 'payments:create',
    read: 'payments:read',
    update: 'payments:update',
    reverse: 'payments:reverse',
    allocate: 'payments:allocate',
  },
  settings: {
    read: 'settings:read',
    update: 'settings:update',
  },
  permissions: {
    read: 'permissions:read',
    update: 'permissions:update',
  },
  reports: {
    read: 'reports:read',
  },
} as const
