import './styles.css';
import { formatError } from './errors';
import { buildStructuredPrompt, resolveTemplatePrompt, styleGroups, templates } from './prompt';
import { generateImages, testConnection } from './providers';
import {
  HISTORY_LIMIT,
  addHistory,
  clearHistory,
  deleteHistory,
  getHistory,
  getHistoryUsage,
  loadSecrets,
  loadSettings,
  saveSecrets,
  saveSettings
} from './storage';
import type { AppSettings, GeneratedImageHistoryEntry, Provider, ReferenceImage, Secrets } from './types';
import { buildZip } from './zip';
import {
  $,
  downloadBlob,
  fileExtension,
  formatBytes,
  getImageDimensions,
  input,
  textarea,
  timestampFileName
} from './utils';

const app = $('#app');
let settings: AppSettings = loadSettings();
let secrets: Secrets = loadSecrets();
let promptText = '';
let references: ReferenceImage[] = [];
let historyEntries: GeneratedImageHistoryEntry[] = [];
let busy = false;
let elapsedTimer: number | undefined;
let startedAt = 0;
let lightboxIndex = -1;
let historyUrls = new Map<string, string>();
let testPreviewUrl = '';

renderShell();
bindEvents();
void refreshHistory();
updateAll();

function renderShell(): void {
  app.innerHTML = `
    <div class="aurora" aria-hidden="true"></div>
    <header class="topbar">
      <a class="brand" href="#hero" aria-label="回到生圖工作台首頁">
        <span class="brand-mark"></span>
        <span>生圖工作台</span>
      </a>
      <div class="topbar-actions">
        <span class="kbd">Alt+S</span>
        <button class="ghost-button" id="open-settings" type="button">系統設定</button>
      </div>
    </header>

    <main>
      <section class="hero" id="hero">
        <div class="hero-copy">
          <p class="eyebrow">Local image console</p>
          <h1>生圖工作台</h1>
          <p class="hero-subtitle">專為個人使用設計的影像生成工作台，<br/>支援文字、風格、參考圖片與歷史管理。</p>
          <div class="hero-actions">
            <button class="primary-button" id="start-creating" type="button">開始創作</button>
            <button class="secondary-button aurora" id="random-template" type="button">靈感推薦</button>
          </div>
        </div>
      </section>

      <section class="workspace" id="workspace">
        <article class="panel prompt-panel">
          <div class="panel-heading">
            <div>
              <p class="eyebrow">Prompt</p>
              <h2>描述畫面</h2>
            </div>
            <div class="mini-actions">
              <button class="text-button" id="clear-prompt" type="button">清空</button>
              <button class="text-button" id="fill-example" type="button">範例填入</button>
            </div>
          </div>
          <textarea id="prompt" maxlength="32000" placeholder="描述你想要的畫面，例如：一隻穿著雨衣的柯基在雨中跳舞"></textarea>
          <div class="field-note"><span id="prompt-count">0</span> / 32000 字元，按 Ctrl+Enter 開始生圖。</div>
        </article>

        <article class="panel">
          <div class="panel-heading">
            <div>
              <p class="eyebrow">Reference</p>
              <h2>參考圖片</h2>
            </div>
            <span class="field-note" id="reference-limit"></span>
          </div>
          <label class="dropzone" id="dropzone">
            <input id="reference-input" type="file" accept="image/png,image/jpeg,image/jpg,image/heic,image/heif" multiple />
            <span class="drop-icon">+</span>
            <strong>拖曳、點擊或 Ctrl+V 貼上圖片</strong>
            <span>支援 PNG / JPEG / iPhone HEIC，會先轉成標準 PNG 再上傳。</span>
          </label>
          <label class="reference-size-option">
            <input type="checkbox" data-setting="limitReferenceImageLongSide" />
            <span>限制參考圖片長邊上限為 1920px</span>
          </label>
          <div class="reference-list" id="reference-list"></div>
        </article>

        <article class="panel aurora">
          <div class="panel-heading">
            <div>
              <p class="eyebrow">Templates</p>
              <h2>提示詞範本</h2>
            </div>
          </div>
          <div class="template-grid" id="template-grid"></div>
        </article>

        <article class="panel aurora">
          <div class="panel-heading">
            <div>
              <p class="eyebrow">Palette</p>
              <h2>風格調色盤</h2>
            </div>
            <button class="text-button" id="clear-styles" type="button">清空風格</button>
          </div>
          <div id="style-groups"></div>
        </article>

        <article class="panel output-panel">
          <div class="panel-heading">
            <div>
              <p class="eyebrow">Output</p>
              <h2>輸出設定</h2>
            </div>
          </div>
          <div class="form-grid">
            ${selectField('size', '尺寸', ['1024x1024', '1024x1536', '1536x1024', '2048x2048', '2048x1152', '2160x3840', '3840x2160', 'auto'])}
            ${selectField('quality', '品質', ['low', 'medium', 'high', 'auto'])}
            ${selectField('format', '格式', ['png', 'jpeg', 'webp'])}
            ${selectField('background', '背景', ['auto', 'opaque', 'transparent'])}
            ${numberField('count', '張數', 1, 10)}
            ${numberField('compression', '壓縮', 0, 100)}
            ${selectField('moderation', '審查模式', ['auto', 'low'])}
            ${selectField('geminiAspectRatio', 'Aspect ratio', ['1:1', '2:3', '3:2', '3:4', '4:3', '4:5', '5:4', '9:16', '16:9', '21:9'], 'gemini-only')}
            ${selectField('geminiImageSize', 'Image size', ['1K', '2K', '4K'], 'gemini-only')}
          </div>
        </article>

        <article class="panel generate-panel">
          <div class="panel-heading">
            <div>
              <p class="eyebrow">Generate</p>
              <h2>開始生圖</h2>
            </div>
            <span class="status-pill" id="status-pill">等待輸入</span>
          </div>
          <button class="primary-button wide" id="generate" type="button">開始生圖</button>
          <div class="run-meta">
            <span>Provider：<strong id="provider-label"></strong></span>
            <span>Timer：<strong id="timer">00:00</strong></span>
          </div>
          <div class="error-box" id="error-box" hidden></div>
          <div class="summary-box" id="summary-box"></div>
        </article>

        <article class="panel">
          <div class="panel-heading">
            <div>
              <p class="eyebrow">Gallery</p>
              <h2>生成結果與歷史</h2>
            </div>
            <div class="mini-actions">
              <button class="text-button" id="download-zip" type="button">下載全部</button>
              <button class="text-button danger" id="clear-history" type="button">清除全部</button>
            </div>
          </div>
          <div class="gallery" id="gallery"></div>
        </article>
      </section>
    </main>

    <div class="modal" id="settings-modal" hidden>
      <div class="modal-backdrop" data-close-modal></div>
      <section class="modal-card" role="dialog" aria-modal="true" aria-labelledby="settings-title">
        <div class="panel-heading">
          <div>
            <p class="eyebrow">Connection</p>
            <h2 id="settings-title">系統設定</h2>
          </div>
          <button class="icon-button" type="button" data-close-modal aria-label="關閉設定">×</button>
        </div>
        <div class="provider-tabs" id="provider-tabs">
          <button type="button" data-provider="openai">OpenAI</button>
          <button type="button" data-provider="azure">Azure OpenAI</button>
          <button type="button" data-provider="gemini-api">Gemini API</button>
        </div>
        <div class="settings-grid">
          <section class="settings-card" data-provider-panel="openai">
            <h3>OpenAI Images API</h3>
            ${textField('openaiBaseUrl', 'Base URL', 'https://api.openai.com/v1')}
            ${textField('openaiModel', 'Model', 'gpt-image-2')}
            <div class="quick-row" data-model-target="openaiModel">
              ${quickButtons(['gpt-image-2', 'gpt-image-1.5', 'gpt-image-1', 'gpt-image-1-mini'])}
            </div>
            ${secretField('openaiApiKey', 'API Key')}
          </section>
          <section class="settings-card" data-provider-panel="azure">
            <h3>Azure OpenAI Images API</h3>
            ${textField('azureEndpoint', 'Endpoint URL', '貼上包含 api-version 的完整 URL')}
            ${selectField('azureAuthMode', '驗證方式', ['api-key', 'aad-token'])}
            ${secretField('azureApiKey', 'API Key / Token')}
          </section>
          <section class="settings-card" data-provider-panel="gemini-api">
            <h3>Gemini API</h3>
            ${textField('geminiApiEndpoint', 'Endpoint URL', 'https://generativelanguage.googleapis.com/v1beta')}
            ${textField('geminiApiModel', 'Model', 'gemini-3-pro-image-preview')}
            <div class="quick-row" data-model-target="geminiApiModel">
              ${quickButtons(['gemini-3-pro-image-preview', 'gemini-3.1-flash-image-preview'])}
            </div>
            ${secretField('geminiApiKey', 'API Key')}
          </section>
        </div>
        <div class="modal-actions">
          <button class="secondary-button" id="test-connection" type="button">測試連線</button>
          <span class="field-note" id="test-result">測試圖不會寫入歷史。</span>
        </div>
        <div class="error-box test-error-box" id="test-error-box" hidden></div>
        <div class="test-preview" id="test-preview"></div>
      </section>
    </div>

    <div class="modal" id="prompt-modal" hidden>
      <div class="modal-backdrop" data-close-prompt-modal></div>
      <section class="modal-card prompt-modal-card" role="dialog" aria-modal="true" aria-labelledby="prompt-modal-title">
        <div class="panel-heading">
          <div>
            <p class="eyebrow">Prompt</p>
            <h2 id="prompt-modal-title">生成提示詞</h2>
          </div>
          <button class="icon-button" type="button" data-close-prompt-modal aria-label="關閉提示詞">×</button>
        </div>
        <pre class="prompt-preview" id="history-prompt"></pre>
      </section>
    </div>

    <div class="lightbox" id="lightbox" hidden>
      <button class="icon-button lightbox-close" type="button" id="close-lightbox" aria-label="關閉預覽">×</button>
      <button class="nav-button prev" type="button" id="prev-image" aria-label="上一張">‹</button>
      <figure>
        <img id="lightbox-image" alt="生成圖片預覽" />
        <figcaption id="lightbox-caption"></figcaption>
      </figure>
      <button class="nav-button next" type="button" id="next-image" aria-label="下一張">›</button>
    </div>
  `;

  renderTemplateButtons();
  renderStyleGroups();
}

