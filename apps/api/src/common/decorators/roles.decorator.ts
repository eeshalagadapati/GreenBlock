import { SetMetadata } from "@nestjs/common";
import { UserRole } from "@greenblock/shared";

export const ROLES_KEY = "greenblock:roles";
export const Roles = (...roles: UserRole[]) => SetMetadata(ROLES_KEY, roles);
