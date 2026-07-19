import type { GenerateRequest, ImageResult } from './types';
import { assertUrl, base64ToBlob, blobToBase64 } from './utils';
import { ProviderResponseError, type ResponseSnapshot } from './errors';

const TEST_PROMPT = '一枚透明玻璃小方塊，柔和光，乾淨背景';

export async function generateImages(request: GenerateRequest): Promise<ImageResult[]> {
  validateProvider(request);
  if (request.settings.provider === 'openai') return callOpenAI(request);
  if (request.settings.provider === 'azure') return callAzure(request);
  return callGemini(request);
}

export async function testConnection(request: Omit<GenerateRequest, 'prompt' | 'referenceImages'>): Promise<ImageResult[]> {
  return generateImages({ ...request, prompt: TEST_PROMPT, referenceImages: [] });
}

function validateProvider({ settings, secrets }: GenerateRequest): void {
  if (settings.provider === 'openai') {
    assertUrl(settings.openaiBaseUrl, 'OpenAI Base URL');
    if (!secrets.openaiApiKey.trim()) throw new Error('請先填入 OpenAI API Key。');
  } else if (settings.provider === 'azure') {
    assertUrl(settings.azureEndpoint, 'Azure Endpoint URL');
    if (!secrets.azureApiKey.trim()) throw new Error(settings.azureAuthMode === 'aad-token' ? '請先填入 Azure AAD Token。' : '請先填入 Azure API Key。');
  } else {
    assertUrl(settings.geminiApiEndpoint, 'Gemini API Endpoint URL');
    if (!secrets.geminiApiKey.trim()) throw new Error('請先填入 Gemini API Key。');
  }
}

async function callOpenAI({ settings, secrets, prompt, referenceImages, signal }: GenerateRequest): Promise<ImageResult[]> {
  const baseUrl = settings.openaiBaseUrl.replace(/\/+$/, '');
  const headers = { Authorization: `Bearer ${secrets.openaiApiKey}` };
  if (referenceImages.length > 0) {
    const form = buildImageForm(settings, prompt, referenceImages.map(image => image.file));
    const response = await fetch(`${baseUrl}/images/edits`, { method: 'POST', headers, body: form, signal });
    return parseOpenAiLikeResponse(response, settings.format);
  }

  const response = await fetch(`${baseUrl}/images/generations`, {
    method: 'POST',
    headers: { ...headers, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: settings.openaiModel,
      prompt,
      size: settings.size,
      quality: settings.quality,
      n: settings.count,
      background: settings.background,
      output_format: settings.format,
      output_compression: settings.compression,
      moderation: settings.moderation
    }),
    signal
  });
  return parseOpenAiLikeResponse(response, settings.format);
}

async function callAzure({ settings, secrets, prompt, referenceImages, signal }: GenerateRequest): Promise<ImageResult[]> {
  const headers: Record<string, string> =
    settings.azureAuthMode === 'aad-token'
      ? { Authorization: `Bearer ${secrets.azureApiKey}` }
      : { 'api-key': secrets.azureApiKey };

  if (referenceImages.length > 0) {
    const form = buildImageForm(settings, prompt, referenceImages.map(image => image.file));
    const response = await fetch(settings.azureEndpoint, { method: 'POST', headers, body: form, signal });
    return parseOpenAiLikeResponse(response, settings.format);
  }

  const response = await fetch(settings.azureEndpoint, {
    method: 'POST',
    headers: { ...headers, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      prompt,
      size: settings.size,
      quality: settings.quality,
      n: settings.count,
      background: settings.background,
      output_format: settings.format,
      output_compression: settings.compression,
      moderation: settings.moderation
    }),
    signal
  });
  return parseOpenAiLikeResponse(response, settings.format);
}

async function callGemini({ settings, secrets, prompt, referenceImages, signal }: GenerateRequest): Promise<ImageResult[]> {
  const endpoint = `${settings.geminiApiEndpoint.replace(/\/+$/, '')}/models/${encodeURIComponent(settings.geminiApiModel)}:generateContent`;
  const parts: Array<Record<string, unknown>> = [
    {
      text: `${prompt}\n\nAspect ratio: ${settings.geminiAspectRatio}\nResolution: ${settings.geminiImageSize}`
    }
  ];

  for (const image of referenceImages) {
    parts.push({
      inlineData: {
        mimeType: image.mimeType,
        data: await blobToBase64(image.file)
      }
    });
  }

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': secrets.geminiApiKey
    },
    body: JSON.stringify({
      contents: [{ parts }],
      generationConfig: {
        responseModalities: ['TEXT', 'IMAGE']
      }
    }),
    signal
  });
  return parseGeminiResponse(response);
}