function bindEvents(): void {
  $('#open-settings').addEventListener('click', () => openModal());
  $('#start-creating').addEventListener('click', () => $('#workspace').scrollIntoView({ behavior: 'smooth' }));
  $('#random-template').addEventListener('click', applyRandomTemplate);
  $('#clear-prompt').addEventListener('click', () => updatePrompt(''));
  $('#fill-example').addEventListener('click', () => applyTemplate(templates[0]));
  $('#clear-styles').addEventListener('click', () => {
    settings.selectedStyles = [];
    persistSettings();
    renderStyleGroups();
  });
  $('#generate').addEventListener('click', () => void runGeneration(false));
  $('#download-zip').addEventListener('click', () => void downloadAllAsZip());
  $('#clear-history').addEventListener('click', () => void clearAllHistory());
  $('#test-connection').addEventListener('click', () => void runConnectionTest());
  $('#close-lightbox').addEventListener('click', closeLightbox);
  $('#prev-image').addEventListener('click', () => moveLightbox(-1));
  $('#next-image').addEventListener('click', () => moveLightbox(1));

  textarea('#prompt').addEventListener('input', event => updatePrompt((event.target as HTMLTextAreaElement).value, false));

  document.querySelectorAll<HTMLElement>('[data-setting]').forEach(element => {
    element.addEventListener('input', () => readSettingElement(element));
    element.addEventListener('change', () => readSettingElement(element));
  });

  document.querySelectorAll<HTMLElement>('[data-secret]').forEach(element => {
    element.addEventListener('input', () => {
      const key = element.dataset.secret as keyof Secrets;
      secrets = { ...secrets, [key]: (element as HTMLInputElement).value };
      persistSecrets();
    });
  });

  document.querySelectorAll<HTMLButtonElement>('[data-provider]').forEach(button => {
    button.addEventListener('click', () => {
      settings.provider = button.dataset.provider as Provider;
      persistSettings();
      applyReferenceLimits();
      updateAll();
    });
  });

  document.querySelectorAll<HTMLButtonElement>('[data-model]').forEach(button => {
    button.addEventListener('click', () => {
      const target = button.parentElement?.dataset.modelTarget as keyof AppSettings | undefined;
      if (!target) return;
      settings = { ...settings, [target]: button.dataset.model ?? '' };
      persistSettings();
      updateSettingInputs();
    });
  });

  document.querySelectorAll<HTMLButtonElement>('[data-toggle-secret]').forEach(button => {
    button.addEventListener('click', () => {
      const field = input(`#${button.dataset.toggleSecret}`);
      field.type = field.type === 'password' ? 'text' : 'password';
      button.textContent = field.type === 'password' ? '顯示' : '隱藏';
    });
  });

  document.querySelectorAll<HTMLElement>('[data-close-modal]').forEach(element => element.addEventListener('click', closeModal));
  document.querySelectorAll<HTMLElement>('[data-close-prompt-modal]').forEach(element => element.addEventListener('click', closePromptModal));
  document.querySelectorAll<HTMLButtonElement>('[data-template-index]').forEach(button => {
    button.addEventListener('click', () => applyTemplate(templates[Number(button.dataset.templateIndex)]));
  });

  const refInput = input('#reference-input');
  refInput.addEventListener('change', () => {
    if (refInput.files) void addReferenceFiles([...refInput.files]);
    refInput.value = '';
  });

  const dropzone = $('#dropzone');
  dropzone.addEventListener('dragover', event => {
    event.preventDefault();
    dropzone.classList.add('dragging');
  });
  dropzone.addEventListener('dragleave', () => dropzone.classList.remove('dragging'));
  dropzone.addEventListener('drop', event => {
    event.preventDefault();
    dropzone.classList.remove('dragging');
    void addReferenceFiles([...event.dataTransfer?.files ?? []]);
  });

  document.addEventListener('paste', event => {
    const files = [...event.clipboardData?.items ?? []]
      .filter(item => item.kind === 'file')
      .map(item => item.getAsFile())
      .filter((file): file is File => Boolean(file));
    if (files.length > 0) void addReferenceFiles(files);
  });

  document.addEventListener('keydown', event => {
    if (event.altKey && event.key.toLowerCase() === 's') {
      event.preventDefault();
      openModal();
    }
    if (event.altKey && event.key.toLowerCase() === 'c') {
      event.preventDefault();
      settings.selectedStyles = [];
      persistSettings();
      renderStyleGroups();
    }
    if (event.ctrlKey && event.key === 'Enter') {
      event.preventDefault();
      void runGeneration(false);
    }
    if (event.key === 'Escape') {
      closeModal();
      closePromptModal();
      closeLightbox();
    }
    if (!$('#lightbox').hasAttribute('hidden') && event.key === 'ArrowLeft') moveLightbox(-1);
    if (!$('#lightbox').hasAttribute('hidden') && event.key === 'ArrowRight') moveLightbox(1);
  });
}

