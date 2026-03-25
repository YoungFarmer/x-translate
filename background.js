const STORAGE_KEYS = {
  settings: "settings",
  cache: "translationCache"
};

const DEFAULT_SETTINGS = {
  apiKey: "",
  baseUrl: "https://api.openai.com",
  apiPath: "",
  model: "gpt-4.1-mini",
  extraHeaders: "",
  systemPrompt:
    "You are a translation assistant. Translate the user's English text into natural, accurate, concise Simplified Chinese. Output only the Chinese translation. Preserve names, links, product names, and abbreviations."
};

chrome.runtime.onInstalled.addListener(async () => {
  const { [STORAGE_KEYS.settings]: settings } = await chrome.storage.sync.get(
    STORAGE_KEYS.settings
  );

  if (!settings) {
    await chrome.storage.sync.set({
      [STORAGE_KEYS.settings]: DEFAULT_SETTINGS
    });
  }
});

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message?.type === "translate-paragraph") {
    handleTranslateRequest(message)
      .then((result) => sendResponse({ ok: true, ...result }))
      .catch((error) =>
        sendResponse({
          ok: false,
          error: error instanceof Error ? error.message : String(error)
        })
      );

    return true;
  }

  if (message?.type === "test-connection") {
    testConnection()
      .then((result) => sendResponse({ ok: true, ...result }))
      .catch((error) =>
        sendResponse({
          ok: false,
          error: error instanceof Error ? error.message : String(error)
        })
      );

    return true;
  }

  return false;
});

async function handleTranslateRequest(message) {
  const text = normalizeText(message?.text ?? "");

  if (!text) {
    throw new Error("No text provided.");
  }

  const settings = await getSettings();
  validateSettings(settings);

  const cacheKey = await buildCacheKey(text, settings.model);
  const cache = await getCache();

  if (cache[cacheKey]) {
    return {
      translation: cache[cacheKey].translation,
      cached: true
    };
  }

  const translation = await requestTranslation(text, settings);

  cache[cacheKey] = {
    translation,
    createdAt: new Date().toISOString()
  };

  await chrome.storage.local.set({
    [STORAGE_KEYS.cache]: cache
  });

  return {
    translation,
    cached: false
  };
}

async function testConnection() {
  const settings = await getSettings();
  validateSettings(settings);

  const translation = await requestTranslation("Hello world.", settings);

  return {
    translation
  };
}

async function getSettings() {
  const { [STORAGE_KEYS.settings]: settings } = await chrome.storage.sync.get(
    STORAGE_KEYS.settings
  );

  return {
    ...DEFAULT_SETTINGS,
    ...(settings ?? {})
  };
}

async function getCache() {
  const { [STORAGE_KEYS.cache]: cache } = await chrome.storage.local.get(
    STORAGE_KEYS.cache
  );

  return cache ?? {};
}

function validateSettings(settings) {
  if (!settings.baseUrl?.trim()) {
    throw new Error("Please set your Base URL on the options page.");
  }

  if (!settings.model?.trim()) {
    throw new Error("Please set your Model on the options page.");
  }

  if (settings.extraHeaders?.trim()) {
    try {
      const parsed = JSON.parse(settings.extraHeaders);
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
        throw new Error("Extra headers must be a JSON object.");
      }
    } catch (error) {
      throw new Error(
        error instanceof Error
          ? `Invalid extra headers JSON: ${error.message}`
          : "Invalid extra headers JSON."
      );
    }
  }
}

async function requestTranslation(text, settings) {
  const endpoint = buildChatCompletionsEndpoint(settings.baseUrl, settings.apiPath);
  const headers = buildRequestHeaders(settings);
  const response = await fetch(endpoint, {
    method: "POST",
    headers,
    body: JSON.stringify({
      model: settings.model,
      temperature: 0.2,
      messages: [
        {
          role: "system",
          content: settings.systemPrompt
        },
        {
          role: "user",
          content: text
        }
      ]
    })
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Translation request failed: ${response.status} ${errorText}`);
  }

  const data = await response.json();
  const translation = extractTextFromResponse(data);

  if (!translation) {
    throw new Error("The model response did not contain translation text.");
  }

  return translation;
}

function normalizeText(text) {
  return text.replace(/\s+/g, " ").trim();
}

function buildChatCompletionsEndpoint(baseUrl, apiPath = "") {
  const trimmed = baseUrl.replace(/\/+$/, "");
  const normalizedPath = normalizeApiPath(apiPath);

  if (normalizedPath) {
    return `${trimmed}${normalizedPath}`;
  }

  if (/(^|\/)v1$/i.test(trimmed)) {
    return `${trimmed}/chat/completions`;
  }

  return `${trimmed}/v1/chat/completions`;
}

function normalizeApiPath(apiPath) {
  const trimmed = (apiPath || "").trim();
  if (!trimmed) {
    return "";
  }

  return trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
}

function buildRequestHeaders(settings) {
  const headers = {
    "Content-Type": "application/json"
  };

  if (settings.apiKey?.trim()) {
    headers.Authorization = `Bearer ${settings.apiKey.trim()}`;
  }

  if (settings.extraHeaders?.trim()) {
    Object.assign(headers, JSON.parse(settings.extraHeaders));
  }

  return headers;
}

function extractTextFromResponse(data) {
  const candidates = [
    extractChoiceMessageContent(data),
    data?.choices?.[0]?.text,
    data?.output_text,
    data?.response?.output_text,
    extractOutputText(data?.output),
    extractGeminiLikeText(data)
  ];

  for (const candidate of candidates) {
    const text = normalizeModelText(candidate);
    if (text) {
      return text;
    }
  }

  return "";
}

function extractChoiceMessageContent(data) {
  const content = data?.choices?.[0]?.message?.content;

  if (typeof content === "string") {
    return content;
  }

  if (Array.isArray(content)) {
    return content
      .map((item) => item?.text || item?.content || "")
      .filter(Boolean)
      .join("\n");
  }

  return "";
}

function extractOutputText(output) {
  if (!Array.isArray(output)) {
    return "";
  }

  return output
    .flatMap((item) => item?.content || [])
    .map((item) => item?.text || "")
    .filter(Boolean)
    .join("\n");
}

function extractGeminiLikeText(data) {
  const parts = data?.candidates?.[0]?.content?.parts;
  if (!Array.isArray(parts)) {
    return "";
  }

  return parts
    .map((part) => part?.text || "")
    .filter(Boolean)
    .join("\n");
}

function normalizeModelText(value) {
  return typeof value === "string" ? value.trim() : "";
}

async function buildCacheKey(text, model) {
  const value = `${model}::${text}`;
  const encoded = new TextEncoder().encode(value);
  const hashBuffer = await crypto.subtle.digest("SHA-256", encoded);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((byte) => byte.toString(16).padStart(2, "0")).join("");
}
