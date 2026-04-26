# AI 求职作战室

这是一个用于面试演示的微信小程序原型，核心能力包括：

- 长期记忆你的简历与求职偏好
- 分析不同 JD 的匹配度与风险点
- 生成面试问题、回答建议与补足知识点
- 结合多个面试日期给出优先级与准备排期

## 项目结构

- [miniprogram](/Users/sponge/democli/miniprogram)
  微信小程序前端原型
- [server.js](/Users/sponge/democli/server.js)
  本地 AI 代理服务，负责安全调用 OpenAI API
- [.env.example](/Users/sponge/democli/.env.example)
  本地环境变量模板

## 本地运行

### 1. 启动 AI 代理

```bash
cp .env.example .env
npm run dev:api
```

需要在 `.env` 中填入 `OPENAI_API_KEY`。

### 2. 导入微信开发者工具

项目目录直接选择：

```bash
/Users/sponge/democli
```

小程序前端会优先请求：

```bash
http://127.0.0.1:8787
```

如果本地代理未启动，前端会自动回退到本地规则引擎，仍可继续演示。

## 接口说明

- `POST /api/analyze-job`
  输入用户档案与单个岗位，返回 AI 分析结果
- `POST /api/replan`
  输入用户档案与多个岗位，返回多岗位重排后的建议与排期
- `GET /api/health`
  检查本地代理是否启动、是否读到 API key
