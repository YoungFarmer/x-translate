# X Translate

A Chrome extension for X (`x.com` / `twitter.com`) that adds a manual `翻译` button under English paragraphs.

When you click the button, the extension sends only that paragraph to your configured LLM API and inserts the Chinese translation below the original text.

The goals of this project are simple:

- No auto-translation, so API usage stays under control
- Minimal interruption to the native reading flow on X
- Broad compatibility with OpenAI-style APIs
- Good enough for personal use now, with a path toward open-source usability

## Features

- Manual paragraph-by-paragraph translation on X posts and replies
- Inserts the translation directly below the original paragraph
- Click again to show or hide the translation
- Local caching to avoid paying for the same paragraph twice
- Custom `API Key`, `Base URL`, `API Path`, and `Model`
- Custom `Extra Headers JSON`
- Built-in presets for many common providers
- Supports both cloud APIs and local models

## Built-in Provider Presets

The extension currently includes presets for:

- OpenAI
- Claude
- OpenRouter
- DeepSeek
- Groq
- Together
- Alibaba Cloud Bailian
- Alibaba Cloud Bailian Coding Plan
- SiliconFlow
- Moonshot
- Ollama
- LM Studio

If your provider supports an OpenAI-compatible API, you can also configure it manually.

## How It Works

1. Open X in Chrome
2. Find an English paragraph in a post or reply
3. Click `翻译`
4. The extension sends only that paragraph to your configured model API
5. The returned Chinese translation is inserted below the original text
6. Click the same button again to toggle the translation

The extension does not auto-translate your timeline. Requests are sent only when you click.

## Installation

### Load as an unpacked extension in Chrome

1. Open `chrome://extensions/`
2. Enable `Developer mode`
3. Click `Load unpacked`
4. Select this folder:
  - `/Volumes/MySSD/project/x-translate`
5. Open the extension details page or the popup and go to the options page

## Configuration

The options page supports these fields:

- `API Key`
- `Base URL`
- `API Path` (optional)
- `Model`
- `Extra Headers JSON` (optional)
- `System Prompt`

### 1. API Key

Enter your own model API key.

Some local model services, such as Ollama and LM Studio, usually do not require one.

### 2. Base URL

Enter the API base URL.

Examples:

- OpenAI: `https://api.openai.com`
- Claude: `https://api.anthropic.com/v1`
- OpenRouter: `https://openrouter.ai/api/v1`
- DeepSeek: `https://api.deepseek.com`
- Alibaba Cloud Bailian: `https://dashscope.aliyuncs.com/compatible-mode/v1`
- Ollama: `http://127.0.0.1:11434/v1`

### 3. API Path (optional)

Leave this empty in most cases. The extension will infer the endpoint automatically:

- If `Base URL` is something like `https://api.openai.com`, it will append `/v1/chat/completions`
- If `Base URL` already ends with `.../v1`, it will append `/chat/completions`

If your provider uses a different path, set it manually, for example:

- `/v1/chat/completions`
- `/chat/completions`
- `/api/chat/completions`

### 4. Model

Enter the model name you want to use, for example:

- `gpt-4.1-mini`
- `claude-sonnet-4-6`
- `deepseek-chat`
- `qwen-plus`
- `moonshot-v1-8k`
- `qwen2.5:7b-instruct`

### 5. Extra Headers JSON (optional)

Some providers require extra headers. You can provide them as a JSON object:

```json
{
  "HTTP-Referer": "https://x.com",
  "X-Title": "X Translate"
}
```

### 6. System Prompt

The default prompt is designed to:

- Translate English into natural, accurate, concise Simplified Chinese
- Output only the Chinese translation
- Preserve names, proper nouns, abbreviations, and links

The current default target language is Chinese.

### 7. Test Connection

Click `测试连接` on the options page to send a small test request and verify:

- Your API key works
- The base URL is reachable
- The model is available
- The response format is compatible

## Common Provider Examples

### OpenAI

- API Key: your OpenAI key
- Base URL: `https://api.openai.com`
- Model: `gpt-4.1-mini`

### Claude

- API Key: your Claude key
- Base URL: `https://api.anthropic.com/v1`
- Model: `claude-sonnet-4-6`

Notes:

- This preset uses Anthropic's OpenAI SDK compatibility layer
- Anthropic recommends using the native Claude API for production use

### OpenRouter

- API Key: your OpenRouter key
- Base URL: `https://openrouter.ai/api/v1`
- Model: `openai/gpt-4o-mini`

Recommended extra headers:

```json
{
  "HTTP-Referer": "https://x.com",
  "X-Title": "X Translate"
}
```

### DeepSeek

- API Key: your DeepSeek key
- Base URL: `https://api.deepseek.com`
- Model: `deepseek-chat`

### Groq

- API Key: your Groq key
- Base URL: `https://api.groq.com/openai`
- Model: `llama-3.1-8b-instant`

### Together

- API Key: your Together key
- Base URL: `https://api.together.xyz/v1`
- Model: `meta-llama/Meta-Llama-3.1-8B-Instruct-Turbo`

### Alibaba Cloud Bailian

- API Key: your Bailian key
- Base URL: `https://dashscope.aliyuncs.com/compatible-mode/v1`
- Model: `qwen-plus`

### Alibaba Cloud Bailian Coding Plan

- API Key: your Coding Plan key, often starting with `sk-sp-`
- Base URL: `https://coding.dashscope.aliyuncs.com/v1`
- Model: `qwen3.5-plus`

### SiliconFlow

- API Key: your SiliconFlow key
- Base URL: `https://api.siliconflow.cn/v1`
- Model: `Qwen/Qwen2.5-7B-Instruct`

### Moonshot

- API Key: your Moonshot key
- Base URL: `https://api.moonshot.cn/v1`
- Model: `moonshot-v1-8k`

### Ollama

- API Key: usually not required
- Base URL: `http://127.0.0.1:11434/v1`
- Model: `qwen2.5:7b-instruct`

### LM Studio

- API Key: usually not required
- Base URL: `http://127.0.0.1:1234/v1`
- Model: `local-model`

## Request Format

The extension currently sends OpenAI-style `chat.completions` requests:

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

It first tries to read the translation from:

```text
choices[0].message.content
```

It also supports several common alternative response shapes:

- `choices[0].text`
- `output_text`
- `response.output_text`
- `output[].content[].text`
- `candidates[0].content.parts[].text`

## Caching

- Cache storage: `chrome.storage.local`
- Cache key: `SHA-256(model + "::" + text)`
- The same paragraph under the same model will reuse the cached translation

