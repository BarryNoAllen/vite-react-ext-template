export type Environment = 'production' | 'test';

export interface CardInfo {
  packageName: string;
  appName: string;
  version: string;
  icon?: string;
  description?: string;
  developer?: string;
  createTime?: string;
  updateTime?: string;
  permissionStatus?: string; // 32位01字符串，表示权限状态
  permissionList?: string[]; // 32个权限名称列表
}

export interface Permission {
  name: string;
  description: string;
  isGranted: boolean;
}

export interface PermissionInfo {
  packageName: string;
  permissions: Permission[];
}

export interface ContentProviderStatus {
  packageName: string;
  providerName: string;
  status: 'active' | 'inactive' | 'error';
  lastCheckTime?: string;
  errorMessage?: string;
}

export interface QueryParams {
  packageName: string;
  environment: Environment;
}

export interface QueryResult {
  cardInfo?: CardInfo;
  permissionInfo?: PermissionInfo;
  contentProviderStatus?: ContentProviderStatus;
  loading: boolean;
  error?: string;
}
