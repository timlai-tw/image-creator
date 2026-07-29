(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))n(e);new MutationObserver(e=>{for(let t of e)if(t.type===`childList`)for(let e of t.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&n(e)}).observe(document,{childList:!0,subtree:!0});function t(e){let t={};return e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),e.crossOrigin===`use-credentials`?t.credentials=`include`:e.crossOrigin===`anonymous`?t.credentials=`omit`:t.credentials=`same-origin`,t}function n(e){if(e.ep)return;e.ep=!0;let n=t(e);fetch(e.href,n)}})();var e=class extends Error{response;constructor(e,t,n){super(e,n),this.name=`ProviderResponseError`,this.response=t}};function t(e,t){let r=e instanceof TypeError&&e.message.toLowerCase().includes(`fetch`)?`網路請求失敗，可能是 CORS、連線中斷或 Endpoint 無法存取。`:e instanceof Error?e.message:String(e),a=n(e,new WeakSet,t);return{summary:i(r,t),details:i(JSON.stringify(a,null,2)??String(a),t)}}function n(e,t,a,o=``){if(r(o))return`[REDACTED]`;if(e==null||typeof e==`boolean`||typeof e==`number`)return e;if(typeof e==`string`)return i(e,a);if(typeof e==`bigint`||typeof e==`symbol`||typeof e==`function`)return String(e);if(t.has(e))return`[Circular]`;if(t.add(e),e instanceof Error){let r={name:e.name,message:e.message,stack:e.stack};e.cause!==void 0&&(r.cause=n(e.cause,t,a,`cause`));for(let i of Object.keys(e))i in r||(r[i]=n(e[i],t,a,i));return r}if(Array.isArray(e))return e.map(e=>n(e,t,a));let s={};for(let[r,i]of Object.entries(e))s[r]=n(i,t,a,r);return s}function r(e){return/^(?:authorization|proxy-authorization|api[-_]?key|x-api-key|token|access[-_]?token|refresh[-_]?token|password|secret|client[-_]?secret|cookie|set-cookie)$/i.test(e)}function i(e,t){let n=e,r=[t.openaiApiKey,t.azureApiKey,t.geminiApiKey].map(e=>e.trim()).filter(Boolean).sort((e,t)=>t.length-e.length);for(let e of r)n=n.split(e).join(`[REDACTED]`);return n=n.replace(/(["']?(?:authorization|proxy-authorization|api[-_]?key|x-api-key|token|access[-_]?token|refresh[-_]?token|password|secret|client[-_]?secret|cookie|set-cookie)["']?\s*[:=]\s*)(["'])(.*?)\2/gi,`$1$2[REDACTED]$2`),n=n.replace(/([?&](?:api[-_]?key|key|token|access[-_]?token|refresh[-_]?token|sig|signature|code)=)[^&#\s"']*/gi,`$1[REDACTED]`),n=n.replace(/((?:authorization|proxy-authorization)\s*[:=]\s*(?:Bearer\s+|Basic\s+)?)[^\s"',;}\]]+/gi,`$1[REDACTED]`),n=n.replace(/(["']?(?:api[-_]?key|x-api-key|token|access[-_]?token|refresh[-_]?token|password|secret|client[-_]?secret)["']?\s*[:=]\s*["']?)[^"',\s;}\]]+/gi,`$1[REDACTED]`),n}var a={光線:[`斜射晨光`,`雨後反光`,`柔霧漫射`,`低角度夕照`],材質:[`磨砂玻璃`,`手作陶土`,`拉絲金屬`,`棉麻織紋`],場景:[`寧靜巷弄`,`半開放展廳`,`山谷湖畔`,`未來車站`]},o=[{name:`晨光咖啡館`,prompt:`晨光穿透的石材咖啡館，奶泡紋理與杯緣蒸氣清晰可見，近距離拍攝`,styles:[`寫實`,`柔和光`,`溫暖`,`特寫`]},{name:`雲端浮島`,prompt:`雲海之上懸停著碎片群島與水幕，廣角視野，柔光暈染`,styles:[`奇幻`,`夢幻`,`廣角`,`柔和光`]},{name:`童話氣球遊行`,prompt:`童話城市的氣球遊行，小朋友在空中揮手，甜美柔彩`,styles:[`繪本`,`可愛`,`粉彩`,`夢幻`]},{name:`水彩山嵐湖`,prompt:`山嵐繚繞的湖面與松林倒影，水彩暈染層次細膩`,styles:[`水彩`,`自然`,`安靜`,`低彩度`]},{name:`像素霓虹街機`,prompt:`8-bit 霓虹遊戲廳走道，雨後水漬倒影，速度感強`,styles:[`像素風`,`霓虹`,`活力`,`賽博朋克`]},{name:`3D 爆炸結構`,prompt:`金屬質感智慧手錶剖面展開示意，結構清晰`,styles:[`3D`,`金屬感`,`概念藝術`,`乾淨`]},{name:`電影感追逐`,prompt:`未來城市磁浮列車高速穿梭追逐，強烈光影對比`,styles:[`電影感`,`高對比`,`未來感`,`長焦`]},{name:`復古旅行海報`,prompt:`復古旅行海報，手繪字體與色塊構成，復古紙張紋理`,styles:[`插畫`,`復古`,`紙質感`,`平面`]},{name:`玻璃未來展廳`,prompt:`全玻璃展廳展示科技裝置，空間極簡、線條精準`,styles:[`寫實`,`玻璃感`,`極簡`,`未來感`]},{name:`陶瓷茶具特寫`,prompt:`手作陶瓷茶杯特寫，光澤質感與手作紋理清晰`,styles:[`寫實`,`陶瓷感`,`微距`,`特寫`]},{name:`布料質感時裝`,prompt:`層疊布料的時裝造型，材質細節明顯，背景純色`,styles:[`棚拍`,`布料感`,`乾淨`,`特寫`]},{name:`紙雕城市模型`,prompt:`紙雕街區模型，幾何建築層次分明，光影細緻`,styles:[`紙質感`,`概念藝術`,`柔和光`,`極簡`]}],s=[{category:`畫風`,tags:[`寫實`,`插畫`,`繪本`,`水彩`,`像素風`,`3D`,`電影感`]},{category:`情緒`,tags:[`溫暖`,`夢幻`,`活力`,`安靜`,`可愛`]},{category:`光線`,tags:[`柔和光`,`棚拍`,`黃金時刻`,`霓虹`,`高對比`]},{category:`色彩`,tags:[`粉彩`,`繽紛`,`低彩度`,`單色`,`乾淨`]},{category:`構圖`,tags:[`廣角`,`特寫`,`極簡`,`平面`,`史詩`,`概念藝術`]},{category:`主題`,tags:[`賽博朋克`,`奇幻`,`自然`,`未來感`,`復古`]},{category:`材質`,tags:[`玻璃感`,`金屬感`,`紙質感`,`布料感`,`陶瓷感`]},{category:`鏡頭`,tags:[`微距`,`移軸`,`散景`,`長焦`,`魚眼`]}];function c(e){return e.replace(/\{\{(.+?)\}\}/g,(e,t)=>{let n=a[t.trim()];return n?.length?n[Math.floor(Math.random()*n.length)]:t})}function ee(e,t,n,r,i){let a=new Map(s.map(e=>[e.category,e.tags])),o=e=>t.filter(t=>a.get(e)?.includes(t)),c={主題:e.trim(),環境:[...o(`主題`),...o(`材質`),...o(`構圖`)],光影:[...o(`光線`),...o(`色彩`),...o(`鏡頭`)],風格:[...o(`畫風`),...o(`情緒`)],權重:{主題:1,環境:o(`主題`).length+o(`材質`).length+o(`構圖`).length,光影:o(`光線`).length+o(`色彩`).length+o(`鏡頭`).length,風格:o(`畫風`).length+o(`情緒`).length}};return n===`gemini-api`&&(c.AspectRatio=r??`1:1`,c.Resolution=i??`1K`),JSON.stringify(c,null,2)}function l(e,t=document){let n=t.querySelector(e);if(!n)throw Error(`找不到介面元素：${e}`);return n}function u(e,t=document){let n=t.querySelector(e);if(!n)throw Error(`找不到輸入元素：${e}`);return n}function d(e,t=document){let n=t.querySelector(e);if(!n)throw Error(`找不到文字區塊：${e}`);return n}function f(e){if(!Number.isFinite(e)||e<=0)return`0 B`;let t=[`B`,`KB`,`MB`,`GB`],n=Math.min(Math.floor(Math.log(e)/Math.log(1024)),t.length-1),r=e/1024**n;return`${r>=10||n===0?r.toFixed(0):r.toFixed(1)} ${t[n]}`}function te(e,t){return e.includes(`jpeg`)?`jpg`:e.includes(`png`)?`png`:e.includes(`webp`)?`webp`:t}function ne(e,t,n){let r=e=>String(e).padStart(2,`0`);return`${e.getFullYear()}${r(e.getMonth()+1)}${r(e.getDate())}_${r(e.getHours())}${r(e.getMinutes())}${r(e.getSeconds())}_generated_image_${t}.${n}`}function re(e){return new Promise(t=>{let n=new Image,r=URL.createObjectURL(e);n.onload=()=>{t({width:n.naturalWidth,height:n.naturalHeight}),URL.revokeObjectURL(r)},n.onerror=()=>{URL.revokeObjectURL(r),t(void 0)},n.src=r})}function ie(e,t){let n=URL.createObjectURL(e),r=document.createElement(`a`);r.href=n,r.download=t,document.body.append(r),r.click(),r.remove(),URL.revokeObjectURL(n)}async function ae(e){let t=await e.arrayBuffer(),n=``,r=new Uint8Array(t),i=32768;for(let e=0;e<r.length;e+=i)n+=String.fromCharCode(...r.subarray(e,e+i));return btoa(n)}function oe(e,t){let n=e.includes(`,`)?e.split(`,`).pop()??``:e,r=atob(n),i=new Uint8Array(r.length);for(let e=0;e<r.length;e+=1)i[e]=r.charCodeAt(e);return new Blob([i],{type:t})}function p(e,t){try{let t=new URL(e);if(![`http:`,`https:`].includes(t.protocol))throw Error(`protocol`)}catch{throw Error(`${t} 必須是有效的 http 或 https URL。`)}}var se=`一枚透明玻璃小方塊，柔和光，乾淨背景`;async function ce(e){return ue(e),e.settings.provider===`openai`?de(e):e.settings.provider===`azure`?fe(e):pe(e)}async function le(e){return ce({...e,prompt:se,referenceImages:[]})}function ue({settings:e,secrets:t}){if(e.provider===`openai`){if(p(e.openaiBaseUrl,`OpenAI Base URL`),!t.openaiApiKey.trim())throw Error(`請先填入 OpenAI API Key。`)}else if(e.provider===`azure`){if(p(e.azureEndpoint,`Azure Endpoint URL`),!t.azureApiKey.trim())throw Error(e.azureAuthMode===`aad-token`?`請先填入 Azure AAD Token。`:`請先填入 Azure API Key。`)}else if(p(e.geminiApiEndpoint,`Gemini API Endpoint URL`),!t.geminiApiKey.trim())throw Error(`請先填入 Gemini API Key。`)}async function de({settings:e,secrets:t,prompt:n,referenceImages:r,signal:i}){let a=e.openaiBaseUrl.replace(/\/+$/,``),o={Authorization:`Bearer ${t.openaiApiKey}`};if(r.length>0){let t=me(e,n,r.map(e=>e.file));return m(await fetch(`${a}/images/edits`,{method:`POST`,headers:o,body:t,signal:i}),e.format)}return m(await fetch(`${a}/images/generations`,{method:`POST`,headers:{...o,"Content-Type":`application/json`},body:JSON.stringify({model:e.openaiModel,prompt:n,size:e.size,quality:e.quality,n:e.count,background:e.background,output_format:e.format,output_compression:e.compression,moderation:e.moderation}),signal:i}),e.format)}async function fe({settings:e,secrets:t,prompt:n,referenceImages:r,signal:i}){let a=e.azureAuthMode===`aad-token`?{Authorization:`Bearer ${t.azureApiKey}`}:{"api-key":t.azureApiKey};if(r.length>0){let t=me(e,n,r.map(e=>e.file));return m(await fetch(e.azureEndpoint,{method:`POST`,headers:a,body:t,signal:i}),e.format)}return m(await fetch(e.azureEndpoint,{method:`POST`,headers:{...a,"Content-Type":`application/json`},body:JSON.stringify({prompt:n,size:e.size,quality:e.quality,n:e.count,background:e.background,output_format:e.format,output_compression:e.compression,moderation:e.moderation}),signal:i}),e.format)}async function pe({settings:e,secrets:t,prompt:n,referenceImages:r,signal:i}){let a=`${e.geminiApiEndpoint.replace(/\/+$/,``)}/models/${encodeURIComponent(e.geminiApiModel)}:generateContent`,o=[{text:`${n}\n\nAspect ratio: ${e.geminiAspectRatio}\nResolution: ${e.geminiImageSize}`}];for(let e of r)o.push({inlineData:{mimeType:e.mimeType,data:await ae(e.file)}});return he(await fetch(a,{method:`POST`,headers:{"Content-Type":`application/json`,"x-goog-api-key":t.geminiApiKey},body:JSON.stringify({contents:[{parts:o}],generationConfig:{responseModalities:[`TEXT`,`IMAGE`]}}),signal:i}))}function me(e,t,n){let r=new FormData;return r.set(`model`,e.provider===`openai`?e.openaiModel:``),r.set(`prompt`,t),r.set(`size`,e.size),r.set(`quality`,e.quality),r.set(`n`,String(e.count)),r.set(`background`,e.background),r.set(`output_format`,e.format),r.set(`output_compression`,String(e.compression)),r.set(`moderation`,e.moderation),n.forEach((e,t)=>r.append(n.length===1?`image`:`image[]`,e,e.name||`reference-${t}.png`)),r}async function m(t,n){let{json:r,snapshot:i}=await h(t),a=(Array.isArray(r.data)?r.data:[]).map(e=>{let t=typeof e.b64_json==`string`?e.b64_json:typeof e.b64Json==`string`?e.b64Json:void 0;if(!t)return;let r=`image/${n===`jpg`?`jpeg`:n}`;return{blob:oe(t,r),mimeType:r}}).filter(e=>!!e);if(a.length===0)throw new e(`回應中沒有可解析的圖片資料。`,i);return a}async function he(t){let{json:n,snapshot:r}=await h(t),i=Array.isArray(n.candidates)?n.candidates:[],a=[];for(let e of i){let t=e.content,n=Array.isArray(t?.parts)?t.parts:[];for(let e of n){let t=e.inlineData??e.inline_data,n=t?.data,r=t?.mimeType??t?.mime_type;typeof n==`string`&&typeof r==`string`&&a.push({blob:oe(n,r),mimeType:r})}}if(a.length===0)throw new e(`Gemini API 回應中沒有 inline image。`,r);return a}async function h(t){let n=await t.text(),r={status:t.status,statusText:t.statusText,url:t.url,headers:Object.fromEntries(t.headers.entries()),body:n},i;try{i=JSON.parse(n)}catch(n){let i=n instanceof Error?n.message:String(n);throw new e(t.ok?`回應 JSON 格式錯誤：${i}`:`請求失敗：HTTP ${t.status}`,r,{cause:n})}if(!i||typeof i!=`object`||Array.isArray(i))throw new e(`回應 JSON 格式錯誤：頂層資料必須是物件。`,r);let a=i;if(!t.ok){let n=ge(a);throw new e(`請求失敗：HTTP ${t.status}${n?`，${n}`:``}`,r)}return{json:a,snapshot:r}}function ge(e){let t=e.error;if(typeof t==`string`)return t;if(t&&typeof t==`object`){let e=t.message;if(typeof e==`string`)return e}return``}var g=`local-image.settings`,_e=`local-image.secrets`,ve=`local-image.history`,_=`generated-images`,ye=1,be={provider:`openai`,openaiBaseUrl:`https://api.openai.com/v1`,openaiModel:`gpt-image-2`,azureEndpoint:``,azureAuthMode:`api-key`,geminiApiEndpoint:`https://generativelanguage.googleapis.com/v1beta`,geminiApiModel:`gemini-3-pro-image-preview`,geminiAspectRatio:`1:1`,geminiImageSize:`1K`,size:`1024x1024`,quality:`medium`,count:1,format:`png`,background:`auto`,compression:100,moderation:`auto`,limitReferenceImageLongSide:!0,selectedStyles:[]},xe={openaiApiKey:``,azureApiKey:``,geminiApiKey:``};function Se(){return Ee(g,be)}function Ce(e){De(g,e)}function we(){return Ee(_e,xe)}function Te(e){De(_e,e)}function Ee(e,t){try{let n=localStorage.getItem(e);return n?{...t,...JSON.parse(n)}:structuredClone(t)}catch(e){throw Error(`無法讀取本機設定：${b(e)}`)}}function De(e,t){try{localStorage.setItem(e,JSON.stringify(t))}catch(e){throw Error(`無法保存本機設定：${b(e)}`)}}function v(){return new Promise((e,t)=>{let n=indexedDB.open(ve,ye);n.onupgradeneeded=()=>{let e=n.result;e.objectStoreNames.contains(_)||e.createObjectStore(_,{keyPath:`id`}).createIndex(`createdAt`,`createdAt`)},n.onsuccess=()=>e(n.result),n.onerror=()=>t(Error(`無法開啟歷史紀錄資料庫：${n.error?.message??`未知錯誤`}`))})}async function Oe(){let e=await v();return y(e,`readonly`,(t,n,r)=>{let i=t.getAll();i.onsuccess=()=>{n(i.result.sort((e,t)=>t.createdAt-e.createdAt)),e.close()},i.onerror=()=>{r(Error(`無法讀取歷史紀錄：${i.error?.message??`未知錯誤`}`)),e.close()}})}async function ke(e){let t=await v();await y(t,`readwrite`,(n,r,i)=>{for(let t of e)n.put(t);n.transaction.oncomplete=()=>{r(),t.close()},n.transaction.onerror=()=>{i(Error(`無法寫入歷史紀錄：${n.transaction.error?.message??`未知錯誤`}`)),t.close()}}),await Me()}async function Ae(e){let t=await v();await y(t,`readwrite`,(n,r,i)=>{let a=n.delete(e);a.onsuccess=()=>{r(),t.close()},a.onerror=()=>{i(Error(`無法刪除歷史紀錄：${a.error?.message??`未知錯誤`}`)),t.close()}})}async function je(){let e=await v();await y(e,`readwrite`,(t,n,r)=>{let i=t.clear();i.onsuccess=()=>{n(),e.close()},i.onerror=()=>{r(Error(`無法清除歷史紀錄：${i.error?.message??`未知錯誤`}`)),e.close()}})}async function Me(){let e=(await Oe()).slice(36);if(e.length===0)return;let t=await v();await y(t,`readwrite`,(n,r,i)=>{for(let t of e)n.delete(t.id);n.transaction.oncomplete=()=>{r(),t.close()},n.transaction.onerror=()=>{i(Error(`無法整理歷史紀錄：${n.transaction.error?.message??`未知錯誤`}`)),t.close()}})}function y(e,t,n){return new Promise((r,i)=>{n(e.transaction(_,t).objectStore(_),r,i)})}function Ne(e){return{count:e.length,bytes:e.reduce((e,t)=>e+(t.sizeBytes||t.blob?.size||0),0)}}function b(e){return e instanceof Error?e.message:String(e)}var Pe=new TextEncoder;async function Fe(e){let t=[],n=[],r=0;for(let i of e){let e=new Uint8Array(await i.blob.arrayBuffer()),a=Pe.encode(i.name),o=Le(e),s=x(30);C(s,0,67324752),S(s,4,20),S(s,8,0),S(s,10,0),C(s,14,o),C(s,18,e.length),C(s,22,e.length),S(s,26,a.length),t.push(s,a,e);let c=x(46);C(c,0,33639248),S(c,4,20),S(c,6,20),C(c,16,o),C(c,20,e.length),C(c,24,e.length),S(c,28,a.length),C(c,42,r),n.push(c,a),r+=s.length+a.length+e.length}let i=n.reduce((e,t)=>e+t.length,0),a=x(22);return C(a,0,101010256),S(a,8,e.length),S(a,10,e.length),C(a,12,i),C(a,16,r),new Blob([...t,...n,a].map(Ie),{type:`application/zip`})}function x(e){return new Uint8Array(e)}function S(e,t,n){e[t]=n&255,e[t+1]=n>>>8&255}function C(e,t,n){S(e,t,n&65535),S(e,t+2,n>>>16&65535)}function Ie(e){let t=new Uint8Array(e.length);return t.set(e),t.buffer}function Le(e){let t=4294967295;for(let n of e){t^=n;for(let e=0;e<8;e+=1)t=t>>>1^3988292384&-(t&1)}return(t^4294967295)>>>0}var Re=l(`#app`),w=Se(),T=we(),E=``,D=[],O=[],k=!1,A,ze=0,j=-1,M=new Map,N=``;Be(),Ve(),V(),Ue();function Be(){Re.innerHTML=`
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
            ${X(`size`,`尺寸`,[`1024x1024`,`1024x1536`,`1536x1024`,`2048x2048`,`2048x1152`,`2160x3840`,`3840x2160`,`auto`])}
            ${X(`quality`,`品質`,[`low`,`medium`,`high`,`auto`])}
            ${X(`format`,`格式`,[`png`,`jpeg`,`webp`])}
            ${X(`background`,`背景`,[`auto`,`opaque`,`transparent`])}
            ${Ct(`count`,`張數`,1,10)}
            ${Ct(`compression`,`壓縮`,0,100)}
            ${X(`moderation`,`審查模式`,[`auto`,`low`])}
            ${X(`geminiAspectRatio`,`Aspect ratio`,[`1:1`,`2:3`,`3:2`,`3:4`,`4:3`,`4:5`,`5:4`,`9:16`,`16:9`,`21:9`],`gemini-only`)}
            ${X(`geminiImageSize`,`Image size`,[`1K`,`2K`,`4K`],`gemini-only`)}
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
            ${Z(`openaiBaseUrl`,`Base URL`,`https://api.openai.com/v1`)}
            ${Z(`openaiModel`,`Model`,`gpt-image-2`)}
            <div class="quick-row" data-model-target="openaiModel">
              ${$([`gpt-image-2`,`gpt-image-1.5`,`gpt-image-1`,`gpt-image-1-mini`])}
            </div>
            ${Q(`openaiApiKey`,`API Key`)}
          </section>
          <section class="settings-card" data-provider-panel="azure">
            <h3>Azure OpenAI Images API</h3>
            ${Z(`azureEndpoint`,`Endpoint URL`,`貼上包含 api-version 的完整 URL`)}
            ${X(`azureAuthMode`,`驗證方式`,[`api-key`,`aad-token`])}
            ${Q(`azureApiKey`,`API Key / Token`)}
          </section>
          <section class="settings-card" data-provider-panel="gemini-api">
            <h3>Gemini API</h3>
            ${Z(`geminiApiEndpoint`,`Endpoint URL`,`https://generativelanguage.googleapis.com/v1beta`)}
            ${Z(`geminiApiModel`,`Model`,`gemini-3-pro-image-preview`)}
            <div class="quick-row" data-model-target="geminiApiModel">
              ${$([`gemini-3-pro-image-preview`,`gemini-3.1-flash-image-preview`])}
            </div>
            ${Q(`geminiApiKey`,`API Key`)}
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
  `,qe(),I()}function Ve(){l(`#open-settings`).addEventListener(`click`,()=>ft()),l(`#start-creating`).addEventListener(`click`,()=>l(`#workspace`).scrollIntoView({behavior:`smooth`})),l(`#random-template`).addEventListener(`click`,Je),l(`#clear-prompt`).addEventListener(`click`,()=>P(``)),l(`#fill-example`).addEventListener(`click`,()=>L(o[0])),l(`#clear-styles`).addEventListener(`click`,()=>{w.selectedStyles=[],q(),I()}),l(`#generate`).addEventListener(`click`,()=>void nt(!1)),l(`#download-zip`).addEventListener(`click`,()=>void lt()),l(`#clear-history`).addEventListener(`click`,()=>void ct()),l(`#test-connection`).addEventListener(`click`,()=>void rt()),l(`#close-lightbox`).addEventListener(`click`,H),l(`#prev-image`).addEventListener(`click`,()=>U(-1)),l(`#next-image`).addEventListener(`click`,()=>U(1)),d(`#prompt`).addEventListener(`input`,e=>P(e.target.value,!1)),document.querySelectorAll(`[data-setting]`).forEach(e=>{e.addEventListener(`input`,()=>He(e)),e.addEventListener(`change`,()=>He(e))}),document.querySelectorAll(`[data-secret]`).forEach(e=>{e.addEventListener(`input`,()=>{let t=e.dataset.secret;T={...T,[t]:e.value},gt()})}),document.querySelectorAll(`[data-provider]`).forEach(e=>{e.addEventListener(`click`,()=>{w.provider=e.dataset.provider,q(),z(),Ue()})}),document.querySelectorAll(`[data-model]`).forEach(e=>{e.addEventListener(`click`,()=>{let t=e.parentElement?.dataset.modelTarget;t&&(w={...w,[t]:e.dataset.model??``},q(),We())})}),document.querySelectorAll(`[data-toggle-secret]`).forEach(e=>{e.addEventListener(`click`,()=>{let t=u(`#${e.dataset.toggleSecret}`);t.type=t.type===`password`?`text`:`password`,e.textContent=t.type===`password`?`顯示`:`隱藏`})}),document.querySelectorAll(`[data-close-modal]`).forEach(e=>e.addEventListener(`click`,pt)),document.querySelectorAll(`[data-close-prompt-modal]`).forEach(e=>e.addEventListener(`click`,ot)),document.querySelectorAll(`[data-template-index]`).forEach(e=>{e.addEventListener(`click`,()=>L(o[Number(e.dataset.templateIndex)]))});let e=u(`#reference-input`);e.addEventListener(`change`,()=>{e.files&&R([...e.files]),e.value=``});let t=l(`#dropzone`);t.addEventListener(`dragover`,e=>{e.preventDefault(),t.classList.add(`dragging`)}),t.addEventListener(`dragleave`,()=>t.classList.remove(`dragging`)),t.addEventListener(`drop`,e=>{e.preventDefault(),t.classList.remove(`dragging`),R([...e.dataTransfer?.files??[]])}),document.addEventListener(`paste`,e=>{let t=[...e.clipboardData?.items??[]].filter(e=>e.kind===`file`).map(e=>e.getAsFile()).filter(e=>!!e);t.length>0&&R(t)}),document.addEventListener(`keydown`,e=>{e.altKey&&e.key.toLowerCase()===`s`&&(e.preventDefault(),ft()),e.altKey&&e.key.toLowerCase()===`c`&&(e.preventDefault(),w.selectedStyles=[],q(),I()),e.ctrlKey&&e.key===`Enter`&&(e.preventDefault(),nt(!1)),e.key===`Escape`&&(pt(),ot(),H()),!l(`#lightbox`).hasAttribute(`hidden`)&&e.key===`ArrowLeft`&&U(-1),!l(`#lightbox`).hasAttribute(`hidden`)&&e.key===`ArrowRight`&&U(1)})}function He(e){let t=e.dataset.setting,n=e instanceof HTMLInputElement&&e.type===`checkbox`?e.checked:e instanceof HTMLInputElement||e instanceof HTMLSelectElement?e.value:``,r=t===`count`?xt(Number(n),1,10):t===`compression`?xt(Number(n),0,100):n;w={...w,[t]:r},t===`format`&&Ke(),t===`provider`&&z(),q(),F()}function Ue(){We(),Ge(),P(E,!1),F(),B(),it(),Ke()}function We(){document.querySelectorAll(`[data-setting]`).forEach(e=>{let t=e.dataset.setting,n=w[t];e instanceof HTMLInputElement&&e.type===`checkbox`?e.checked=!!n:e.value=Array.isArray(n)?n.join(`,`):String(n)})}function Ge(){document.querySelectorAll(`[data-secret]`).forEach(e=>{let t=e.dataset.secret;e.value=T[t]})}function P(e,t=!0){E=e.slice(0,32e3),t&&(d(`#prompt`).value=E),l(`#prompt-count`).textContent=String(E.length)}function F(){l(`#provider-label`).textContent=J(w.provider),l(`#reference-limit`).textContent=`目前上限 ${Y()} 張`,document.querySelectorAll(`.gemini-only`).forEach(e=>{e.hidden=w.provider!==`gemini-api`}),document.querySelectorAll(`[data-provider]`).forEach(e=>{e.classList.toggle(`active`,e.dataset.provider===w.provider)}),document.querySelectorAll(`[data-provider-panel]`).forEach(e=>{e.classList.toggle(`active`,e.dataset.providerPanel===w.provider)})}function Ke(){let e=u(`[data-setting="compression"]`);e.disabled=![`jpeg`,`webp`].includes(w.format)}function qe(){l(`#template-grid`).innerHTML=o.map((e,t)=>`<button class="template-card" type="button" data-template-index="${t}"><strong>${e.name}</strong><span>${e.prompt}</span></button>`).join(``)}function I(){l(`#style-groups`).innerHTML=s.map(e=>`
        <section class="style-group">
          <h3>${e.category}</h3>
          <div class="chip-row">
            ${e.tags.map(e=>`<button class="style-chip ${w.selectedStyles.includes(e)?`selected`:``}" type="button" data-style="${e}">${e}</button>`).join(``)}
          </div>
        </section>`).join(``),document.querySelectorAll(`[data-style]`).forEach(e=>{e.addEventListener(`click`,()=>{let t=e.dataset.style??``;w.selectedStyles=w.selectedStyles.includes(t)?w.selectedStyles.filter(e=>e!==t):[...w.selectedStyles,t],q(),I()})})}function L(e){P(c(e.prompt)),w.selectedStyles=[...new Set(e.styles)],q(),I(),l(`#workspace`).scrollIntoView({behavior:`smooth`})}function Je(){let e=o[Math.floor(Math.random()*o.length)];L(e)}async function R(e){K();for(let t of e)try{Ye(t);let e=await yt(t);if(D.some(t=>t.hash===e))throw Error(`「${t.name}」已加入，略過重複圖片。`);if(D.length>=Y())throw Error(`${J(w.provider)} 最多可加入 ${Y()} 張參考圖片。`);let n=await Xe(t);D.push({id:crypto.randomUUID(),file:n,hash:e,objectUrl:URL.createObjectURL(n),mimeType:n.type,sizeBytes:n.size})}catch(e){G(e)}B()}function Ye(e){let t=bt(e.type),n=/\.(png|jpe?g|heic|heif)$/i.test(e.name);if(!tt(t)&&!n)throw Error(`「${e.name}」不是支援的圖片格式，請使用 PNG、JPEG 或 iPhone HEIC。`);if(e.size>50*1024*1024)throw Error(`「${e.name}」超過單張 50 MB 限制。`)}async function Xe(e){let t=await Ze(e);try{let n=w.limitReferenceImageLongSide?1920:4096,{width:r,height:i}=$e(t.width,t.height,n),a=document.createElement(`canvas`);a.width=r,a.height=i;let o=a.getContext(`2d`);if(!o)throw Error(`瀏覽器無法建立圖片轉換畫布。`);o.drawImage(t.source,0,0,r,i);let s=await Qe(a,`image/png`);return new File([s],et(e.name),{type:`image/png`,lastModified:Date.now()})}finally{t.close()}}async function Ze(e){if(`createImageBitmap`in window)try{let t=await createImageBitmap(e,{imageOrientation:`from-image`});return{source:t,width:t.width,height:t.height,close:()=>t.close()}}catch{}return new Promise((t,n)=>{let r=URL.createObjectURL(e),i=new Image;i.onload=()=>{t({source:i,width:i.naturalWidth,height:i.naturalHeight,close:()=>URL.revokeObjectURL(r)})},i.onerror=()=>{URL.revokeObjectURL(r),n(Error(`「${e.name}」無法在瀏覽器中解碼，請改用 PNG 或 JPEG。`))},i.src=r})}function Qe(e,t){return new Promise((n,r)=>{e.toBlob(e=>{e?n(e):r(Error(`圖片轉換失敗，請改用 PNG 或 JPEG。`))},t)})}function $e(e,t,n){let r=Math.max(e,t);if(r<=n)return{width:e,height:t};let i=n/r;return{width:Math.max(1,Math.round(e*i)),height:Math.max(1,Math.round(t*i))}}function et(e){return`${e.replace(/\.[^.]+$/,``)||`reference`}.png`}function tt(e){return[`image/png`,`image/jpeg`,`image/heic`,`image/heif`].includes(e)||e.startsWith(`image/heic-`)||e.startsWith(`image/heif-`)}function z(){let e=Y();D.length<=e||(D.splice(e).forEach(e=>URL.revokeObjectURL(e.objectUrl)),G(`${J(w.provider)} 最多可加入 ${e} 張參考圖片，已移除超出限制的項目。`),B())}function B(){let e=l(`#reference-list`);if(D.length===0){e.innerHTML=`<p class="empty-state">尚未加入參考圖片。</p>`;return}e.innerHTML=D.map(e=>`
        <article class="reference-item">
          <img src="${e.objectUrl}" alt="參考圖片預覽" />
          <div>
            <strong>${St(e.file.name||`reference image`)}</strong>
            <span>${f(e.sizeBytes)}</span>
          </div>
          <button class="icon-button" type="button" data-remove-reference="${e.id}" aria-label="移除參考圖片">×</button>
        </article>`).join(``),document.querySelectorAll(`[data-remove-reference]`).forEach(e=>{e.addEventListener(`click`,()=>{let t=e.dataset.removeReference,n=D.find(e=>e.id===t);n&&URL.revokeObjectURL(n.objectUrl),D=D.filter(e=>e.id!==t),B()})})}async function nt(e){if(k)return;K();let t=E.trim();try{if(!t)throw Error(`請先輸入提示詞。`);if(t.length>32e3)throw Error(`提示詞超過 32000 字元限制。`);z();let n=ee(t,w.selectedStyles,w.provider,w.geminiAspectRatio,w.geminiImageSize);mt(!0);let r=await ce({settings:w,secrets:T,prompt:n,referenceImages:D});if(e)return;let i=Date.now();await ke(await Promise.all(r.map(async(e,n)=>{let r=await re(e.blob),a=te(e.mimeType,w.format);return{id:crypto.randomUUID(),createdAt:i+n,provider:w.provider,prompt:t,model:_t(),mimeType:e.mimeType,fileName:ne(new Date(i),n+1,a),width:r?.width,height:r?.height,sizeBytes:e.blob.size,blob:e.blob}}))),await V(),W(`完成`)}catch(e){G(e),W(`發生錯誤`)}finally{mt(!1)}}async function rt(){K(`#test-error-box`);let e=l(`#test-result`),t=l(`#test-preview`);e.textContent=`測試中...`,t.innerHTML=``,N&&URL.revokeObjectURL(N);try{let n=(await le({settings:w,secrets:T}))[0];N=URL.createObjectURL(n.blob),t.innerHTML=`<img src="${N}" alt="測試連線產生的圖片" />`,e.textContent=`測試成功，測試圖未寫入歷史。`}catch(t){e.textContent=`測試失敗。`,G(t,`#test-error-box`)}}async function V(){try{O=await Oe(),it()}catch(e){G(e)}}function it(){let e=l(`#gallery`),t=Ne(O);l(`#summary-box`).textContent=`歷史紀錄：${t.count} / 36 張，占用 ${f(t.bytes)}`;let n=new Set(O.map(e=>e.id));for(let[e,t]of M.entries())n.has(e)||(URL.revokeObjectURL(t),M.delete(e));if(O.length===0){e.innerHTML=`<p class="empty-state">尚未產生圖片。完成生成後，最近 36 張會保存在這裡。</p>`;return}e.innerHTML=O.map((e,t)=>{let n=vt(e),r=e.width&&e.height?`${e.width}×${e.height}`:`尺寸未知`;return`
        <article class="image-card">
          <button class="thumb-button" type="button" data-open-lightbox="${t}">
            <img src="${n}" alt="生成圖片縮圖" />
          </button>
          <div class="image-card-body">
            <strong>${e.fileName}</strong>
            <span>${J(e.provider)} · ${r} · ${f(e.sizeBytes)}</span>
            <div class="card-actions">
              <button class="text-button" type="button" data-view-prompt="${e.id}">提示詞</button>
              <button class="text-button" type="button" data-download="${e.id}">下載</button>
              <button class="text-button danger" type="button" data-delete="${e.id}">刪除</button>
            </div>
          </div>
        </article>`}).join(``),document.querySelectorAll(`[data-open-lightbox]`).forEach(e=>{e.addEventListener(`click`,()=>ut(Number(e.dataset.openLightbox)))}),document.querySelectorAll(`[data-download]`).forEach(e=>{e.addEventListener(`click`,()=>{let t=O.find(t=>t.id===e.dataset.download);t&&ie(t.blob,t.fileName)})}),document.querySelectorAll(`[data-view-prompt]`).forEach(e=>{e.addEventListener(`click`,()=>at(e.dataset.viewPrompt??``))}),document.querySelectorAll(`[data-delete]`).forEach(e=>{e.addEventListener(`click`,()=>void st(e.dataset.delete??``))})}function at(e){let t=O.find(t=>t.id===e);t&&(l(`#history-prompt`).textContent=t.prompt||`此圖片未保存提示詞。`,l(`#prompt-modal`).removeAttribute(`hidden`))}function ot(){l(`#prompt-modal`).setAttribute(`hidden`,``)}async function st(e){if(e)try{await Ae(e),await V()}catch(e){G(e)}}async function ct(){if(O.length!==0)try{await je(),H(),await V()}catch(e){G(e)}}async function lt(){if(O.length===0){G(`目前沒有可下載的歷史圖片。`);return}try{ie(await Fe(O.map(e=>({name:e.fileName,blob:e.blob}))),`generated_images_${new Date().toISOString().slice(0,10)}.zip`)}catch(e){G(Error(`ZIP 產生失敗。`,{cause:e}))}}function ut(e){O[e]&&(j=e,l(`#lightbox`).removeAttribute(`hidden`),dt())}function H(){l(`#lightbox`).setAttribute(`hidden`,``),j=-1}function U(e){j<0||O.length===0||(j=(j+e+O.length)%O.length,dt())}function dt(){let e=O[j];if(!e)return;let t=l(`#lightbox-image`);t.src=vt(e);let n=e.width&&e.height?`${e.width}×${e.height}`:`尺寸未知`;l(`#lightbox-caption`).textContent=`${e.fileName} · ${n} · ${f(e.sizeBytes)}`}function ft(){l(`#settings-modal`).removeAttribute(`hidden`),F(),document.querySelector(`[data-provider-panel].active input, [data-provider-panel].active select`)?.focus()}function pt(){l(`#settings-modal`).setAttribute(`hidden`,``)}function mt(e){k=e;let t=l(`#generate`);t.disabled=k,t.textContent=k?`生成中...`:`開始生圖`,k?(ze=Date.now(),W(`生成中`),A=window.setInterval(ht,250)):A&&=(window.clearInterval(A),void 0)}function ht(){let e=Math.floor((Date.now()-ze)/1e3),t=String(Math.floor(e/60)).padStart(2,`0`),n=String(e%60).padStart(2,`0`);l(`#timer`).textContent=`${t}:${n}`}function W(e){let t=l(`#status-pill`);t.textContent=e,t.dataset.status=e}function G(e,n=`#error-box`){let r=l(n),i=t(e,T),a=document.createElement(`p`);if(a.className=`error-message`,a.textContent=i.summary,r.replaceChildren(a),typeof e!=`string`){let e=document.createElement(`details`);e.className=`error-details`;let t=document.createElement(`summary`);t.textContent=`詳細資訊`;let n=document.createElement(`pre`);n.textContent=i.details,e.append(t,n),r.append(e)}r.removeAttribute(`hidden`)}function K(e=`#error-box`){let t=l(e);t.replaceChildren(),t.setAttribute(`hidden`,``)}function q(){try{Ce(w)}catch(e){G(e)}}function gt(){try{Te(T)}catch(e){G(e)}}function _t(){return w.provider===`openai`?w.openaiModel:w.provider===`gemini-api`?w.geminiApiModel:w.azureEndpoint}function J(e){return e===`openai`?`OpenAI`:e===`azure`?`Azure OpenAI`:`Gemini API`}function Y(){return w.provider===`gemini-api`?14:16}function vt(e){let t=M.get(e.id);if(t)return t;let n=URL.createObjectURL(e.blob);return M.set(e.id,n),n}async function yt(e){let t=await crypto.subtle.digest(`SHA-256`,await e.arrayBuffer());return[...new Uint8Array(t)].map(e=>e.toString(16).padStart(2,`0`)).join(``)}function bt(e){return e===`image/jpg`?`image/jpeg`:e.toLowerCase()}function xt(e,t,n){return Number.isFinite(e)?Math.min(Math.max(e,t),n):t}function St(e){return e.replace(/[&<>"']/g,e=>({"&":`&amp;`,"<":`&lt;`,">":`&gt;`,'"':`&quot;`,"'":`&#039;`})[e]??e)}function X(e,t,n,r=``){return`
    <label class="field ${r}">
      <span>${t}</span>
      <select data-setting="${e}">
        ${n.map(e=>`<option value="${e}">${e}</option>`).join(``)}
      </select>
    </label>`}function Ct(e,t,n,r){return`
    <label class="field">
      <span>${t}</span>
      <input data-setting="${e}" type="number" min="${n}" max="${r}" />
    </label>`}function Z(e,t,n){return`
    <label class="field">
      <span>${t}</span>
      <input id="${e}" data-setting="${e}" type="text" placeholder="${n}" />
    </label>`}function Q(e,t){return`
    <label class="field secret-field">
      <span>${t}</span>
      <div>
        <input id="${e}" data-secret="${e}" type="password" autocomplete="off" />
        <button class="text-button" type="button" data-toggle-secret="${e}">顯示</button>
      </div>
    </label>`}function $(e){return e.map(e=>`<button class="quick-button" type="button" data-model="${e}">${e}</button>`).join(``)}