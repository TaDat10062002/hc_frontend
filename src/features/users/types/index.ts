import type { ReactNode } from "react";
import type { Tenant } from "@/features/tenants/types";

export type UserStatus = "ACTIVE" | "INACTIVE" | "DELETED";
export type UserRole = "ADMIN" | "EDITOR";
export interface User {
  id: string;
  name: string;
  email: string;
  avatar_url: string | null;
  tenant_id: string;
  role: UserRole | null;
  status: UserStatus;
  createdAt: string;
  updatedAt: string;
}
export interface UserPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasPrevious: boolean;
  hasNext: boolean;
}
export interface UserListResponse { items: User[]; pagination: UserPagination }
export interface ListUsersQuery {
  page: number;
  limit: number;
  search?: string;
  status?: UserStatus;
  tenant_id?: string;
  created_from?: string;
  created_to?: string;
  updated_from?: string;
  updated_to?: string;
}
export type UserFilters = Required<Omit<ListUsersQuery, "page" | "limit" | "status">> & { status: UserStatus | "" };
export interface CreateUserPayload {
  name: string;
  email: string;
  password: string;
  tenant_id: string;
  role: UserRole;
}
export interface UpdateUserPayload {
  name?: string;
  email?: string;
  avatar_url?: string | null;
  tenant_id?: string;
  role?: UserRole;
}
export interface UserFormFields {
  confirmPassword: string;
  name: string;
  email: string;
  password: string;
  tenant_id: string;
  role: UserRole | "";
}
export interface PasswordFormFields { newPassword: string }
export interface ApiResponse<T> { success: boolean; message: string; data: T }
export interface ActiveTenantsResponse { items: Tenant[]; nextCursor: string | null; hasMore: boolean }
export interface UserDialogProps { title: string; busy?: boolean; onClose: () => void; children: ReactNode }
export interface TenantSelectProps {
  wideDropdown?: boolean;
  loadOnMount?: boolean;
  id: string;
  value: string;
  selectedLabel?: string;
  disabled?: boolean;
  error?: string;
  required?: boolean;
  onChange: (id: string) => void;
  onTenantsLoaded?: (items: Tenant[]) => void;
}
export interface UserFormDialogProps {
  user: User | null;
  onClose: () => void;
  onSave: (values: UserFormFields) => Promise<void>;
  onRestore: (user: User) => void;
  onTenantsLoaded: (items: Tenant[]) => void;
}
export type UserAction = "status";
export interface UserActionTarget { user: User; action: UserAction }
export interface UserActionDialogProps { target: UserActionTarget; onClose: () => void; onConfirm: () => Promise<void> }
export interface PasswordDialogProps { user: User; onClose: () => void; onSave: (password: string) => Promise<void> }
export interface UsersToolbarProps {
  children?: ReactNode;
  filters: UserFilters;
  errors: Partial<Record<keyof UserFilters, string>>;
  onChange: (field: keyof UserFilters, value: string) => void;
  onReset: () => void;
  onTenantsLoaded: (items: Tenant[]) => void;
}
export interface UsersTableProps {
  selectedIds: string[];
  onToggleSelection: (ids: string[], checked: boolean) => void;
  loading: boolean;
  refreshing: boolean;
  items: User[];
  pagination: UserPagination | undefined;
  tenantLabels: Record<string, string>;
  disabled: boolean;
  onPage: (page: number) => void;
  onDetail: (user: User) => void;
  onAction: (target: UserActionTarget) => void;
  onPassword: (user: User) => void;
}
export interface BulkUsersActionDialogProps {
  action: "delete" | "restore";
  users: User[];
  onClose: () => void;
  onConfirm: () => Promise<void>;
}
export interface UsersListErrorProps { error: string; onRetry: () => void }
