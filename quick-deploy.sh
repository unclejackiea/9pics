#!/bin/bash

# 🚀 朋友圈九宫格 - 一键部署脚本

echo "🚀 开始部署朋友圈九宫格..."
echo ""

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# 检查是否在正确的目录
if [ ! -f "package.json" ]; then
    echo -e "${RED}❌ 错误：请确保在项目根目录执行此脚本${NC}"
    exit 1
fi

# 检查是否已经初始化 Git
if [ ! -d ".git" ]; then
    echo -e "${YELLOW}📦 初始化 Git 仓库...${NC}"
    git init
    echo -e "${GREEN}✅ Git 仓库初始化完成${NC}"
fi

# 检查是否配置了远程仓库
if ! git remote get-url origin > /dev/null 2>&1; then
    echo -e "${YELLOW}⚠️  请先配置 Git 远程仓库：${NC}"
    echo "git remote add origin https://github.com/your-username/your-repo.git"
    echo ""
    echo "请替换为您的实际仓库地址，然后重新运行此脚本"
    exit 1
fi

echo -e "${GREEN}✅ Git 远程仓库已配置${NC}"
echo ""

# 添加所有文件
echo -e "${YELLOW}📝 添加文件到 Git...${NC}"
git add .

# 检查是否有更改
if git diff --cached --quiet; then
    echo -e "${YELLOW}⚠️  没有需要提交的更改${NC}"
    exit 0
fi

# 提交更改
echo -e "${YELLOW}💾 提交更改...${NC}"
git commit -m "朋友圈九宫格 H5 版本 - 部署准备完成"
echo -e "${GREEN}✅ 更改已提交${NC}"
echo ""

# 推送到远程仓库
echo -e "${YELLOW}📤 推送到远程仓库...${NC}"
git push -u origin main

if [ $? -eq 0 ]; then
    echo ""
    echo -e "${GREEN}🎉 代码推送成功！${NC}"
    echo ""
    echo "📋 接下来的步骤："
    echo "1. 访问 Coze 平台：https://www.coze.cn"
    echo "2. 创建 Web 应用"
    echo "3. 从 Git 导入您的仓库"
    echo "4. 配置环境变量"
    echo "5. 部署应用"
    echo ""
    echo "详细步骤请查看：快速部署指南.md"
else
    echo -e "${RED}❌ 推送失败，请检查：${NC}"
    echo "1. 网络连接是否正常"
    echo "2. 远程仓库地址是否正确"
    echo "3. 是否有推送权限"
    exit 1
fi