function readSettingElement(element: HTMLElement): void {
  const key = element.dataset.setting as keyof AppSettings;
  const raw = element instanceof HTMLInputElement && element.type === 'checkbox'
    ? element.checked
    : element instanceof HTMLInputElement || element instanceof HTMLSelectElement
      ? element.value
      : '';
  const value = key === 'count' ? clamp(Number(raw), 1, 10) : key === 'compression' ? clamp(Number(raw), 0, 100) : raw;
  settings = { ...settings, [key]: value };
  if (key === 'format') toggleCompression();
  if (key === 'provider') applyReferenceLimits();
  persistSettings();
  updateProviderUi();
}

function updateAll(): void {
  updateSettingInputs();
  updateSecretInputs();
  updatePrompt(promptText, false);
  updateProviderUi();
  renderReferences();
  renderHistory();
  toggleCompression();
}

function updateSettingInputs(): void {
  document.querySelectorAll<HTMLInputElement | HTMLSelectElement>('[data-setting]').forEach(element => {
    const key = element.dataset.setting as keyof AppSettings;
    const value = settings[key];
    if (element instanceof HTMLInputElement && element.type === 'checkbox') {
      element.checked = Boolean(value);
    } else {
      element.value = Array.isArray(value) ? value.join(',') : String(value);
    }
  });
}

