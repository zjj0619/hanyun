// 直接更新数据库，将用户设置为管理员
const updateData = {
  isAdmin: true,
  nickname: "系统管理员",
  vipLevel: 0,
  balance: 0,
  updateTime: new Date().toISOString()
};

console.log('需要更新的管理员数据:');
console.log('用户ID: 3ff6635968c17fe7000d7efa4a97df64');
console.log('更新字段:', JSON.stringify(updateData, null, 2));
console.log('');
console.log('管理员账号信息:');
console.log('用户名: admin');
console.log('密码: admin123');
console.log('邮箱: admin@hanfu-ai.com');
console.log('管理员权限: true');