function buildImageForm(settings: GenerateRequest['settings'], prompt: string, files: File[]): FormData {
  const form = new FormData();
  form.set('model', settings.provider === 'openai' ? settings.openaiModel : '');
  form.set('prompt', prompt);
  form.set('size', settings.size);
  form.set('quality', settings.quality);
  form.set('n', String(settings.count));
  form.set('background', settings.background);
  form.set('output_format', settings.format);
  form.set('output_compression', String(settings.compression));
  form.set('moderation', settings.moderation);
  files.forEach((file, index) => form.append(files.length === 1 ? 'image' : 'image[]', file, file.name || `reference-${index}.png`));
  return form;
}

async function parseOpenAiLikeResponse(response: Response, fallbackFormat: string): Promise<ImageResult[]> {
  const { json, snapshot } = await parseJson(response);
  const data = Array.isArray(json.data) ? json.data : [];
  const results = data
    .map((item: Record<string, unknown>) => {
      const b64 = typeof item.b64_json === 'string' ? item.b64_json : typeof item.b64Json === 'string' ? item.b64Json : undefined;
      if (!b64) return undefined;
      const mimeType = `image/${fallbackFormat === 'jpg' ? 'jpeg' : fallbackFormat}`;
      return { blob: base64ToBlob(b64, mimeType), mimeType };
    })
    .filter((item): item is ImageResult => Boolean(item));

  if (results.length === 0) throw new ProviderResponseError('回應中沒有可解析的圖片資料。', snapshot);
  return results;
}

async function parseGeminiResponse(response: Response): Promise<ImageResult[]> {
  const { json, snapshot } = await parseJson(response);
  const candidates = Array.isArray(json.candidates) ? json.candidates : [];
  const results: ImageResult[] = [];

  for (const candidate of candidates as Array<Record<string, unknown>>) {
    const content = candidate.content as Record<string, unknown> | undefined;
    const parts = Array.isArray(content?.parts) ? content.parts : [];
    for (const part of parts as Array<Record<string, unknown>>) {
      const inlineData = (part.inlineData ?? part.inline_data) as Record<string, unknown> | undefined;
      const data = inlineData?.data;
      const mimeType = inlineData?.mimeType ?? inlineData?.mime_type;
      if (typeof data === 'string' && typeof mimeType === 'string') {
        results.push({ blob: base64ToBlob(data, mimeType), mimeType });
      }
    }
  }

  if (results.length === 0) throw new ProviderResponseError('Gemini API 回應中沒有 inline image。', snapshot);
  return results;
}

async function parseJson(response: Response): Promise<{ json: Record<string, unknown>; snapshot: ResponseSnapshot }> {
  const body = await response.text();
  const snapshot: ResponseSnapshot = {
    status: response.status,
    statusText: response.statusText,
    url: response.url,
    headers: Object.fromEntries(response.headers.entries()),
    body
  };
  let parsed: unknown;
  try {
    parsed = JSON.parse(body) as unknown;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    const summary = response.ok ? `回應 JSON 格式錯誤：${message}` : `請求失敗：HTTP ${response.status}`;
    throw new ProviderResponseError(summary, snapshot, { cause: error });
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new ProviderResponseError('回應 JSON 格式錯誤：頂層資料必須是物件。', snapshot);
  }

  const json = parsed as Record<string, unknown>;
  if (!response.ok) {
    const providerMessage = extractProviderError(json);
    throw new ProviderResponseError(`請求失敗：HTTP ${response.status}${providerMessage ? `，${providerMessage}` : ''}`, snapshot);
  }
  return { json, snapshot };
}

function extractProviderError(json: Record<string, unknown>): string {
  const error = json.error;
  if (typeof error === 'string') return error;
  if (error && typeof error === 'object') {
    const message = (error as Record<string, unknown>).message;
    if (typeof message === 'string') return message;
  }
  return '';
}