function updateSecretInputs(): void {
  document.querySelectorAll<HTMLInputElement>('[data-secret]').forEach(element => {
    const key = element.dataset.secret as keyof Secrets;
    element.value = secrets[key];
  });
}

function updatePrompt(value: string, syncField = true): void {
  promptText = value.slice(0, 32000);
  if (syncField) textarea('#prompt').value = promptText;
  $('#prompt-count').textContent = String(promptText.length);
}

function updateProviderUi(): void {
  $('#provider-label').textContent = providerName(settings.provider);
  $('#reference-limit').textContent = `目前上限 ${getReferenceLimit()} 張`;
  document.querySelectorAll<HTMLElement>('.gemini-only').forEach(element => {
    element.hidden = settings.provider !== 'gemini-api';
  });
  document.querySelectorAll<HTMLButtonElement>('[data-provider]').forEach(button => {
    button.classList.toggle('active', button.dataset.provider === settings.provider);
  });
  document.querySelectorAll<HTMLElement>('[data-provider-panel]').forEach(panel => {
    panel.classList.toggle('active', panel.dataset.providerPanel === settings.provider);
  });
}

function toggleCompression(): void {
  const compression = input('[data-setting="compression"]');
  compression.disabled = !['jpeg', 'webp'].includes(settings.format);
}

function renderTemplateButtons(): void {
  $('#template-grid').innerHTML = templates
    .map((template, index) => `<button class="template-card" type="button" data-template-index="${index}"><strong>${template.name}</strong><span>${template.prompt}</span></button>`)
    .join('');
}

