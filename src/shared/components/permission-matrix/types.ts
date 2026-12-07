export interface CatalogItem {
  code: string;
  name: string;
  description: string;
  groupCode: string;
  displayOrder: number;
}

export interface PermissionItem {
  code: string;
  name: string;
}

export interface PermissionModule {
  code: string;
  name: string;
  permissions: PermissionItem[];
}
