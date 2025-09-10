// 通过auth云函数创建管理员账号
const adminData = {
  username: "admin",
  password: "admin123",
  nickname: "系统管理员",
  email: "admin@hanfu-ai.com",
  phone: "",
  isAdmin: true
};

console.log('准备创建管理员账号:');
console.log('用户名: admin');
console.log('密码: admin123');
console.log('邮箱: admin@hanfu-ai.com');
console.log('管理员权限: true');
console.log('');
console.log('请使用以下数据调用auth云函数的register方法:');
console.log(JSON.stringify(adminData, null, 2));