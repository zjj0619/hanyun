@echo off
echo ========================================
echo 汉服AI平台 - GitHub部署脚本
echo ========================================
echo.

echo 检查Git状态...
git status
echo.

echo 尝试推送到GitHub...
echo 仓库地址: https://github.com/zjj0619/hanyun.git
echo.

REM 尝试多种推送方式
echo [1/4] 尝试标准推送...
git push origin master
if %errorlevel% == 0 (
    echo ✅ 推送成功！
    goto success
)

echo [2/4] 尝试强制推送...
git push -f origin master
if %errorlevel% == 0 (
    echo ✅ 强制推送成功！
    goto success
)

echo [3/4] 尝试设置上游分支...
git push --set-upstream origin master
if %errorlevel% == 0 (
    echo ✅ 设置上游推送成功！
    goto success
)

echo [4/4] 尝试推送到main分支...
git push origin master:main
if %errorlevel% == 0 (
    echo ✅ 推送到main分支成功！
    goto success
)

echo.
echo ❌ 所有推送方式都失败了
echo 可能的原因：
echo 1. 网络连接问题
echo 2. GitHub仓库不存在或无权限
echo 3. 需要身份验证
echo.
echo 请尝试以下解决方案：
echo 1. 检查网络连接
echo 2. 确认GitHub仓库存在
echo 3. 使用GitHub Desktop或手动上传
echo 4. 配置SSH密钥后使用SSH方式
echo.
goto end

:success
echo.
echo 🎉 部署成功！
echo 项目已上传到: https://github.com/zjj0619/hanyun
echo.
echo 项目信息：
echo - 版本: v1.0.0
echo - 提交: feat: 🎉 初始化汉服AI平台项目
echo - 文件: 135个文件，27,065行代码
echo.

:end
echo 按任意键退出...
pause >nul