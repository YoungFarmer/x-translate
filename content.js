const SEGMENT_ATTR = "data-xtranslate-segment-id";
const CONTROL_ATTR = "data-xtranslate-control";
const TRANSLATION_ATTR = "data-xtranslate-translation";
const DECORATED_ATTR = "data-xtranslate-decorated";
const MIN_TEXT_LENGTH = 8;

let segmentCounter = 0;
let observer = null;
let scanScheduled = false;

bootstrap();

function bootstrap() {
  scanPage();

  observer = new MutationObserver(() => {
    scheduleScan();
  });

  observer.observe(document.body, {
    childList: true,
    subtree: true
  });
}

function scheduleScan() {
  if (scanScheduled) {
    return;
  }

  scanScheduled = true;
  requestAnimationFrame(() => {
    scanScheduled = false;
    scanPage();
  });
}

function scanPage() {
  const articles = document.querySelectorAll("article");

  for (const article of articles) {
    decorateArticle(article);
  }
}

function decorateArticle(article) {
  const textNodes = findCandidateTextNodes(article);

  for (const node of textNodes) {
    if (!node.isConnected || node.closest(`[${CONTROL_ATTR}]`)) {
      continue;
    }

    if (node.getAttribute(DECORATED_ATTR) === "true") {
      continue;
    }

    const text = getNodeText(node);
    if (!shouldTranslate(text)) {
      continue;
    }

    if (node.nextElementSibling?.hasAttribute(CONTROL_ATTR)) {
      continue;
    }

    addControls(node, text);
  }
}

function findCandidateTextNodes(article) {
  const tweetTextNodes = Array.from(article.querySelectorAll('[data-testid="tweetText"]'));
  const candidates = [];

  for (const tweetTextNode of tweetTextNodes) {
    const blockNodes = Array.from(tweetTextNode.children).filter((child) => {
      const text = getNodeText(child);
      return text.length > 0;
    });

    if (blockNodes.length > 0) {
      candidates.push(...blockNodes);
      continue;
    }

    const text = getNodeText(tweetTextNode);
    if (text.length > 0) {
      candidates.push(tweetTextNode);
    }
  }

  return dedupeNodes(candidates);
}

function getNodeText(node) {
  return (node.innerText || node.textContent || "").trim();
}

function shouldTranslate(text) {
  if (!text || text.length < MIN_TEXT_LENGTH) {
    return false;
  }

  if (!/[A-Za-z]/.test(text)) {
    return false;
  }

  const chineseChars = (text.match(/[\u4e00-\u9fff]/g) || []).length;
  const latinChars = (text.match(/[A-Za-z]/g) || []).length;
  const wordCount = (text.match(/[A-Za-z]{2,}/g) || []).length;

  if (latinChars < 6 || wordCount < 2) {
    return false;
  }

  return latinChars > chineseChars;
}

function addControls(targetNode, text) {
  const segmentId = `segment-${segmentCounter++}`;
  targetNode.setAttribute(SEGMENT_ATTR, segmentId);
  targetNode.setAttribute(DECORATED_ATTR, "true");

  const controls = document.createElement("div");
  controls.className = "xtranslate-controls";
  controls.setAttribute(CONTROL_ATTR, "true");

  const translateButton = document.createElement("button");
  translateButton.type = "button";
  translateButton.className = "xtranslate-button";
  translateButton.textContent = "翻译";

  translateButton.addEventListener("click", async () => {
    await handleTranslateClick({
      button: translateButton,
      controls,
      targetNode,
      text
    });
  });

  controls.appendChild(translateButton);
  targetNode.insertAdjacentElement("afterend", controls);
}

async function handleTranslateClick({ button, controls, targetNode, text }) {
  const existing = findTranslationElement(targetNode);
  if (existing) {
    existing.hidden = !existing.hidden;
    button.textContent = existing.hidden ? "显示译文" : "隐藏译文";
    return;
  }

  const originalLabel = button.textContent;
  button.disabled = true;
  button.textContent = "翻译中...";

  try {
    const response = await chrome.runtime.sendMessage({
      type: "translate-paragraph",
      text
    });

    if (!response?.ok) {
      throw new Error(response?.error || "Unknown translation error.");
    }

    const translationElement = renderTranslation(response.translation, response.cached);
    controls.insertAdjacentElement("afterend", translationElement);
    button.textContent = "隐藏译文";
  } catch (error) {
    button.textContent = "重试翻译";
    const message =
      error instanceof Error ? error.message : "Translation failed unexpectedly.";
    showInlineError(controls, message);
  } finally {
    button.disabled = false;
    if (button.textContent === originalLabel) {
      button.textContent = originalLabel;
    }
  }
}

function renderTranslation(translation, cached) {
  const wrapper = document.createElement("div");
  wrapper.className = "xtranslate-translation";
  wrapper.setAttribute(TRANSLATION_ATTR, "true");

  const meta = document.createElement("div");
  meta.className = "xtranslate-meta";
  meta.textContent = cached ? "中文译文 · 来自缓存" : "中文译文";

  const content = document.createElement("div");
  content.className = "xtranslate-text";
  content.textContent = translation;

  wrapper.append(meta, content);
  return wrapper;
}

function findTranslationElement(targetNode) {
  let current = targetNode.nextElementSibling;

  while (current) {
    if (current.hasAttribute(TRANSLATION_ATTR)) {
      return current;
    }

    if (!current.hasAttribute(CONTROL_ATTR)) {
      break;
    }

    current = current.nextElementSibling;
  }

  return null;
}

function showInlineError(controls, message) {
  let errorNode = controls.querySelector(".xtranslate-error");
  if (!errorNode) {
    errorNode = document.createElement("div");
    errorNode.className = "xtranslate-error";
    controls.appendChild(errorNode);
  }

  errorNode.textContent = message;
}

function dedupeNodes(nodes) {
  return Array.from(new Set(nodes));
}
