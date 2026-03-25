const DEFAULT_SETTINGS = {
  apiKey: "",
  baseUrl: "https://api.openai.com",
  apiPath: "",
  model: "gpt-4.1-mini",
  extraHeaders: "",
  systemPrompt:
    "You are a translation assistant. Translate the user's English text into natural, accurate, concise Simplified Chinese. Output only the Chinese translation. Preserve names, links, product names, and abbreviations."
};

const form = document.getElementById("settings-form");
const testButton = document.getElementById("testButton");
const presetOpenAIButton = document.getElementById("presetOpenAI");
const presetClaudeButton = document.getElementById("presetClaude");
const presetOpenRouterButton = document.getElementById("presetOpenRouter");
const presetDeepSeekButton = document.getElementById("presetDeepSeek");
const presetGroqButton = document.getElementById("presetGroq");
const presetTogetherButton = document.getElementById("presetTogether");
const presetBailianButton = document.getElementById("presetBailian");
const presetCodingPlanButton = document.getElementById("presetCodingPlan");
const presetSiliconFlowButton = document.getElementById("presetSiliconFlow");
const presetMoonshotButton = document.getElementById("presetMoonshot");
const presetOllamaButton = document.getElementById("presetOllama");
const presetLmStudioButton = document.getElementById("presetLmStudio");
const statusNode = document.getElementById("status");

document.addEventListener("DOMContentLoaded", restoreSettings);
form.addEventListener("submit", handleSave);
testButton.addEventListener("click", handleTest);
presetOpenAIButton.addEventListener("click", applyOpenAIPreset);
presetClaudeButton.addEventListener("click", applyClaudePreset);
presetOpenRouterButton.addEventListener("click", applyOpenRouterPreset);
presetDeepSeekButton.addEventListener("click", applyDeepSeekPreset);
presetGroqButton.addEventListener("click", applyGroqPreset);
presetTogetherButton.addEventListener("click", applyTogetherPreset);
presetBailianButton.addEventListener("click", applyBailianPreset);
presetCodingPlanButton.addEventListener("click", applyCodingPlanPreset);
presetSiliconFlowButton.addEventListener("click", applySiliconFlowPreset);
presetMoonshotButton.addEventListener("click", applyMoonshotPreset);
presetOllamaButton.addEventListener("click", applyOllamaPreset);
presetLmStudioButton.addEventListener("click", applyLmStudioPreset);

async function restoreSettings() {
  const { settings } = await chrome.storage.sync.get("settings");
  const merged = {
    ...DEFAULT_SETTINGS,
    ...(settings ?? {})
  };

  document.getElementById("apiKey").value = merged.apiKey;
  document.getElementById("baseUrl").value = merged.baseUrl;
  document.getElementById("apiPath").value = merged.apiPath;
  document.getElementById("model").value = merged.model;
  document.getElementById("extraHeaders").value = merged.extraHeaders;
  document.getElementById("systemPrompt").value = merged.systemPrompt;
}

async function handleSave(event) {
  event.preventDefault();
  setStatus("正在保存...");

  const settings = readForm();
  await chrome.storage.sync.set({ settings });
  setStatus("设置已保存。");
}

async function handleTest() {
  setStatus("正在测试连接...");
  await chrome.storage.sync.set({ settings: readForm() });

  try {
    const response = await chrome.runtime.sendMessage({ type: "test-connection" });
    if (!response?.ok) {
      throw new Error(response?.error || "Connection test failed.");
    }

    setStatus(`连接成功，示例译文：${response.translation}`);
  } catch (error) {
    setStatus(error instanceof Error ? error.message : "Connection test failed.", "error");
  }
}

function readForm() {
  return {
    apiKey: document.getElementById("apiKey").value.trim(),
    baseUrl: document.getElementById("baseUrl").value.trim(),
    apiPath: document.getElementById("apiPath").value.trim(),
    model: document.getElementById("model").value.trim(),
    extraHeaders: document.getElementById("extraHeaders").value.trim(),
    systemPrompt: document.getElementById("systemPrompt").value.trim()
  };
}

function applyOpenAIPreset() {
  document.getElementById("baseUrl").value = "https://api.openai.com";
  document.getElementById("apiPath").value = "";
  document.getElementById("model").value = "gpt-4.1-mini";
  document.getElementById("extraHeaders").value = "";
  if (!document.getElementById("systemPrompt").value.trim()) {
    document.getElementById("systemPrompt").value = DEFAULT_SETTINGS.systemPrompt;
  }
  setStatus("已填入 OpenAI 示例配置。");
}

