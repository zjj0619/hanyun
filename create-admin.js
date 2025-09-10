// 创建管理员账号脚本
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
  createTime: new Date(),
  updateTime: new Date(),
  lastLoginTime: null
};

console.log('管理员账号数据:', JSON.stringify(adminData, null, 2));