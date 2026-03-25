# X Translate

一个用于 Chrome 的 X（`x.com` / `twitter.com`）段落翻译插件。

它会在帖子或评论的英文段落下方添加一个 `翻译` 按钮，只有你手动点击时，才会调用你配置的大模型接口，并把中文译文插入到原文下方。

这个项目的目标很直接：

- 不自动翻译，尽量省钱
- 不打断原本的阅读流
- 尽量兼容常见 OpenAI 兼容接口
- 先适合个人使用，也逐步朝可开源共享的方向完善

## 功能特性

- 支持在 X 帖子和评论中按段落手动翻译
- 点击后把译文直接插入原文下方
- 再次点击可显示/隐藏译文
- 本地缓存相同段落，避免重复付费
- 支持自定义 `API Key`、`Base URL`、`API Path`、`Model`
- 支持自定义额外请求头 `Extra Headers JSON`
- 支持多家常见模型平台预设
- 同时支持云端模型和本地模型

## 当前支持的预设

内置了这些常见平台示例：

- OpenAI
- Claude
- OpenRouter
- DeepSeek
- Groq
- Together
- 阿里云百炼
- 阿里云百炼 Coding Plan
- SiliconFlow
- Moonshot
- Ollama
- LM Studio

如果你的服务兼容 OpenAI 风格接口，也可以手动填写配置接入。

## 使用效果

工作流程如下：

1. 在 Chrome 中打开 X
2. 找到英文段落
3. 点击段落下方的 `翻译`
4. 插件把这一个段落发送给你配置的模型接口
5. 模型返回结果后，将中文译文插入到该段落下面
6. 再次点击按钮，可以切换译文的显示和隐藏

插件不会自动扫描并批量调用接口，只有点击时才会发请求。

## 安装方式

### 在 Chrome 中以开发者模式加载

1. 打开 `chrome://extensions/`
2. 打开右上角“开发者模式”
3. 点击“加载已解压的扩展程序”
4. 选择当前目录：
  - `/Volumes/MySSD/project/x-translate`
5. 加载完成后，打开插件详情页或点击插件弹窗里的设置入口

## 配置说明

设置页支持这些字段：

- `API Key`
- `Base URL`
- `API Path`（可选）
- `Model`
- `Extra Headers JSON`（可选）
- `System Prompt`

### 1. API Key

填写你自己的模型接口密钥。

部分本地模型服务（例如 Ollama、LM Studio）通常不需要填写。

### 2. Base URL

填写接口根地址。

例如：

- OpenAI：`https://api.openai.com`
- Claude：`https://api.anthropic.com/v1`
- OpenRouter：`https://openrouter.ai/api/v1`
- DeepSeek：`https://api.deepseek.com`
- 阿里云百炼：`https://dashscope.aliyuncs.com/compatible-mode/v1`
- Ollama：`http://127.0.0.1:11434/v1`

### 3. API Path（可选）

默认留空即可，插件会自动推断请求路径：

- 如果 `Base URL` 是 `https://api.openai.com` 这种根地址，会自动拼成 `/v1/chat/completions`
- 如果 `Base URL` 已经是 `.../v1` 结尾，会自动拼成 `/chat/completions`

如果你的服务路径不同，可以手动填写，例如：

- `/v1/chat/completions`
- `/chat/completions`
- `/api/chat/completions`

### 4. Model

填写你想用的模型名，例如：

- `gpt-4.1-mini`
- `claude-sonnet-4-6`
- `deepseek-chat`
- `qwen-plus`
- `moonshot-v1-8k`
- `qwen2.5:7b-instruct`

### 5. Extra Headers JSON（可选）

有些平台需要额外请求头，可以填 JSON 对象，例如：

```json
{
  "HTTP-Referer": "https://x.com",
  "X-Title": "X Translate"
}
```

### 6. System Prompt

默认提示词的目标是：

- 将英文翻译成自然、准确、简洁的简体中文
- 只输出中文译文
- 保留人名、专有名词、缩写、链接

目前默认目标语言是中文。

### 7. 测试连接

点击设置页里的“测试连接”后，插件会发送一条测试请求，用来验证：

- API Key 是否有效
- Base URL 是否可访问
- Model 是否可用
- 返回格式是否兼容

## 常见平台示例

### OpenAI

- API Key：你的 OpenAI Key
- Base URL：`https://api.openai.com`
- Model：`gpt-4.1-mini`

### Claude

- API Key：你的 Claude Key
- Base URL：`https://api.anthropic.com/v1`
- Model：`claude-sonnet-4-6`

说明：

- 当前这里走的是 Anthropic 提供的 OpenAI SDK 兼容层
- 官方更推荐生产场景使用 Claude 原生 API

### OpenRouter

- API Key：你的 OpenRouter Key
- Base URL：`https://openrouter.ai/api/v1`
- Model：`openai/gpt-4o-mini`

建议额外请求头：

```json
{
  "HTTP-Referer": "https://x.com",
  "X-Title": "X Translate"
}
```

### DeepSeek

- API Key：你的 DeepSeek Key
- Base URL：`https://api.deepseek.com`
- Model：`deepseek-chat`

### Groq

- API Key：你的 Groq Key
- Base URL：`https://api.groq.com/openai`
- Model：`llama-3.1-8b-instant`

### Together

- API Key：你的 Together Key
- Base URL：`https://api.together.xyz/v1`
- Model：`meta-llama/Meta-Llama-3.1-8B-Instruct-Turbo`

### 阿里云百炼

- API Key：你的百炼 Key
- Base URL：`https://dashscope.aliyuncs.com/compatible-mode/v1`
- Model：`qwen-plus`

### 阿里云百炼 Coding Plan

- API Key：你的 Coding Plan Key，通常以 `sk-sp-` 开头
- Base URL：`https://coding.dashscope.aliyuncs.com/v1`
- Model：`qwen3.5-plus`

### SiliconFlow

- API Key：你的 SiliconFlow Key
- Base URL：`https://api.siliconflow.cn/v1`
- Model：`Qwen/Qwen2.5-7B-Instruct`

### Moonshot

- API Key：你的 Moonshot Key
- Base URL：`https://api.moonshot.cn/v1`
- Model：`moonshot-v1-8k`

### Ollama

- API Key：通常不需要
- Base URL：`http://127.0.0.1:11434/v1`
- Model：`qwen2.5:7b-instruct`

### LM Studio

- API Key：通常不需要
- Base URL：`http://127.0.0.1:1234/v1`
- Model：`local-model`

## 请求格式

插件当前使用 OpenAI 风格的 `chat.completions` 请求体：

```json
{
  "model": "your-model",
  "temperature": 0.2,
  "messages": [
    {
      "role": "system",
      "content": "You are a translation assistant..."
    },
    {
      "role": "user",
      "content": "English paragraph to translate"
    }
  ]
}
```

默认优先从以下路径取结果：

```text
choices[0].message.content
```

同时也兼容一些常见的近似返回结构：

- `choices[0].text`
- `output_text`
- `response.output_text`
- `output[].content[].text`
- `candidates[0].content.parts[].text`

## 缓存逻辑

- 缓存位置：`chrome.storage.local`
- 缓存 key：`SHA-256(model + "::" + text)`
- 同一个模型下，相同段落会优先命中缓存