function renderStyleGroups(): void {
  $('#style-groups').innerHTML = styleGroups
    .map(
      group => `
        <section class="style-group">
          <h3>${group.category}</h3>
          <div class="chip-row">
            ${group.tags
              .map(tag => `<button class="style-chip ${settings.selectedStyles.includes(tag) ? 'selected' : ''}" type="button" data-style="${tag}">${tag}</button>`)
              .join('')}
          </div>
        </section>`
    )
    .join('');

  document.querySelectorAll<HTMLButtonElement>('[data-style]').forEach(button => {
    button.addEventListener('click', () => {
      const tag = button.dataset.style ?? '';
      settings.selectedStyles = settings.selectedStyles.includes(tag)
        ? settings.selectedStyles.filter(item => item !== tag)
        : [...settings.selectedStyles, tag];
      persistSettings();
      renderStyleGroups();
    });
  });
}

function applyTemplate(template: (typeof templates)[number]): void {
  updatePrompt(resolveTemplatePrompt(template.prompt));
  settings.selectedStyles = [...new Set(template.styles)];
  persistSettings();
  renderStyleGroups();
  $('#workspace').scrollIntoView({ behavior: 'smooth' });
}

function applyRandomTemplate(): void {
  const template = templates[Math.floor(Math.random() * templates.length)];
  applyTemplate(template);
}

async function addReferenceFiles(files: File[]): Promise<void> {
  clearError();
  for (const file of files) {
    try {
      validateReferenceFile(file);
      const hash = await hashFile(file);
      if (references.some(reference => reference.hash === hash)) throw new Error(`「${file.name}」已加入，略過重複圖片。`);
      if (references.length >= getReferenceLimit()) throw new Error(`${providerName(settings.provider)} 最多可加入 ${getReferenceLimit()} 張參考圖片。`);
      const normalizedFile = await normalizeReferenceFile(file);
      references.push({
        id: crypto.randomUUID(),
        file: normalizedFile,
        hash,
        objectUrl: URL.createObjectURL(normalizedFile),
        mimeType: normalizedFile.type,
        sizeBytes: normalizedFile.size
      });
    } catch (error) {
      showError(error);
    }
  }
  renderReferences();
}

function validateReferenceFile(file: File): void {
  const type = normalizeMimeType(file.type);
  const extensionSupported = /\.(png|jpe?g|heic|heif)$/i.test(file.name);
  if (!isSupportedReferenceMimeType(type) && !extensionSupported) throw new Error(`「${file.name}」不是支援的圖片格式，請使用 PNG、JPEG 或 iPhone HEIC。`);
  const maxBytes = 50 * 1024 * 1024;
  if (file.size > maxBytes) throw new Error(`「${file.name}」超過單張 50 MB 限制。`);
}

async function normalizeReferenceFile(file: File): Promise<File> {
  const image = await decodeReferenceImage(file);
  try {
    const maxSide = settings.limitReferenceImageLongSide ? 1920 : 4096;
    const { width, height } = constrainDimensions(image.width, image.height, maxSide);
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('瀏覽器無法建立圖片轉換畫布。');
    context.drawImage(image.source, 0, 0, width, height);
    const blob = await canvasToBlob(canvas, 'image/png');
    return new File([blob], normalizedReferenceFileName(file.name), { type: 'image/png', lastModified: Date.now() });
  } finally {
    image.close();
  }
}

async function decodeReferenceImage(file: File): Promise<{ source: CanvasImageSource; width: number; height: number; close: () => void }> {
  if ('createImageBitmap' in window) {
    try {
      const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
      return { source: bitmap, width: bitmap.width, height: bitmap.height, close: () => bitmap.close() };
    } catch {
      // Safari may decode camera formats through HTMLImageElement even when createImageBitmap rejects them.
    }
  }

  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      resolve({
        source: image,
        width: image.naturalWidth,
        height: image.naturalHeight,
        close: () => URL.revokeObjectURL(url)
      });
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error(`「${file.name}」無法在瀏覽器中解碼，請改用 PNG 或 JPEG。`));
    };
    image.src = url;
  });
}

function canvasToBlob(canvas: HTMLCanvasElement, type: string): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(blob => {
      if (blob) resolve(blob);
      else reject(new Error('圖片轉換失敗，請改用 PNG 或 JPEG。'));
    }, type);
  });
}

function constrainDimensions(width: number, height: number, maxSide: number): { width: number; height: number } {
  const side = Math.max(width, height);
  if (side <= maxSide) return { width, height };
  const scale = maxSide / side;
  return { width: Math.max(1, Math.round(width * scale)), height: Math.max(1, Math.round(height * scale)) };
}

function normalizedReferenceFileName(name: string): string {
  const stem = name.replace(/\.[^.]+$/, '') || 'reference';
  return `${stem}.png`;
}

