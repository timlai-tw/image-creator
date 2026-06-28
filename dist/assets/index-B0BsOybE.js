(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))n(e);new MutationObserver(e=>{for(let t of e)if(t.type===`childList`)for(let e of t.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&n(e)}).observe(document,{childList:!0,subtree:!0});function t(e){let t={};return e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),e.crossOrigin===`use-credentials`?t.credentials=`include`:e.crossOrigin===`anonymous`?t.credentials=`omit`:t.credentials=`same-origin`,t}function n(e){if(e.ep)return;e.ep=!0;let n=t(e);fetch(e.href,n)}})();var e={光線:[`斜射晨光`,`雨後反光`,`柔霧漫射`,`低角度夕照`],材質:[`磨砂玻璃`,`手作陶土`,`拉絲金屬`,`棉麻織紋`],場景:[`寧靜巷弄`,`半開放展廳`,`山谷湖畔`,`未來車站`]},t=[{name:`晨光咖啡館`,prompt:`晨光穿透的石材咖啡館，奶泡紋理與杯緣蒸氣清晰可見，近距離拍攝`,styles:[`寫實`,`柔和光`,`溫暖`,`特寫`]},{name:`雲端浮島`,prompt:`雲海之上懸停著碎片群島與水幕，廣角視野，柔光暈染`,styles:[`奇幻`,`夢幻`,`廣角`,`柔和光`]},{name:`童話氣球遊行`,prompt:`童話城市的氣球遊行，小朋友在空中揮手，甜美柔彩`,styles:[`繪本`,`可愛`,`粉彩`,`夢幻`]},{name:`水彩山嵐湖`,prompt:`山嵐繚繞的湖面與松林倒影，水彩暈染層次細膩`,styles:[`水彩`,`自然`,`安靜`,`低彩度`]},{name:`像素霓虹街機`,prompt:`8-bit 霓虹遊戲廳走道，雨後水漬倒影，速度感強`,styles:[`像素風`,`霓虹`,`活力`,`賽博朋克`]},{name:`3D 爆炸結構`,prompt:`金屬質感智慧手錶剖面展開示意，結構清晰`,styles:[`3D`,`金屬感`,`概念藝術`,`乾淨`]},{name:`電影感追逐`,prompt:`未來城市磁浮列車高速穿梭追逐，強烈光影對比`,styles:[`電影感`,`高對比`,`未來感`,`長焦`]},{name:`復古旅行海報`,prompt:`復古旅行海報，手繪字體與色塊構成，復古紙張紋理`,styles:[`插畫`,`復古`,`紙質感`,`平面`]},{name:`玻璃未來展廳`,prompt:`全玻璃展廳展示科技裝置，空間極簡、線條精準`,styles:[`寫實`,`玻璃感`,`極簡`,`未來感`]},{name:`陶瓷茶具特寫`,prompt:`手作陶瓷茶杯特寫，光澤質感與手作紋理清晰`,styles:[`寫實`,`陶瓷感`,`微距`,`特寫`]},{name:`布料質感時裝`,prompt:`層疊布料的時裝造型，材質細節明顯，背景純色`,styles:[`棚拍`,`布料感`,`乾淨`,`特寫`]},{name:`紙雕城市模型`,prompt:`紙雕街區模型，幾何建築層次分明，光影細緻`,styles:[`紙質感`,`概念藝術`,`柔和光`,`極簡`]}],n=[{category:`畫風`,tags:[`寫實`,`插畫`,`繪本`,`水彩`,`像素風`,`3D`,`電影感`]},{category:`情緒`,tags:[`溫暖`,`夢幻`,`活力`,`安靜`,`可愛`]},{category:`光線`,tags:[`柔和光`,`棚拍`,`黃金時刻`,`霓虹`,`高對比`]},{category:`色彩`,tags:[`粉彩`,`繽紛`,`低彩度`,`單色`,`乾淨`]},{category:`構圖`,tags:[`廣角`,`特寫`,`極簡`,`平面`,`史詩`,`概念藝術`]},{category:`主題`,tags:[`賽博朋克`,`奇幻`,`自然`,`未來感`,`復古`]},{category:`材質`,tags:[`玻璃感`,`金屬感`,`紙質感`,`布料感`,`陶瓷感`]},{category:`鏡頭`,tags:[`微距`,`移軸`,`散景`,`長焦`,`魚眼`]}];function r(t){return t.replace(/\{\{(.+?)\}\}/g,(t,n)=>{let r=e[n.trim()];return r?.length?r[Math.floor(Math.random()*r.length)]:n})}function i(e,t,r,i,a){let o=new Map(n.map(e=>[e.category,e.tags])),s=e=>t.filter(t=>o.get(e)?.includes(t)),c={主題:e.trim(),環境:[...s(`主題`),...s(`材質`),...s(`構圖`)],光影:[...s(`光線`),...s(`色彩`),...s(`鏡頭`)],風格:[...s(`畫風`),...s(`情緒`)],權重:{主題:1,環境:s(`主題`).length+s(`材質`).length+s(`構圖`).length,光影:s(`光線`).length+s(`色彩`).length+s(`鏡頭`).length,風格:s(`畫風`).length+s(`情緒`).length}};return r===`gemini-api`&&(c.AspectRatio=i??`1:1`,c.Resolution=a??`1K`),JSON.stringify(c,null,2)}function a(e,t=document){let n=t.querySelector(e);if(!n)throw Error(`找不到介面元素：${e}`);return n}function o(e,t=document){let n=t.querySelector(e);if(!n)throw Error(`找不到輸入元素：${e}`);return n}function s(e,t=document){let n=t.querySelector(e);if(!n)throw Error(`找不到文字區塊：${e}`);return n}function c(e){if(!Number.isFinite(e)||e<=0)return`0 B`;let t=[`B`,`KB`,`MB`,`GB`],n=Math.min(Math.floor(Math.log(e)/Math.log(1024)),t.length-1),r=e/1024**n;return`${r>=10||n===0?r.toFixed(0):r.toFixed(1)} ${t[n]}`}function ee(e,t){return e.includes(`jpeg`)?`jpg`:e.includes(`png`)?`png`:e.includes(`webp`)?`webp`:t}function te(e,t,n){let r=e=>String(e).padStart(2,`0`);return`${e.getFullYear()}${r(e.getMonth()+1)}${r(e.getDate())}_${r(e.getHours())}${r(e.getMinutes())}${r(e.getSeconds())}_generated_image_${t}.${n}`}function ne(e){return new Promise(t=>{let n=new Image,r=URL.createObjectURL(e);n.onload=()=>{t({width:n.naturalWidth,height:n.naturalHeight}),URL.revokeObjectURL(r)},n.onerror=()=>{URL.revokeObjectURL(r),t(void 0)},n.src=r})}function l(e,t){let n=URL.createObjectURL(e),r=document.createElement(`a`);r.href=n,r.download=t,document.body.append(r),r.click(),r.remove(),URL.revokeObjectURL(n)}async function re(e){let t=await e.arrayBuffer(),n=``,r=new Uint8Array(t),i=32768;for(let e=0;e<r.length;e+=i)n+=String.fromCharCode(...r.subarray(e,e+i));return btoa(n)}function u(e,t){let n=e.includes(`,`)?e.split(`,`).pop()??``:e,r=atob(n),i=new Uint8Array(r.length);for(let e=0;e<r.length;e+=1)i[e]=r.charCodeAt(e);return new Blob([i],{type:t})}function d(e,t){try{let t=new URL(e);if(![`http:`,`https:`].includes(t.protocol))throw Error(`protocol`)}catch{throw Error(`${t} 必須是有效的 http 或 https URL。`)}}var ie=`一枚透明玻璃小方塊，柔和光，乾淨背景`;async function f(e){return oe(e),e.settings.provider===`openai`?se(e):e.settings.provider===`azure`?ce(e):le(e)}async function ae(e){return f({...e,prompt:ie,referenceImages:[]})}function oe({settings:e,secrets:t}){if(e.provider===`openai`){if(d(e.openaiBaseUrl,`OpenAI Base URL`),!t.openaiApiKey.trim())throw Error(`請先填入 OpenAI API Key。`)}else if(e.provider===`azure`){if(d(e.azureEndpoint,`Azure Endpoint URL`),!t.azureApiKey.trim())throw Error(e.azureAuthMode===`aad-token`?`請先填入 Azure AAD Token。`:`請先填入 Azure API Key。`)}else if(d(e.geminiApiEndpoint,`Gemini API Endpoint URL`),!t.geminiApiKey.trim())throw Error(`請先填入 Gemini API Key。`)}async function se({settings:e,secrets:t,prompt:n,referenceImages:r,signal:i}){let a=e.openaiBaseUrl.replace(/\/+$/,``),o={Authorization:`Bearer ${t.openaiApiKey}`};if(r.length>0){let t=ue(e,n,r.map(e=>e.file));return p(await fetch(`${a}/images/edits`,{method:`POST`,headers:o,body:t,signal:i}),e.format)}return p(await fetch(`${a}/images/generations`,{method:`POST`,headers:{...o,"Content-Type":`application/json`},body:JSON.stringify({model:e.openaiModel,prompt:n,size:e.size,quality:e.quality,n:e.count,background:e.background,output_format:e.format,output_compression:e.compression,moderation:e.moderation}),signal:i}),e.format)}async function ce({settings:e,secrets:t,prompt:n,referenceImages:r,signal:i}){let a=e.azureAuthMode===`aad-token`?{Authorization:`Bearer ${t.azureApiKey}`}:{"api-key":t.azureApiKey};if(r.length>0){let t=ue(e,n,r.map(e=>e.file));return p(await fetch(e.azureEndpoint,{method:`POST`,headers:a,body:t,signal:i}),e.format)}return p(await fetch(e.azureEndpoint,{method:`POST`,headers:{...a,"Content-Type":`application/json`},body:JSON.stringify({prompt:n,size:e.size,quality:e.quality,n:e.count,background:e.background,output_format:e.format,output_compression:e.compression,moderation:e.moderation}),signal:i}),e.format)}async function le({settings:e,secrets:t,prompt:n,referenceImages:r,signal:i}){let a=`${e.geminiApiEndpoint.replace(/\/+$/,``)}/models/${encodeURIComponent(e.geminiApiModel)}:generateContent`,o=[{text:`${n}\n\nAspect ratio: ${e.geminiAspectRatio}\nResolution: ${e.geminiImageSize}`}];for(let e of r)o.push({inlineData:{mimeType:e.mimeType,data:await re(e.file)}});return de(await fetch(a,{method:`POST`,headers:{"Content-Type":`application/json`,"x-goog-api-key":t.geminiApiKey},body:JSON.stringify({contents:[{parts:o}],generationConfig:{responseModalities:[`TEXT`,`IMAGE`]}}),signal:i}))}function ue(e,t,n){let r=new FormData;return r.set(`model`,e.provider===`openai`?e.openaiModel:``),r.set(`prompt`,t),r.set(`size`,e.size),r.set(`quality`,e.quality),r.set(`n`,String(e.count)),r.set(`background`,e.background),r.set(`output_format`,e.format),r.set(`output_compression`,String(e.compression)),r.set(`moderation`,e.moderation),n.forEach((e,t)=>r.append(n.length===1?`image`:`image[]`,e,e.name||`reference-${t}.png`)),r}async function p(e,t){let n=await fe(e),r=(Array.isArray(n.data)?n.data:[]).map(e=>{let n=typeof e.b64_json==`string`?e.b64_json:typeof e.b64Json==`string`?e.b64Json:void 0;if(!n)return;let r=`image/${t===`jpg`?`jpeg`:t}`;return{blob:u(n,r),mimeType:r}}).filter(e=>!!e);if(r.length===0)throw Error(`回應中沒有可解析的圖片資料。`);return r}async function de(e){let t=await fe(e),n=Array.isArray(t.candidates)?t.candidates:[],r=[];for(let e of n){let t=e.content,n=Array.isArray(t?.parts)?t.parts:[];for(let e of n){let t=e.inlineData??e.inline_data,n=t?.data,i=t?.mimeType??t?.mime_type;typeof n==`string`&&typeof i==`string`&&r.push({blob:u(n,i),mimeType:i})}}if(r.length===0)throw Error(`Gemini API 回應中沒有 inline image。`);return r}async function fe(e){let t;try{t=await e.json()}catch(e){throw Error(`回應 JSON 格式錯誤：${e instanceof Error?e.message:String(e)}`)}if(!e.ok){let n=pe(t);throw Error(`請求失敗：HTTP ${e.status}${n?`，${n}`:``}`)}return t}function pe(e){let t=e.error;if(typeof t==`string`)return t;if(t&&typeof t==`object`){let e=t.message;if(typeof e==`string`)return e}return``}var me=`local-image.settings`,m=`local-image.secrets`,he=`local-image.history`,h=`generated-images`,ge=1,_e={provider:`openai`,openaiBaseUrl:`https://api.openai.com/v1`,openaiModel:`gpt-image-2`,azureEndpoint:``,azureAuthMode:`api-key`,geminiApiEndpoint:`https://generativelanguage.googleapis.com/v1beta`,geminiApiModel:`gemini-3-pro-image-preview`,geminiAspectRatio:`1:1`,geminiImageSize:`1K`,size:`1024x1024`,quality:`medium`,count:1,format:`png`,background:`auto`,compression:100,moderation:`auto`,selectedStyles:[]},ve={openaiApiKey:``,azureApiKey:``,geminiApiKey:``};function ye(){return Ce(me,_e)}function be(e){we(me,e)}function xe(){return Ce(m,ve)}function Se(e){we(m,e)}function Ce(e,t){try{let n=localStorage.getItem(e);return n?{...t,...JSON.parse(n)}:structuredClone(t)}catch(e){throw Error(`無法讀取本機設定：${v(e)}`)}}function we(e,t){try{localStorage.setItem(e,JSON.stringify(t))}catch(e){throw Error(`無法保存本機設定：${v(e)}`)}}function g(){return new Promise((e,t)=>{let n=indexedDB.open(he,ge);n.onupgradeneeded=()=>{let e=n.result;e.objectStoreNames.contains(h)||e.createObjectStore(h,{keyPath:`id`}).createIndex(`createdAt`,`createdAt`)},n.onsuccess=()=>e(n.result),n.onerror=()=>t(Error(`無法開啟歷史紀錄資料庫：${n.error?.message??`未知錯誤`}`))})}async function Te(){let e=await g();return _(e,`readonly`,(t,n,r)=>{let i=t.getAll();i.onsuccess=()=>{n(i.result.sort((e,t)=>t.createdAt-e.createdAt)),e.close()},i.onerror=()=>{r(Error(`無法讀取歷史紀錄：${i.error?.message??`未知錯誤`}`)),e.close()}})}async function Ee(e){let t=await g();await _(t,`readwrite`,(n,r,i)=>{for(let t of e)n.put(t);n.transaction.oncomplete=()=>{r(),t.close()},n.transaction.onerror=()=>{i(Error(`無法寫入歷史紀錄：${n.transaction.error?.message??`未知錯誤`}`)),t.close()}}),await ke()}async function De(e){let t=await g();await _(t,`readwrite`,(n,r,i)=>{let a=n.delete(e);a.onsuccess=()=>{r(),t.close()},a.onerror=()=>{i(Error(`無法刪除歷史紀錄：${a.error?.message??`未知錯誤`}`)),t.close()}})}async function Oe(){let e=await g();await _(e,`readwrite`,(t,n,r)=>{let i=t.clear();i.onsuccess=()=>{n(),e.close()},i.onerror=()=>{r(Error(`無法清除歷史紀錄：${i.error?.message??`未知錯誤`}`)),e.close()}})}async function ke(){let e=(await Te()).slice(36);if(e.length===0)return;let t=await g();await _(t,`readwrite`,(n,r,i)=>{for(let t of e)n.delete(t.id);n.transaction.oncomplete=()=>{r(),t.close()},n.transaction.onerror=()=>{i(Error(`無法整理歷史紀錄：${n.transaction.error?.message??`未知錯誤`}`)),t.close()}})}function _(e,t,n){return new Promise((r,i)=>{n(e.transaction(h,t).objectStore(h),r,i)})}function Ae(e){return{count:e.length,bytes:e.reduce((e,t)=>e+(t.sizeBytes||t.blob?.size||0),0)}}function v(e){return e instanceof Error?e.message:String(e)}var je=new TextEncoder;async function Me(e){let t=[],n=[],r=0;for(let i of e){let e=new Uint8Array(await i.blob.arrayBuffer()),a=je.encode(i.name),o=Pe(e),s=y(30);x(s,0,67324752),b(s,4,20),b(s,8,0),b(s,10,0),x(s,14,o),x(s,18,e.length),x(s,22,e.length),b(s,26,a.length),t.push(s,a,e);let c=y(46);x(c,0,33639248),b(c,4,20),b(c,6,20),x(c,16,o),x(c,20,e.length),x(c,24,e.length),b(c,28,a.length),x(c,42,r),n.push(c,a),r+=s.length+a.length+e.length}let i=n.reduce((e,t)=>e+t.length,0),a=y(22);return x(a,0,101010256),b(a,8,e.length),b(a,10,e.length),x(a,12,i),x(a,16,r),new Blob([...t,...n,a].map(Ne),{type:`application/zip`})}function y(e){return new Uint8Array(e)}function b(e,t,n){e[t]=n&255,e[t+1]=n>>>8&255}function x(e,t,n){b(e,t,n&65535),b(e,t+2,n>>>16&65535)}function Ne(e){let t=new Uint8Array(e.length);return t.set(e),t.buffer}function Pe(e){let t=4294967295;for(let n of e){t^=n;for(let e=0;e<8;e+=1)t=t>>>1^3988292384&-(t&1)}return(t^4294967295)>>>0}var Fe=a(`#app`),S=ye(),C=xe(),w=``,T=[],E=[],D=!1,O,k=0,A=-1,j=new Map,M=``;Ie(),Le(),V(),Re();function Ie(){Fe.innerHTML=`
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
          <p class="hero-subtitle">專為個人使用設計的影像生成工作台，支援文字、風格、參考圖片與歷史管理。</p>
          <div class="hero-actions">
            <button class="primary-button" id="start-creating" type="button">開始創作</button>
            <button class="secondary-button" id="random-template" type="button">靈感推薦</button>
          </div>
        </div>
        <div class="negative-rail" aria-label="操作流程">
          <div class="rail-frame"><span>Prompt</span><strong>輸入描述</strong></div>
          <div class="rail-frame"><span>Style</span><strong>套用風格</strong></div>
          <div class="rail-frame"><span>Image</span><strong>加入參考</strong></div>
          <div class="rail-frame"><span>Export</span><strong>下載管理</strong></div>
        </div>
      </section>

      <section class="workspace" id="workspace">
        <div class="column main-column">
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
              <input id="reference-input" type="file" accept="image/png,image/jpeg,image/jpg" multiple />
              <span class="drop-icon">+</span>
              <strong>拖曳、點擊或 Ctrl+V 貼上圖片</strong>
              <span>支援 PNG / JPEG，會以 SHA-256 避免重複加入。</span>
            </label>
            <div class="reference-list" id="reference-list"></div>
          </article>

          <article class="panel">
            <div class="panel-heading">
              <div>
                <p class="eyebrow">Templates</p>
                <h2>提示詞範本</h2>
              </div>
            </div>
            <div class="template-grid" id="template-grid"></div>
          </article>

          <article class="panel">
            <div class="panel-heading">
              <div>
                <p class="eyebrow">Palette</p>
                <h2>風格調色盤</h2>
              </div>
              <button class="text-button" id="clear-styles" type="button">清空風格</button>
            </div>
            <div id="style-groups"></div>
          </article>
        </div>

        <aside class="column side-column">
          <article class="panel output-panel">
            <div class="panel-heading">
              <div>
                <p class="eyebrow">Output</p>
                <h2>輸出設定</h2>
              </div>
            </div>
            <div class="form-grid">
              ${X(`size`,`尺寸`,[`1024x1024`,`1024x1536`,`1536x1024`,`2048x2048`,`2048x1152`,`3840x2160`,`2160x3840`,`auto`])}
              ${X(`quality`,`品質`,[`low`,`medium`,`high`,`auto`])}
              ${X(`format`,`格式`,[`png`,`jpeg`,`webp`])}
              ${X(`background`,`背景`,[`auto`,`opaque`,`transparent`])}
              ${dt(`count`,`張數`,1,10)}
              ${dt(`compression`,`壓縮`,0,100)}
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
                <button class="text-button" id="download-zip" type="button">下載全部 ZIP</button>
                <button class="text-button danger" id="clear-history" type="button">清除全部</button>
              </div>
            </div>
            <div class="gallery" id="gallery"></div>
          </article>
        </aside>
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
        <div class="test-preview" id="test-preview"></div>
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
  `,He(),I()}function Le(){a(`#open-settings`).addEventListener(`click`,()=>$e()),a(`#start-creating`).addEventListener(`click`,()=>a(`#workspace`).scrollIntoView({behavior:`smooth`})),a(`#random-template`).addEventListener(`click`,Ue),a(`#clear-prompt`).addEventListener(`click`,()=>P(``)),a(`#fill-example`).addEventListener(`click`,()=>L(t[0])),a(`#clear-styles`).addEventListener(`click`,()=>{S.selectedStyles=[],q(),I()}),a(`#generate`).addEventListener(`click`,()=>void Ge(!1)),a(`#download-zip`).addEventListener(`click`,()=>void Xe()),a(`#clear-history`).addEventListener(`click`,()=>void Ye()),a(`#test-connection`).addEventListener(`click`,()=>void Ke()),a(`#close-lightbox`).addEventListener(`click`,H),a(`#prev-image`).addEventListener(`click`,()=>U(-1)),a(`#next-image`).addEventListener(`click`,()=>U(1)),s(`#prompt`).addEventListener(`input`,e=>P(e.target.value,!1)),document.querySelectorAll(`[data-setting]`).forEach(e=>{e.addEventListener(`input`,()=>N(e)),e.addEventListener(`change`,()=>N(e))}),document.querySelectorAll(`[data-secret]`).forEach(e=>{e.addEventListener(`input`,()=>{let t=e.dataset.secret;C={...C,[t]:e.value},rt()})}),document.querySelectorAll(`[data-provider]`).forEach(e=>{e.addEventListener(`click`,()=>{S.provider=e.dataset.provider,q(),z(),Re()})}),document.querySelectorAll(`[data-model]`).forEach(e=>{e.addEventListener(`click`,()=>{let t=e.parentElement?.dataset.modelTarget;t&&(S={...S,[t]:e.dataset.model??``},q(),ze())})}),document.querySelectorAll(`[data-toggle-secret]`).forEach(e=>{e.addEventListener(`click`,()=>{let t=o(`#${e.dataset.toggleSecret}`);t.type=t.type===`password`?`text`:`password`,e.textContent=t.type===`password`?`顯示`:`隱藏`})}),document.querySelectorAll(`[data-close-modal]`).forEach(e=>e.addEventListener(`click`,et)),document.querySelectorAll(`[data-template-index]`).forEach(e=>{e.addEventListener(`click`,()=>L(t[Number(e.dataset.templateIndex)]))});let e=o(`#reference-input`);e.addEventListener(`change`,()=>{e.files&&R([...e.files]),e.value=``});let n=a(`#dropzone`);n.addEventListener(`dragover`,e=>{e.preventDefault(),n.classList.add(`dragging`)}),n.addEventListener(`dragleave`,()=>n.classList.remove(`dragging`)),n.addEventListener(`drop`,e=>{e.preventDefault(),n.classList.remove(`dragging`),R([...e.dataTransfer?.files??[]])}),document.addEventListener(`paste`,e=>{let t=[...e.clipboardData?.items??[]].filter(e=>e.kind===`file`).map(e=>e.getAsFile()).filter(e=>!!e);t.length>0&&R(t)}),document.addEventListener(`keydown`,e=>{e.altKey&&e.key.toLowerCase()===`s`&&(e.preventDefault(),$e()),e.altKey&&e.key.toLowerCase()===`c`&&(e.preventDefault(),S.selectedStyles=[],q(),I()),e.ctrlKey&&e.key===`Enter`&&(e.preventDefault(),Ge(!1)),e.key===`Escape`&&(et(),H()),!a(`#lightbox`).hasAttribute(`hidden`)&&e.key===`ArrowLeft`&&U(-1),!a(`#lightbox`).hasAttribute(`hidden`)&&e.key===`ArrowRight`&&U(1)})}function N(e){let t=e.dataset.setting,n=e instanceof HTMLInputElement||e instanceof HTMLSelectElement?e.value:``,r=t===`count`?lt(Number(n),1,10):t===`compression`?lt(Number(n),0,100):n;S={...S,[t]:r},t===`format`&&Ve(),t===`provider`&&z(),q(),F()}function Re(){ze(),Be(),P(w,!1),F(),B(),qe(),Ve()}function ze(){document.querySelectorAll(`[data-setting]`).forEach(e=>{let t=e.dataset.setting,n=S[t];e.value=Array.isArray(n)?n.join(`,`):String(n)})}function Be(){document.querySelectorAll(`[data-secret]`).forEach(e=>{let t=e.dataset.secret;e.value=C[t]})}function P(e,t=!0){w=e.slice(0,32e3),t&&(s(`#prompt`).value=w),a(`#prompt-count`).textContent=String(w.length)}function F(){a(`#provider-label`).textContent=J(S.provider),a(`#reference-limit`).textContent=`目前上限 ${Y()} 張`,document.querySelectorAll(`.gemini-only`).forEach(e=>{e.hidden=S.provider!==`gemini-api`}),document.querySelectorAll(`[data-provider]`).forEach(e=>{e.classList.toggle(`active`,e.dataset.provider===S.provider)}),document.querySelectorAll(`[data-provider-panel]`).forEach(e=>{e.classList.toggle(`active`,e.dataset.providerPanel===S.provider)})}function Ve(){let e=o(`[data-setting="compression"]`);e.disabled=![`jpeg`,`webp`].includes(S.format)}function He(){a(`#template-grid`).innerHTML=t.map((e,t)=>`<button class="template-card" type="button" data-template-index="${t}"><strong>${e.name}</strong><span>${e.prompt}</span></button>`).join(``)}function I(){a(`#style-groups`).innerHTML=n.map(e=>`
        <section class="style-group">
          <h3>${e.category}</h3>
          <div class="chip-row">
            ${e.tags.map(e=>`<button class="style-chip ${S.selectedStyles.includes(e)?`selected`:``}" type="button" data-style="${e}">${e}</button>`).join(``)}
          </div>
        </section>`).join(``),document.querySelectorAll(`[data-style]`).forEach(e=>{e.addEventListener(`click`,()=>{let t=e.dataset.style??``;S.selectedStyles=S.selectedStyles.includes(t)?S.selectedStyles.filter(e=>e!==t):[...S.selectedStyles,t],q(),I()})})}function L(e){P(r(e.prompt)),S.selectedStyles=[...new Set(e.styles)],q(),I(),a(`#workspace`).scrollIntoView({behavior:`smooth`})}function Ue(){let e=t[Math.floor(Math.random()*t.length)];L(e)}async function R(e){K();for(let t of e)try{We(t);let e=await ot(t);if(T.some(t=>t.hash===e))throw Error(`「${t.name}」已加入，略過重複圖片。`);if(T.length>=Y())throw Error(`${J(S.provider)} 最多可加入 ${Y()} 張參考圖片。`);T.push({id:crypto.randomUUID(),file:t,hash:e,objectUrl:URL.createObjectURL(t),mimeType:st(t.type),sizeBytes:t.size})}catch(e){G(v(e))}B()}function We(e){let t=st(e.type);if(![`image/png`,`image/jpeg`].includes(t))throw Error(`「${e.name}」不是支援的圖片格式，請使用 PNG 或 JPEG。`);if(e.size>50*1024*1024)throw Error(`「${e.name}」超過單張 50 MB 限制。`)}function z(){let e=Y();T.length<=e||(T.splice(e).forEach(e=>URL.revokeObjectURL(e.objectUrl)),G(`${J(S.provider)} 最多可加入 ${e} 張參考圖片，已移除超出限制的項目。`),B())}function B(){let e=a(`#reference-list`);if(T.length===0){e.innerHTML=`<p class="empty-state">尚未加入參考圖片。</p>`;return}e.innerHTML=T.map(e=>`
        <article class="reference-item">
          <img src="${e.objectUrl}" alt="參考圖片預覽" />
          <div>
            <strong>${ut(e.file.name||`reference image`)}</strong>
            <span>${c(e.sizeBytes)}</span>
          </div>
          <button class="icon-button" type="button" data-remove-reference="${e.id}" aria-label="移除參考圖片">×</button>
        </article>`).join(``),document.querySelectorAll(`[data-remove-reference]`).forEach(e=>{e.addEventListener(`click`,()=>{let t=e.dataset.removeReference,n=T.find(e=>e.id===t);n&&URL.revokeObjectURL(n.objectUrl),T=T.filter(e=>e.id!==t),B()})})}async function Ge(e){if(D)return;K();let t=w.trim();try{if(!t)throw Error(`請先輸入提示詞。`);if(t.length>32e3)throw Error(`提示詞超過 32000 字元限制。`);z();let n=i(t,S.selectedStyles,S.provider,S.geminiAspectRatio,S.geminiImageSize);tt(!0);let r=await f({settings:S,secrets:C,prompt:n,referenceImages:T});if(e)return;let a=Date.now();await Ee(await Promise.all(r.map(async(e,n)=>{let r=await ne(e.blob),i=ee(e.mimeType,S.format);return{id:crypto.randomUUID(),createdAt:a+n,provider:S.provider,prompt:t,model:it(),mimeType:e.mimeType,fileName:te(new Date(a),n+1,i),width:r?.width,height:r?.height,sizeBytes:e.blob.size,blob:e.blob}}))),await V(),W(`完成`)}catch(e){G(ct(e)),W(`發生錯誤`)}finally{tt(!1)}}async function Ke(){K();let e=a(`#test-result`),t=a(`#test-preview`);e.textContent=`測試中...`,t.innerHTML=``,M&&URL.revokeObjectURL(M);try{let n=(await ae({settings:S,secrets:C}))[0];M=URL.createObjectURL(n.blob),t.innerHTML=`<img src="${M}" alt="測試連線產生的圖片" />`,e.textContent=`測試成功，測試圖未寫入歷史。`}catch(t){e.textContent=ct(t)}}async function V(){try{E=await Te(),qe()}catch(e){G(v(e))}}function qe(){let e=a(`#gallery`),t=Ae(E);a(`#summary-box`).textContent=`歷史紀錄：${t.count} / 36 張，占用 ${c(t.bytes)}`;let n=new Set(E.map(e=>e.id));for(let[e,t]of j.entries())n.has(e)||(URL.revokeObjectURL(t),j.delete(e));if(E.length===0){e.innerHTML=`<p class="empty-state">尚未產生圖片。完成生成後，最近 36 張會保存在這裡。</p>`;return}e.innerHTML=E.map((e,t)=>{let n=at(e),r=e.width&&e.height?`${e.width}×${e.height}`:`尺寸未知`;return`
        <article class="image-card">
          <button class="thumb-button" type="button" data-open-lightbox="${t}">
            <img src="${n}" alt="生成圖片縮圖" />
          </button>
          <div class="image-card-body">
            <strong>${e.fileName}</strong>
            <span>${J(e.provider)} · ${r} · ${c(e.sizeBytes)}</span>
            <div class="card-actions">
              <button class="text-button" type="button" data-download="${e.id}">下載</button>
              <button class="text-button danger" type="button" data-delete="${e.id}">刪除</button>
            </div>
          </div>
        </article>`}).join(``),document.querySelectorAll(`[data-open-lightbox]`).forEach(e=>{e.addEventListener(`click`,()=>Ze(Number(e.dataset.openLightbox)))}),document.querySelectorAll(`[data-download]`).forEach(e=>{e.addEventListener(`click`,()=>{let t=E.find(t=>t.id===e.dataset.download);t&&l(t.blob,t.fileName)})}),document.querySelectorAll(`[data-delete]`).forEach(e=>{e.addEventListener(`click`,()=>void Je(e.dataset.delete??``))})}async function Je(e){if(e)try{await De(e),await V()}catch(e){G(v(e))}}async function Ye(){if(E.length!==0)try{await Oe(),H(),await V()}catch(e){G(v(e))}}async function Xe(){if(E.length===0){G(`目前沒有可下載的歷史圖片。`);return}try{l(await Me(E.map(e=>({name:e.fileName,blob:e.blob}))),`generated_images_${new Date().toISOString().slice(0,10)}.zip`)}catch(e){G(`ZIP 產生失敗：${v(e)}`)}}function Ze(e){E[e]&&(A=e,a(`#lightbox`).removeAttribute(`hidden`),Qe())}function H(){a(`#lightbox`).setAttribute(`hidden`,``),A=-1}function U(e){A<0||E.length===0||(A=(A+e+E.length)%E.length,Qe())}function Qe(){let e=E[A];if(!e)return;let t=a(`#lightbox-image`);t.src=at(e);let n=e.width&&e.height?`${e.width}×${e.height}`:`尺寸未知`;a(`#lightbox-caption`).textContent=`${e.fileName} · ${n} · ${c(e.sizeBytes)}`}function $e(){a(`#settings-modal`).removeAttribute(`hidden`),F(),document.querySelector(`[data-provider-panel].active input, [data-provider-panel].active select`)?.focus()}function et(){a(`#settings-modal`).setAttribute(`hidden`,``)}function tt(e){D=e;let t=a(`#generate`);t.disabled=D,t.textContent=D?`生成中...`:`開始生圖`,D?(k=Date.now(),W(`生成中`),O=window.setInterval(nt,250)):O&&=(window.clearInterval(O),void 0)}function nt(){let e=Math.floor((Date.now()-k)/1e3),t=String(Math.floor(e/60)).padStart(2,`0`),n=String(e%60).padStart(2,`0`);a(`#timer`).textContent=`${t}:${n}`}function W(e){let t=a(`#status-pill`);t.textContent=e,t.dataset.status=e}function G(e){let t=a(`#error-box`);t.textContent=e,t.removeAttribute(`hidden`)}function K(){let e=a(`#error-box`);e.textContent=``,e.setAttribute(`hidden`,``)}function q(){try{be(S)}catch(e){G(v(e))}}function rt(){try{Se(C)}catch(e){G(v(e))}}function it(){return S.provider===`openai`?S.openaiModel:S.provider===`gemini-api`?S.geminiApiModel:S.azureEndpoint}function J(e){return e===`openai`?`OpenAI`:e===`azure`?`Azure OpenAI`:`Gemini API`}function Y(){return S.provider===`gemini-api`?14:16}function at(e){let t=j.get(e.id);if(t)return t;let n=URL.createObjectURL(e.blob);return j.set(e.id,n),n}async function ot(e){let t=await crypto.subtle.digest(`SHA-256`,await e.arrayBuffer());return[...new Uint8Array(t)].map(e=>e.toString(16).padStart(2,`0`)).join(``)}function st(e){return e===`image/jpg`?`image/jpeg`:e}function ct(e){return e instanceof TypeError&&e.message.toLowerCase().includes(`fetch`)?`網路請求失敗，可能是 CORS、連線中斷或 Endpoint 無法存取。`:v(e)}function lt(e,t,n){return Number.isFinite(e)?Math.min(Math.max(e,t),n):t}function ut(e){return e.replace(/[&<>"']/g,e=>({"&":`&amp;`,"<":`&lt;`,">":`&gt;`,'"':`&quot;`,"'":`&#039;`})[e]??e)}function X(e,t,n,r=``){return`
    <label class="field ${r}">
      <span>${t}</span>
      <select data-setting="${e}">
        ${n.map(e=>`<option value="${e}">${e}</option>`).join(``)}
      </select>
    </label>`}function dt(e,t,n,r){return`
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