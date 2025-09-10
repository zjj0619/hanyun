import { request } from './request'
import type { LoginForm, LoginResponse, Admin, Role, Permission, AdminForm, RoleForm } from '@/types/auth'
import type { ApiResponse, PaginationParams, PaginationResponse, OperationLog } from '@/types/common'
import type { AIModelConfig } from '@/types/ai'

// 管理员认证相关API
export const adminApi = {
  // 登录
  login: (data: LoginForm): Promise<ApiResponse<LoginResponse>> => {
    return request.post('/admin/auth/login', data)
  },

  // 登出
  logout: (): Promise<ApiResponse> => {
    return request.post('/admin/auth/logout')
  },

  // 获取当前管理员信息
  getCurrentAdmin: (): Promise<ApiResponse<Admin>> => {
    return request.get('/admin/auth/profile')
  },

  // 获取管理员权限
  getPermissions: (): Promise<ApiResponse<string[]>> => {
    return request.get('/admin/auth/permissions')
  },

  // 刷新Token
  refreshToken: (): Promise<ApiResponse<{ token: string }>> => {
    return request.post('/admin/auth/refresh')
  },

  // 修改密码
  changePassword: (data: { oldPassword: string; newPassword: string }): Promise<ApiResponse> => {
    return request.post('/admin/auth/change-password', data)
  }
}

// 管理员管理API
export const adminManagementApi = {
  // 获取管理员列表
  getAdminList: (params: PaginationParams & { keyword?: string; status?: string; roleId?: string }): Promise<ApiResponse<PaginationResponse<Admin>>> => {
    return request.get('/admin/admins', { params })
  },

  // 获取管理员详情
  getAdminDetail: (id: string): Promise<ApiResponse<Admin>> => {
    return request.get(`/admin/admins/${id}`)
  },

  // 创建管理员
  createAdmin: (data: AdminForm): Promise<ApiResponse<Admin>> => {
    return request.post('/admin/admins', data)
  },

  // 更新管理员
  updateAdmin: (id: string, data: Partial<AdminForm>): Promise<ApiResponse<Admin>> => {
    return request.put(`/admin/admins/${id}`, data)
  },

  // 删除管理员
  deleteAdmin: (id: string): Promise<ApiResponse> => {
    return request.delete(`/admin/admins/${id}`)
  },

  // 重置管理员密码
  resetPassword: (id: string, newPassword: string): Promise<ApiResponse> => {
    return request.post(`/admin/admins/${id}/reset-password`, { password: newPassword })
  },

  // 启用/禁用管理员
  toggleAdminStatus: (id: string, status: 'active' | 'inactive'): Promise<ApiResponse> => {
    return request.post(`/admin/admins/${id}/toggle-status`, { status })
  }
}

// 角色管理API
export const roleApi = {
  // 获取角色列表
  getRoleList: (params?: PaginationParams & { keyword?: string }): Promise<ApiResponse<PaginationResponse<Role>>> => {
    return request.get('/admin/roles', { params })
  },

  // 获取所有角色（不分页）
  getAllRoles: (): Promise<ApiResponse<Role[]>> => {
    return request.get('/admin/roles/all')
  },

  // 获取角色详情
  getRoleDetail: (id: string): Promise<ApiResponse<Role>> => {
    return request.get(`/admin/roles/${id}`)
  },

  // 创建角色
  createRole: (data: RoleForm): Promise<ApiResponse<Role>> => {
    return request.post('/admin/roles', data)
  },

  // 更新角色
  updateRole: (id: string, data: Partial<RoleForm>): Promise<ApiResponse<Role>> => {
    return request.put(`/admin/roles/${id}`, data)
  },

  // 删除角色
  deleteRole: (id: string): Promise<ApiResponse> => {
    return request.delete(`/admin/roles/${id}`)
  }
}

// 权限管理API
export const permissionApi = {
  // 获取所有权限
  getAllPermissions: (): Promise<ApiResponse<Permission[]>> => {
    return request.get('/admin/permissions')
  },

  // 获取权限分组
  getPermissionGroups: (): Promise<ApiResponse<any[]>> => {
    return request.get('/admin/permissions/groups')
  }
}

// 操作日志API
export const logApi = {
  // 获取操作日志列表
  getOperationLogs: (params: PaginationParams & { 
    adminId?: string
    action?: string
    resource?: string
    dateRange?: [string, string]
  }): Promise<ApiResponse<PaginationResponse<OperationLog>>> => {
    return request.get('/admin/logs/operations', { params })
  },

  // 导出操作日志
  exportOperationLogs: (params: any): Promise<Blob> => {
    return request.get('/admin/logs/operations/export', { 
      params, 
      responseType: 'blob' 
    })
  }
}

// AI模型配置管理API
export const aiConfigApi = {
  // 获取AI模型配置
  getAIModelConfig: (): Promise<ApiResponse<AIModelConfig>> => {
    return request.get('/admin/ai/config')
  },

  // 更新AI模型配置
  updateAIModelConfig: (data: Partial<AIModelConfig>): Promise<ApiResponse<AIModelConfig>> => {
    return request.put('/admin/ai/config', data)
  },

  // 测试AI模型连接
  testAIConnection: (): Promise<ApiResponse<{ connected: boolean; message: string }>> => {
    return request.post('/admin/ai/test-connection')
  },

  // 获取AI使用统计
  getAIUsageStats: (params: { startDate: string; endDate: string }): Promise<ApiResponse<any>> => {
    return request.get('/admin/ai/usage-stats', { params })
  }
}

// AI处理记录管理API
export const aiRecordApi = {
  // 获取AI处理记录列表
  getAIRecords: (params: PaginationParams & { 
    userId?: string
    type?: string
    dateRange?: [string, string]
  }): Promise<ApiResponse<PaginationResponse<AIRecord>>> => {
    return request.get('/admin/ai/records', { params })
  },

  // 获取AI处理记录详情
  getAIRecordDetail: (id: string): Promise<ApiResponse<AIRecord>> => {
    return request.get(`/admin/ai/records/${id}`)
  },

  // 删除AI处理记录
  deleteAIRecord: (id: string): Promise<ApiResponse> => {
    return request.delete(`/admin/ai/records/${id}`)
  }
}