function isSupportedReferenceMimeType(type: string): boolean {
  return ['image/png', 'image/jpeg', 'image/heic', 'image/heif'].includes(type) || type.startsWith('image/heic-') || type.startsWith('image/heif-');
}

function applyReferenceLimits(): void {
  const limit = getReferenceLimit();
  if (references.length <= limit) return;
  const removed = references.splice(limit);
  removed.forEach(reference => URL.revokeObjectURL(reference.objectUrl));
  showError(`${providerName(settings.provider)} 最多可加入 ${limit} 張參考圖片，已移除超出限制的項目。`);
  renderReferences();
}

function renderReferences(): void {
  const list = $('#reference-list');
  if (references.length === 0) {
    list.innerHTML = '<p class="empty-state">尚未加入參考圖片。</p>';
    return;
  }
  list.innerHTML = references
    .map(
      reference => `
        <article class="reference-item">
          <img src="${reference.objectUrl}" alt="參考圖片預覽" />
          <div>
            <strong>${escapeHtml(reference.file.name || 'reference image')}</strong>
            <span>${formatBytes(reference.sizeBytes)}</span>
          </div>
          <button class="icon-button" type="button" data-remove-reference="${reference.id}" aria-label="移除參考圖片">×</button>
        </article>`
    )
    .join('');
  document.querySelectorAll<HTMLButtonElement>('[data-remove-reference]').forEach(button => {
    button.addEventListener('click', () => {
      const id = button.dataset.removeReference;
      const reference = references.find(item => item.id === id);
      if (reference) URL.revokeObjectURL(reference.objectUrl);
      references = references.filter(item => item.id !== id);
      renderReferences();
    });
  });
}

async function runGeneration(isTest: boolean): Promise<void> {
  if (busy) return;
  clearError();
  const rawPrompt = promptText.trim();
  try {
    if (!rawPrompt) throw new Error('請先輸入提示詞。');
    if (rawPrompt.length > 32000) throw new Error('提示詞超過 32000 字元限制。');
    applyReferenceLimits();
    const structuredPrompt = buildStructuredPrompt(rawPrompt, settings.selectedStyles, settings.provider, settings.geminiAspectRatio, settings.geminiImageSize);
    setBusy(true);
    const results = await generateImages({ settings, secrets, prompt: structuredPrompt, referenceImages: references });
    if (isTest) return;
    const createdAt = Date.now();
    const entries = await Promise.all(
      results.map(async (result, index) => {
        const dimensions = await getImageDimensions(result.blob);
        const ext = fileExtension(result.mimeType, settings.format);
        const entry: GeneratedImageHistoryEntry = {
          id: crypto.randomUUID(),
          createdAt: createdAt + index,
          provider: settings.provider,
          prompt: rawPrompt,
          model: currentModel(),
          mimeType: result.mimeType,
          fileName: timestampFileName(new Date(createdAt), index + 1, ext),
          width: dimensions?.width,
          height: dimensions?.height,
          sizeBytes: result.blob.size,
          blob: result.blob
        };
        return entry;
      })
    );
    await addHistory(entries);
    await refreshHistory();
    setStatus('完成');
  } catch (error) {
    showError(error);
    setStatus('發生錯誤');
  } finally {
    setBusy(false);
  }
}

async function runConnectionTest(): Promise<void> {
  clearError('#test-error-box');
  const result = $('#test-result');
  const preview = $('#test-preview');
  result.textContent = '測試中...';
  preview.innerHTML = '';
  if (testPreviewUrl) URL.revokeObjectURL(testPreviewUrl);
  try {
    const images = await testConnection({ settings, secrets });
    const first = images[0];
    testPreviewUrl = URL.createObjectURL(first.blob);
    preview.innerHTML = `<img src="${testPreviewUrl}" alt="測試連線產生的圖片" />`;
    result.textContent = '測試成功，測試圖未寫入歷史。';
  } catch (error) {
    result.textContent = '測試失敗。';
    showError(error, '#test-error-box');
  }
}

async function refreshHistory(): Promise<void> {
  try {
    historyEntries = await getHistory();
    renderHistory();
  } catch (error) {
    showError(error);
  }
}

