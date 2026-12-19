export const UserRole = {
  RESIDENT: "RESIDENT",
  REVIEWER: "REVIEWER",
  ADMIN: "ADMIN",
} as const;

export type UserRole = (typeof UserRole)[keyof typeof UserRole];

export const AccountStatus = {
  ACTIVE: "ACTIVE",
  SUSPENDED: "SUSPENDED",
} as const;

export type AccountStatus = (typeof AccountStatus)[keyof typeof AccountStatus];

export const Permission = {
  ISSUE_CREATE: "issue:create",
  ISSUE_READ_OWN: "issue:read_own",
  ISSUE_READ_ALL: "issue:read_all",
  ISSUE_UPDATE_STATUS: "issue:update_status",
  ISSUE_ATTACH_RESOLUTION: "issue:attach_resolution",
  REVIEWER_ACTIVITY_READ: "reviewer:activity_read",
  REVIEWER_ACTIVITY_WRITE: "reviewer:activity_write",
  USER_MANAGE_ROLES: "user:manage_roles",
} as const;

export type Permission = (typeof Permission)[keyof typeof Permission];

export const ROLE_PERMISSIONS: Record<UserRole, readonly Permission[]> = {
  [UserRole.RESIDENT]: [Permission.ISSUE_CREATE, Permission.ISSUE_READ_OWN],
  [UserRole.REVIEWER]: [
    Permission.ISSUE_CREATE,
    Permission.ISSUE_READ_OWN,
    Permission.ISSUE_READ_ALL,
    Permission.ISSUE_UPDATE_STATUS,
    Permission.ISSUE_ATTACH_RESOLUTION,
    Permission.REVIEWER_ACTIVITY_READ,
    Permission.REVIEWER_ACTIVITY_WRITE,
  ],
  [UserRole.ADMIN]: [
    Permission.ISSUE_CREATE,
    Permission.ISSUE_READ_OWN,
    Permission.ISSUE_READ_ALL,
    Permission.ISSUE_UPDATE_STATUS,
    Permission.ISSUE_ATTACH_RESOLUTION,
    Permission.REVIEWER_ACTIVITY_READ,
    Permission.REVIEWER_ACTIVITY_WRITE,
    Permission.USER_MANAGE_ROLES,
  ],
};

export function hasPermission(role: UserRole, permission: Permission): boolean {
  return ROLE_PERMISSIONS[role].includes(permission);
}
