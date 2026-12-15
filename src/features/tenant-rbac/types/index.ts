import type { RefObject } from "react";
import type { CatalogItem } from "@/features/packages/types";
import type { User, UserPagination, UserStatusFilterValue } from "@/features/users/types";

export interface ApiResponse<T> { success: true; data: T; message: string }
export interface Role {
  id: string;
  tenant_id: string;
  code: string;
  name: string;
  description: string | null;
  createdAt: string;
  updatedAt: string;
}
export type AssignableRole = Omit<Role, "tenant_id"> & { tenant_id: string | null };
export interface ListRolesCursorQuery { items_per_page: number; cursor?: string }
export interface RoleCursorResponse { items: AssignableRole[]; nextCursor: string | null; hasMore: boolean }
export interface RoleDetail extends Role {
  permissionCodes: string[];
  effectivePermissionCodes: string[];
}
export interface RolePagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasPrevious: boolean;
  hasNext: boolean;
}
export interface RoleListResponse { items: Role[]; pagination: RolePagination }
export interface ListRolesQuery { page: number; items_per_page?: number; search?: string }
export interface CreateRolePayload {
  code: string;
  name: string;
  description?: string | null;
  permissionCodes: string[];
}
export type UpdateRolePayload = Partial<CreateRolePayload>;
export interface BulkRolePayload { role_id: string; user_ids: string[] }
export interface RoleFormFields {
  code: string;
  name: string;
  description: string;
  permissionCodes: string[];
}
export interface RolesToolbarProps {
  tenantId: string;
  onTenantChange: (id: string) => void;
  searchValue: string;
  onSearchChange: (value: string) => void;
  selectedCount: number;
  onCreate: () => void;
  onDelete: () => void;
}
export interface RolesTableProps {
  hasTenant: boolean;
  rows: Role[];
  pagination: RolePagination | null;
  loading: boolean;
  hasError: boolean;
  selectedIds: string[];
  loadingDetailId: string | null;
  onToggleSelection: (ids: string[], checked: boolean) => void;
  onPageChange: (page: number) => void;
  itemsPerPage: number;
  onItemsPerPageChange: (value: number) => void;
  onEdit: (role: Role) => void;
  onManageUsers: (role: Role) => void;
  onDelete: (role: Role) => void;
}
export interface RoleFormDialogProps {
  tenantId: string;
  role: RoleDetail | null;
  onClose: () => void;
  onCreate: (payload: CreateRolePayload) => Promise<void>;
  onUpdate: (id: string, payload: UpdateRolePayload) => Promise<void>;
}
export interface TenantPermissionsState {
  catalog: CatalogItem[] | null;
  loading: boolean;
  error: string | null;
  retry: () => void;
}
export interface DeleteRolesDialogProps {
  dialogRef: RefObject<HTMLDialogElement | null>;
  roles: Role[];
  deleting: boolean;
  onConfirm: () => void;
  onClose: () => void;
}
export interface RoleUsersDialogProps { tenantId: string; role: Role; onClose: () => void }
export type RoleUsersTab = "assigned" | "unassigned";
export interface RoleUsersState {
  tab: RoleUsersTab;
  search: string;
  status: UserStatusFilterValue | "";
  users: User[];
  pagination: UserPagination | null;
  loading: boolean;
  error: string | null;
  selectedIds: string[];
  busy: "assign" | "unassign" | null;
}
