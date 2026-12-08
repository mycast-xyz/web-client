<script lang="ts">
  import '../../static/global.css';
  import FileAttachment from '../../src/app/view/chat/FileAttachment.svelte';
  import UploadedFilePack from '../../src/app/view/chat/pack/UploadedFilePack.svelte';
  import { SessionService } from '../../src/app/service/SessionService';
  import { SocketService } from '../../src/app/service/SocketService';
  SessionService.setPrivateKey('test-session');
  SocketService.chat = {
    execute: (_key: string, _type: string, url: string) => {
      document.querySelector('#sent')!.textContent = url;
    }
  } as typeof SocketService.chat;
</script>

<div class="surface">
  <div class="toolbar"><FileAttachment connected={true} /></div>
  <p id="sent" />
  <UploadedFilePack url="https://mycast.xyz:9011/file/12345678-1234-1234-1234-123456789abc/view" />
</div>

<style>
  :global(:root) {
    --primary-background-color: #282c34;
    --primary-hoverground-color: #202225;
    --primary-foreground-color: #fff;
    --primary-borderground-color: #3b4048;
    --primary-activeground-color: #ff4081;
  }
  :global(body) {
    background: #282c34;
    color: white;
  }
  .surface {
    padding: 20px;
  }
  .toolbar {
    position: relative;
    margin-top: 180px;
  }
</style>
