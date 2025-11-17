# 🚀 Cloudflare Dashboard 手动部署指南

## 方法1：使用 Cloudflare Pages（推荐，最简单）

### 步骤1：登录 Cloudflare Dashboard
1. 访问 https://dash.cloudflare.com
2. 登录你的账号

### 步骤2：创建 Pages 项目
1. 点击左侧菜单 **Workers & Pages**
2. 点击 **Create application**
3. 选择 **Pages** 标签
4. 点击 **Upload assets**

### 步骤3：上传文件
1. 项目名称输入：`fingerprint-warp`
2. 将 `public` 文件夹中的所有文件拖拽上传：
   - index.html
   - style.css
   - script.js
3. 点击 **Deploy site**

### 步骤4：添加 Worker 功能
1. 部署完成后，进入项目设置
2. 点击 **Functions** 标签
3. 创建 `_worker.js` 文件，复制 `worker.js` 的内容

---

## 方法2：使用 Workers（需要配置静态资源）

### 步骤1：创建 Worker
1. 访问 https://dash.cloudflare.com
2. 点击 **Workers & Pages**
3. 点击 **Create application**
4. 选择 **Create Worker**
5. 命名为 `fingerprint-warp`

### 步骤2：编辑 Worker 代码
1. 点击 **Quick edit**
2. 删除默认代码
3. 复制 `worker.js` 的全部内容并粘贴
4. 点击 **Save and Deploy**

### 步骤3：上传静态资源（使用 R2 或 KV）
由于 Workers 不直接支持静态文件，你需要：
1. 使用 Cloudflare Pages（推荐方法1）
2. 或者将静态文件托管到其他地方，修改 Worker 代码中的资源路径

---

## 🎯 推荐方案

**强烈推荐使用方法1（Cloudflare Pages）**，因为：
- ✅ 支持静态文件托管
- ✅ 可以添加 Functions（相当于 Worker）
- ✅ 自动 HTTPS
- ✅ 全球 CDN 加速
- ✅ 免费且无限流量

---

## 📌 部署后访问

部署成功后，你会获得一个网址，格式如下：
- Pages: `https://fingerprint-warp.pages.dev`
- Worker: `https://fingerprint-warp.你的账号名.workers.dev`

直接访问这个网址即可使用！

---

## ⚠️ 注意事项

1. **WARP 功能限制**：由于这是演示版本，真实的 WARP 集成需要 Cloudflare 企业账号
2. **当前功能**：项目会模拟 WARP 节点和指纹伪装，展示完整的 UI 和交互
3. **真实部署**：如果你有 WARP 权限，可以在 Worker 中配置真实的 WARP API

---

## 🔧 故障排除

### 问题1：静态文件404
- 确保 `public` 文件夹中的文件都已上传
- 检查文件名是否正确（区分大小写）

### 问题2：API 调用失败
- 检查 Worker 代码是否正确部署
- 查看 Cloudflare Dashboard 中的日志

### 问题3：CORS 错误
- Worker 代码中已包含 CORS 处理
- 如果仍有问题，检查浏览器控制台的具体错误信息

---

## 💡 下一步

部署成功后，你可以：
1. 自定义域名绑定
2. 配置环境变量
3. 添加真实的 WARP API 集成
4. 扩展更多功能

祝部署顺利！🎉