function applyClaudePreset() {
  document.getElementById("baseUrl").value = "https://api.anthropic.com/v1";
  document.getElementById("apiPath").value = "";
  document.getElementById("model").value = "claude-sonnet-4-6";
  document.getElementById("extraHeaders").value = "";
  ensurePrompt();
  setStatus("已填入 Claude 示例配置。Claude 官方将 OpenAI 兼容层主要定位为测试和比较用途。");
}

function applyOpenRouterPreset() {
  document.getElementById("baseUrl").value = "https://openrouter.ai/api/v1";
  document.getElementById("apiPath").value = "";
  document.getElementById("model").value = "openai/gpt-4o-mini";
  document.getElementById("extraHeaders").value = JSON.stringify(
    {
      "HTTP-Referer": "https://x.com",
      "X-Title": "X Translate"
    },
    null,
    2
  );
  ensurePrompt();
  setStatus("已填入 OpenRouter 示例配置。");
}

function applyDeepSeekPreset() {
  document.getElementById("baseUrl").value = "https://api.deepseek.com";
  document.getElementById("apiPath").value = "";
  document.getElementById("model").value = "deepseek-chat";
  document.getElementById("extraHeaders").value = "";
  ensurePrompt();
  setStatus("已填入 DeepSeek 示例配置。");
}

function applyGroqPreset() {
  document.getElementById("baseUrl").value = "https://api.groq.com/openai";
  document.getElementById("apiPath").value = "";
  document.getElementById("model").value = "llama-3.1-8b-instant";
  document.getElementById("extraHeaders").value = "";
  ensurePrompt();
  setStatus("已填入 Groq 示例配置。");
}

function applyTogetherPreset() {
  document.getElementById("baseUrl").value = "https://api.together.xyz/v1";
  document.getElementById("apiPath").value = "";
  document.getElementById("model").value = "meta-llama/Meta-Llama-3.1-8B-Instruct-Turbo";
  document.getElementById("extraHeaders").value = "";
  ensurePrompt();
  setStatus("已填入 Together 示例配置。");
}

function applyBailianPreset() {
  document.getElementById("baseUrl").value =
    "https://dashscope.aliyuncs.com/compatible-mode/v1";
  document.getElementById("apiPath").value = "";
  document.getElementById("model").value = "qwen-plus";
  document.getElementById("extraHeaders").value = "";
  ensurePrompt();
  setStatus("已填入百炼示例配置，请再填入你的百炼 API Key。");
}

function applyCodingPlanPreset() {
  document.getElementById("baseUrl").value = "https://coding.dashscope.aliyuncs.com/v1";
  document.getElementById("apiPath").value = "";
  document.getElementById("model").value = "qwen3.5-plus";
  document.getElementById("extraHeaders").value = "";
  ensurePrompt();
  setStatus("已填入 Coding Plan 示例配置，请填入以 sk-sp- 开头的专属 API Key。");
}

function applySiliconFlowPreset() {
  document.getElementById("baseUrl").value = "https://api.siliconflow.cn/v1";
  document.getElementById("apiPath").value = "";
  document.getElementById("model").value = "Qwen/Qwen2.5-7B-Instruct";
  document.getElementById("extraHeaders").value = "";
  ensurePrompt();
  setStatus("已填入 SiliconFlow 示例配置。");
}

function applyMoonshotPreset() {
  document.getElementById("baseUrl").value = "https://api.moonshot.cn/v1";
  document.getElementById("apiPath").value = "";
  document.getElementById("model").value = "moonshot-v1-8k";
  document.getElementById("extraHeaders").value = "";
  ensurePrompt();
  setStatus("已填入 Moonshot 示例配置。");
}

function applyOllamaPreset() {
  document.getElementById("baseUrl").value = "http://127.0.0.1:11434/v1";
  document.getElementById("apiPath").value = "";
  document.getElementById("model").value = "qwen2.5:7b-instruct";
  document.getElementById("extraHeaders").value = "";
  document.getElementById("apiKey").value = "";
  ensurePrompt();
  setStatus("已填入 Ollama 示例配置。本地模型通常不需要 API Key。");
}

function applyLmStudioPreset() {
  document.getElementById("baseUrl").value = "http://127.0.0.1:1234/v1";
  document.getElementById("apiPath").value = "";
  document.getElementById("model").value = "local-model";
  document.getElementById("extraHeaders").value = "";
  document.getElementById("apiKey").value = "";
  ensurePrompt();
  setStatus("已填入 LM Studio 示例配置。本地模型通常不需要 API Key。");
}

function ensurePrompt() {
  if (!document.getElementById("systemPrompt").value.trim()) {
    document.getElementById("systemPrompt").value = DEFAULT_SETTINGS.systemPrompt;
  }
}

function setStatus(message, tone = "success") {
  statusNode.textContent = message;
  statusNode.dataset.tone = tone;
}