function renderHistory(): void {
  const gallery = $('#gallery');
  const usage = getHistoryUsage(historyEntries);
  $('#summary-box').textContent = `歷史紀錄：${usage.count} / ${HISTORY_LIMIT} 張，占用 ${formatBytes(usage.bytes)}`;

  const liveIds = new Set(historyEntries.map(entry => entry.id));
  for (const [id, url] of historyUrls.entries()) {
    if (!liveIds.has(id)) {
      URL.revokeObjectURL(url);
      historyUrls.delete(id);
    }
  }

  if (historyEntries.length === 0) {
    gallery.innerHTML = '<p class="empty-state">尚未產生圖片。完成生成後，最近 36 張會保存在這裡。</p>';
    return;
  }

  gallery.innerHTML = historyEntries
    .map((entry, index) => {
      const url = getHistoryUrl(entry);
      const dimensions = entry.width && entry.height ? `${entry.width}×${entry.height}` : '尺寸未知';
      return `
        <article class="image-card">
          <button class="thumb-button" type="button" data-open-lightbox="${index}">
            <img src="${url}" alt="生成圖片縮圖" />
          </button>
          <div class="image-card-body">
            <strong>${entry.fileName}</strong>
            <span>${providerName(entry.provider)} · ${dimensions} · ${formatBytes(entry.sizeBytes)}</span>
            <div class="card-actions">
              <button class="text-button" type="button" data-view-prompt="${entry.id}">提示詞</button>
              <button class="text-button" type="button" data-download="${entry.id}">下載</button>
              <button class="text-button danger" type="button" data-delete="${entry.id}">刪除</button>
            </div>
          </div>
        </article>`;
    })
    .join('');

  document.querySelectorAll<HTMLButtonElement>('[data-open-lightbox]').forEach(button => {
    button.addEventListener('click', () => openLightbox(Number(button.dataset.openLightbox)));
  });
  document.querySelectorAll<HTMLButtonElement>('[data-download]').forEach(button => {
    button.addEventListener('click', () => {
      const entry = historyEntries.find(item => item.id === button.dataset.download);
      if (entry) downloadBlob(entry.blob, entry.fileName);
    });
  });
  document.querySelectorAll<HTMLButtonElement>('[data-view-prompt]').forEach(button => {
    button.addEventListener('click', () => showHistoryPrompt(button.dataset.viewPrompt ?? ''));
  });
  document.querySelectorAll<HTMLButtonElement>('[data-delete]').forEach(button => {
    button.addEventListener('click', () => void removeHistoryEntry(button.dataset.delete ?? ''));
  });
}

function showHistoryPrompt(id: string): void {
  const entry = historyEntries.find(item => item.id === id);
  if (!entry) return;
  $('#history-prompt').textContent = entry.prompt || '此圖片未保存提示詞。';
  $('#prompt-modal').removeAttribute('hidden');
}

function closePromptModal(): void {
  $('#prompt-modal').setAttribute('hidden', '');
}

async function removeHistoryEntry(id: string): Promise<void> {
  if (!id) return;
  try {
    await deleteHistory(id);
    await refreshHistory();
  } catch (error) {
    showError(error);
  }
}

async function clearAllHistory(): Promise<void> {
  if (historyEntries.length === 0) return;
  try {
    await clearHistory();
    closeLightbox();
    await refreshHistory();
  } catch (error) {
    showError(error);
  }
}

async function downloadAllAsZip(): Promise<void> {
  if (historyEntries.length === 0) {
    showError('目前沒有可下載的歷史圖片。');
    return;
  }
  try {
    const zip = await buildZip(historyEntries.map(entry => ({ name: entry.fileName, blob: entry.blob })));
    downloadBlob(zip, `generated_images_${new Date().toISOString().slice(0, 10)}.zip`);
  } catch (error) {
    showError(new Error('ZIP 產生失敗。', { cause: error }));
  }
}

function openLightbox(index: number): void {
  if (!historyEntries[index]) return;
  lightboxIndex = index;
  const lightbox = $('#lightbox');
  lightbox.removeAttribute('hidden');
  updateLightbox();
}

function closeLightbox(): void {
  $('#lightbox').setAttribute('hidden', '');
  lightboxIndex = -1;
}

function moveLightbox(delta: number): void {
  if (lightboxIndex < 0 || historyEntries.length === 0) return;
  lightboxIndex = (lightboxIndex + delta + historyEntries.length) % historyEntries.length;
  updateLightbox();
}

function updateLightbox(): void {
  const entry = historyEntries[lightboxIndex];
  if (!entry) return;
  const image = $('#lightbox-image') as HTMLImageElement;
  image.src = getHistoryUrl(entry);
  const dimensions = entry.width && entry.height ? `${entry.width}×${entry.height}` : '尺寸未知';
  $('#lightbox-caption').textContent = `${entry.fileName} · ${dimensions} · ${formatBytes(entry.sizeBytes)}`;
}

