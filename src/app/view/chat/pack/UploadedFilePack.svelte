<script lang="ts">
  import { onMount, onDestroy } from 'svelte';
  export let url: string;
  const base = url.slice(0, -'view'.length);
  let name = '첨부 파일',
    bytes = 0,
    expires = 0,
    ready = false,
    error = '',
    loading = true;
  let controller: AbortController;
  let expiryTimer: ReturnType<typeof setTimeout>;
  function expire() {
    ready = false;
    error = '보관 기간이 만료된 파일입니다.';
  }
  async function load() {
    clearTimeout(expiryTimer);
    controller?.abort();
    controller = new AbortController();
    const signal = controller.signal;
    ready = false;
    loading = true;
    error = '';
    try {
      const response = await fetch(base + 'info', { signal });
      if (!response.ok)
        throw new Error(
          response.status === 410 ? '보관 기간이 만료된 파일입니다.' : '파일을 찾을 수 없습니다.'
        );
      const info = await response.json();
      if (signal.aborted) return;
      if (
        typeof info.name !== 'string' ||
        info.name.length > 200 ||
        !Number.isSafeInteger(info.bytes) ||
        info.bytes < 1 ||
        !Number.isFinite(info.expires)
      )
        throw new Error('파일 정보를 확인할 수 없습니다.');
      name = info.name;
      bytes = info.bytes;
      expires = info.expires;
      ready = true;
      if (expires <= Date.now()) expire();
      else expiryTimer = setTimeout(expire, Math.min(expires - Date.now(), 2147483647));
    } catch (e) {
      if (!signal.aborted)
        error = e instanceof Error ? e.message : '파일 정보를 불러오지 못했습니다.';
    } finally {
      if (!signal.aborted) loading = false;
    }
  }
  onMount(load);
  onDestroy(() => {
    controller?.abort();
    clearTimeout(expiryTimer);
  });
  $: size =
    bytes < 1048576 ? (bytes / 1024).toFixed(1) + ' KB' : (bytes / 1048576).toFixed(1) + ' MB';
</script>

<div class="uploaded-file" aria-label="첨부 파일 다운로드 카드">
  <i class="fas fa-file-alt file-icon" aria-hidden="true" />
  <div class="details">
    <div class="name" title={name}>{name}</div>
    {#if ready}<div class="meta">
        {size} · {new Date(expires).toLocaleString('ko-KR', {
          month: 'numeric',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit'
        })} 만료
      </div>{/if}
    {#if loading}<div class="meta">파일 정보 확인 중…</div>{/if}
    {#if error}<p role="status">{error}</p>
      <button type="button" on:click|stopPropagation={load}>다시 확인</button>{/if}
  </div>
  {#if ready}<a
      class="download"
      href={base + 'download'}
      download
      on:click|stopPropagation
      aria-label={name + ' 다운로드'}><i class="fas fa-download" aria-hidden="true" /> 다운로드</a
    >{/if}
</div>

<style>
  .uploaded-file {
    display: flex;
    align-items: center;
    gap: 10px;
    width: 360px;
    max-width: 100%;
    box-sizing: border-box;
    padding: 12px;
    margin: 5px 0;
    background: var(--primary-hoverground-color);
    border: 1px solid var(--primary-borderground-color);
    border-radius: 5px;
    color: var(--primary-foreground-color);
  }
  .file-icon {
    font-size: 25px;
    opacity: 0.7;
    flex-shrink: 0;
  }
  .details {
    min-width: 0;
    flex: 1;
  }
  .name {
    font-size: 14px;
    overflow-wrap: anywhere;
  }
  .meta,
  p {
    font-size: 12px;
    opacity: 0.75;
    margin: 5px 0 0;
    overflow-wrap: anywhere;
  }
  .download {
    flex-shrink: 0;
    font-size: 12px;
    color: var(--primary-activeground-color);
    text-decoration: none;
    padding: 6px;
  }
  .download:hover {
    text-decoration: underline;
  }
  button {
    margin-top: 5px;
  }
  @media (max-width: 400px) {
    .uploaded-file {
      flex-wrap: wrap;
    }
    .download {
      margin-left: auto;
    }
  }
</style>
