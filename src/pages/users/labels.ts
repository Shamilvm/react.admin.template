import { t, type TKey } from "@/i18n";
import type { User } from "@/lib/mock/users";

export const DEPARTMENTS = ["Engineering", "Product", "Design", "Sales", "Marketing", "Finance", "HR", "Legal"];
export const ROLES: User["role"][] = ["admin", "manager", "editor", "viewer"];
export const STATUSES: User["status"][] = ["active", "pending", "inactive"];

export const departmentLabel = (department: string) =>
  DEPARTMENTS.includes(department) ? t(`users.departments.${department}` as TKey) : department;

export const roleLabel = (role: User["role"]) => t(`common.roles.${role}`);

export const statusLabel = (status: User["status"]) => t(`common.status.${status}`);
