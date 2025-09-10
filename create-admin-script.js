// 使用CloudBase工具创建管理员账号
const adminData = {
  username: "admin",
  password: "admin123", 
  nickname: "系统管理员",
  avatar: "",
  email: "admin@hanfu-ai.com",
  phone: "",
  isAdmin: true,
  status: "active",
  vipLevel: 0,
  points: 0,
  balance: 0,
  createTime: new Date().toISOString(),
  updateTime: new Date().toISOString(),
  lastLoginTime: null
};

console.log('管理员账号信息:');
console.log('用户名:', adminData.username);
console.log('密码:', adminData.password);
console.log('邮箱:', adminData.email);
console.log('管理员权限:', adminData.isAdmin);
console.log('状态:', adminData.status);
console.log('');
console.log('完整数据:', JSON.stringify(adminData, null, 2));