// 管理员相关类型定义

export interface Admin {
  id: string
  username: string
  email: string
  nickname: string
  avatar?: string
  status: 'active' | 'inactive' | 'banned'
  roles: Role[]
  lastLoginAt?: string
  createdAt: string
  updatedAt: string
}

export interface Role {
  id: string
  name: string
  displayName: string
  description?: string
  permissions: Permission[]
  createdAt: string
  updatedAt: string
}

export interface Permission {
  id: string
  name: string
  displayName: string
  resource: string
  action: string
  description?: string
}

export interface LoginForm {
  username: string
  password: string
  captcha?: string
}

export interface LoginResponse {
  token: string
  admin: Admin
  permissions: string[]
  expiresIn: number
}

// 管理员创建/编辑表单
export interface AdminForm {
  username: string
  email: string
  nickname: string
  password?: string
  roleIds: string[]
  status: 'active' | 'inactive'
}

// 角色创建/编辑表单
export interface RoleForm {
  name: string
  displayName: string
  description?: string
  permissionIds: string[]
}

// 权限分组
export interface PermissionGroup {
  resource: string
  displayName: string
  permissions: Permission[]
}