function openModal(): void {
  $('#settings-modal').removeAttribute('hidden');
  updateProviderUi();
  document.querySelector<HTMLElement>('[data-provider-panel].active input, [data-provider-panel].active select')?.focus();
}

function closeModal(): void {
  $('#settings-modal').setAttribute('hidden', '');
}

function setBusy(nextBusy: boolean): void {
  busy = nextBusy;
  const button = $('#generate') as HTMLButtonElement;
  button.disabled = busy;
  button.textContent = busy ? '生成中...' : '開始生圖';
  if (busy) {
    startedAt = Date.now();
    setStatus('生成中');
    elapsedTimer = window.setInterval(updateTimer, 250);
  } else if (elapsedTimer) {
    window.clearInterval(elapsedTimer);
    elapsedTimer = undefined;
  }
}

function updateTimer(): void {
  const seconds = Math.floor((Date.now() - startedAt) / 1000);
  const mm = String(Math.floor(seconds / 60)).padStart(2, '0');
  const ss = String(seconds % 60).padStart(2, '0');
  $('#timer').textContent = `${mm}:${ss}`;
}

function setStatus(status: '等待輸入' | '生成中' | '完成' | '發生錯誤'): void {
  const pill = $('#status-pill');
  pill.textContent = status;
  pill.dataset.status = status;
}

function showError(error: unknown, selector = '#error-box'): void {
  const box = $(selector);
  const presentation = formatError(error, secrets);
  const message = document.createElement('p');
  message.className = 'error-message';
  message.textContent = presentation.summary;
  box.replaceChildren(message);

  if (typeof error !== 'string') {
    const details = document.createElement('details');
    details.className = 'error-details';
    const summary = document.createElement('summary');
    summary.textContent = '詳細資訊';
    const content = document.createElement('pre');
    content.textContent = presentation.details;
    details.append(summary, content);
    box.append(details);
  }
  box.removeAttribute('hidden');
}

function clearError(selector = '#error-box'): void {
  const box = $(selector);
  box.replaceChildren();
  box.setAttribute('hidden', '');
}

function persistSettings(): void {
  try {
    saveSettings(settings);
  } catch (error) {
    showError(error);
  }
}

function persistSecrets(): void {
  try {
    saveSecrets(secrets);
  } catch (error) {
    showError(error);
  }
}

function currentModel(): string {
  if (settings.provider === 'openai') return settings.openaiModel;
  if (settings.provider === 'gemini-api') return settings.geminiApiModel;
  return settings.azureEndpoint;
}

function providerName(provider: Provider): string {
  if (provider === 'openai') return 'OpenAI';
  if (provider === 'azure') return 'Azure OpenAI';
  return 'Gemini API';
}

function getReferenceLimit(): number {
  return settings.provider === 'gemini-api' ? 14 : 16;
}

function getHistoryUrl(entry: GeneratedImageHistoryEntry): string {
  const existing = historyUrls.get(entry.id);
  if (existing) return existing;
  const url = URL.createObjectURL(entry.blob);
  historyUrls.set(entry.id, url);
  return url;
}

async function hashFile(file: File): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', await file.arrayBuffer());
  return [...new Uint8Array(digest)].map(byte => byte.toString(16).padStart(2, '0')).join('');
}

function normalizeMimeType(type: string): string {
  if (type === 'image/jpg') return 'image/jpeg';
  return type.toLowerCase();
}

function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(Math.max(value, min), max);
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' })[char] ?? char);
}

function selectField(key: keyof AppSettings, label: string, options: string[], extraClass = ''): string {
  return `
    <label class="field ${extraClass}">
      <span>${label}</span>
      <select data-setting="${key}">
        ${options.map(option => `<option value="${option}">${option}</option>`).join('')}
      </select>
    </label>`;
}

function numberField(key: keyof AppSettings, label: string, min: number, max: number): string {
  return `
    <label class="field">
      <span>${label}</span>
      <input data-setting="${key}" type="number" min="${min}" max="${max}" />
    </label>`;
}

function textField(key: keyof AppSettings, label: string, placeholder: string): string {
  return `
    <label class="field">
      <span>${label}</span>
      <input id="${key}" data-setting="${key}" type="text" placeholder="${placeholder}" />
    </label>`;
}

function secretField(key: keyof Secrets, label: string): string {
  return `
    <label class="field secret-field">
      <span>${label}</span>
      <div>
        <input id="${key}" data-secret="${key}" type="password" autocomplete="off" />
        <button class="text-button" type="button" data-toggle-secret="${key}">顯示</button>
      </div>
    </label>`;
}

function quickButtons(values: string[]): string {
  return values.map(value => `<button class="quick-button" type="button" data-model="${value}">${value}</button>`).join('');
}
