// 手动更新管理员权限脚本
console.log('管理员账号信息:');
console.log('用户ID: 3ff6635968c17fe7000d7efa4a97df64');
console.log('用户名: admin');
console.log('密码: admin123');
console.log('邮箱: admin@hanfu-ai.com');
console.log('需要添加字段: isAdmin = true');
console.log('');
console.log('请在CloudBase控制台数据库中手动添加 isAdmin: true 字段');
console.log('或者使用以下更新语句:');
console.log('db.collection("users").doc("3ff6635968c17fe7000d7efa4a97df64").update({isAdmin: true})');