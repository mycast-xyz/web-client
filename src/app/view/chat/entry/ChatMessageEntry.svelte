<script lang="ts">
  import { SvelteComponent, onMount, type ComponentType } from 'svelte';
  import { get } from 'svelte/store';
  import type { ChatMessage } from '../../../model/chat/ChatMessage';
  import { ChatReactionService } from '../../../service/ChatReactionService';
  import { ChatReplyService } from '../../../service/ChatReplyService';
  import { ChatService } from '../../../service/ChatService';
  import { OptionService } from '../../../service/OptionService';
  import { WindowService } from '../../../service/WindowService';
  import { MobileUtils } from '../../../util/mobile/MobileUtils';
  import AfreecaPack from '../pack/AfreecaPack.svelte';
  import AnimationPack from '../pack/AnimationPack.svelte';
  import AzurlaneShipPack from '../pack/AzurlaneShipPack.svelte';
  import LinkPack from '../pack/LinkPack.svelte';
  import LolChampionPack from '../pack/LolChampionPack.svelte';
  import LolUserPack from '../pack/LolUserPack.svelte';
  import MemoPack from '../pack/MemoPack.svelte';
  import MoviePack from '../pack/MoviePack.svelte';
  import StreamPack from '../pack/StreamPack.svelte';
  import TextPack from '../pack/TextPack.svelte';
  import TwitchChannelPack from '../pack/TwitchChannelPack.svelte';
  import TwitchClipPack from '../pack/TwitchClipPack.svelte';
  import YoutubePack from '../pack/YoutubePack.svelte';
  import BookPack from '../pack/book/BookPack.svelte';
  import GeneralPurposeCardPack from '../pack/gpc/GeneralPurposeCardPack.svelte';
  import GeneralPurposeCarouselPack from '../pack/gpc/GeneralPurposeCarouselPack.svelte';
  import ImagePack from '../pack/image/ImagePack.svelte';
  import MobileImagePack from '../pack/image/MobileImagePack.svelte';
  import RichTextPack from '../pack/richtext/RichTextPack.svelte';
  import TwitchVideoPack from '../pack/video/TwitchVideoPack.svelte';
  import ReactionList from './reaction/ChatReactionListView.svelte';
  import ReplyList from './reply/ChatReplyListView.svelte';
  import UploadedVideoPack from '../pack/video/UploadedVideoPack.svelte';
  import { uploadedVideoUrl } from '../../../model/chat/UploadedVideo';
  import { uploadedFileUrl } from '../../../model/chat/UploadedFile';
  import UploadedFilePack from '../pack/UploadedFilePack.svelte';

  export let message: ChatMessage;
  let menuActive: boolean = false;
  let enableTimestamp: boolean = false;
  let isSwiping = false;
  let touchstartX = 0;
  let touchstartY = 0;
  let enableExprimentSetting: boolean = false;

  const packs: Pack[] = [
    { type: 'afreeca', component: AfreecaPack },
    { type: 'animation', component: AnimationPack },
    { type: 'book', component: BookPack },
    { type: 'chat', component: TextPack },
    { type: 'rich-text', component: RichTextPack },
    {
      type: 'image',
      component: ImagePack,
      mobileComponent: MobileImagePack
    },
    { type: 'link', component: LinkPack },
    { type: 'memo', component: MemoPack },
    { type: 'movie', component: MoviePack },
    { type: 'general-purpose-card', component: GeneralPurposeCardPack },
    { type: 'al-ship', component: AzurlaneShipPack },
    { type: 'general-purpose-carousel', component: GeneralPurposeCarouselPack },
    { type: 'youtube', component: YoutubePack },
    { type: 'stream', component: StreamPack },
    { type: 'twitch', component: TwitchChannelPack },
    { type: 'twitch-clip', component: TwitchClipPack },
    { type: 'twitch-video', component: TwitchVideoPack },
    { type: 'lol', component: LolUserPack },
    { type: 'champion', component: LolChampionPack }
  ];

  $: pack = getComponent(message.type);
  $: uploadedVideo = uploadedVideoUrl(message.type, message.body);
  $: uploadedFile = uploadedFileUrl(message.type, message.body);
  $: reactions = message.reactions;
  $: replies = message.replies;
  $: timestamp = convertTimeToString(new Date(message.timestamp).getTime());

  const getComponent = (type: string): typeof SvelteComponent | null => {
    const pack = packs.find((p) => p.type === type);
    if (!pack) {
      return null;
    }
    if (MobileUtils.isMobile() && pack.mobileComponent) {
      return pack.mobileComponent ? pack.mobileComponent : pack.component;
    } else {
      return pack.component;
    }
  };

  const convertTimeToString = (timestamp: number): string => {
    const padZero = (n: number) => (n < 10 ? `0${n}` : n);
    const time = new Date(timestamp);

    const y = time.getFullYear();
    const mm = padZero(time.getMonth() + 1);
    const d = padZero(time.getDate());
    const h = padZero(time.getHours());
    const m = padZero(time.getMinutes());
    const s = padZero(time.getSeconds());
    return `${y}-${mm}-${d} ${h}:${m}:${s}`;
  };

  onMount(() => {
    ChatService.activeChatMessage.subscribe((it) => (menuActive = it === message.hash));
    OptionService.timestamp.subscribe((it) => (enableTimestamp = it));
    OptionService.enableExprimentSetting.subscribe((it) => (enableExprimentSetting = it));
  });

  function onEmojiReactionClick() {
    ChatReactionService.stageChat(message.hash);
    WindowService.toggleChatInterfaceMenu('emoji-reaction');
  }

  function onMouseEnter() {
    if (!MobileUtils.isMobile()) {
      ChatService.setActive(message.hash);
    }
  }

  function onMouseLeave() {
    if (!MobileUtils.isMobile()) {
      ChatService.setActive(null);
    }
  }

  function onClick() {
    if (isSwiping) {
      return;
    }
    if (MobileUtils.isMobile()) {
      if (message.hash === get(ChatService.activeChatMessage)) {
        ChatService.setActive(null);
      } else {
        ChatService.setActive(message.hash);
      }
    }
  }

  function onReplyClick() {
    ChatReplyService.stageChat(message);
    ChatService.focusInput();
  }

  function handleTouchStart(event: TouchEvent) {
    if (!MobileUtils.isMobile()) {
      return;
    }
    touchstartX = event.changedTouches[0].screenX;
    touchstartY = event.changedTouches[0].screenY;
  }

  function handleTouchEnd(event: TouchEvent) {
    if (!MobileUtils.isMobile()) {
      return;
    }
    const touchendX = event.changedTouches[0].screenX;
    const touchendY = event.changedTouches[0].screenY;

    const dx = touchendX - touchstartX;
    const dy = touchendY - touchstartY;
    const swipeThreshold = 50; // pixels

    if (Math.abs(dx) > swipeThreshold && Math.abs(dx) > Math.abs(dy)) {
      isSwiping = true;
      // Use a timeout to reset the flag, allowing it to absorb the click event that fires after a swipe.
      setTimeout(() => (isSwiping = false), 200);
      onReplyClick();
    }
  }

  type Pack = {
    type: string;
    component: ComponentType;
    mobileComponent?: ComponentType;
  };
</script>

<!-- svelte-ignore a11y-no-static-element-interactions -->
<!-- svelte-ignore a11y-click-events-have-key-events -->
<div
  class="container"
  style="touch-action: pan-y;"
  class:hover={menuActive}
  on:mouseenter={onMouseEnter}
  on:mouseleave={onMouseLeave}
  on:click={onClick}
  on:touchstart={handleTouchStart}
  on:touchend={handleTouchEnd}
>
  <div class="body">
    {#if uploadedFile}
      <UploadedFilePack url={uploadedFile} />
    {:else if uploadedVideo}
      <UploadedVideoPack url={uploadedVideo} />
    {:else if pack}
      <svelte:component this={pack} body={message.body} />
    {:else}
      {message.type}
    {/if}

    <div class="menu">
      {#if message.type === 'chat' || message.type === 'image'}
        <button on:click={(_) => onReplyClick()}>
          <i class="fas fa-comment-dots" />
        </button>
      {/if}
      <button on:click={(_) => onEmojiReactionClick()}><i class="fas fa-smile" /></button>
    </div>
  </div>
  {#if reactions?.length > 0}
    <div class="reaction">
      <ReactionList {reactions} />
    </div>
  {/if}
  {#if replies?.length > 0}
    <div>
      <ReplyList {replies} />
    </div>
  {/if}
  {#if enableTimestamp}
    <div class="footer">{timestamp}</div>
  {/if}
</div>

<style lang="scss">
  .container {
    .body {
      position: relative;
      width: 100%;
      word-wrap: break-word;
      color: var(--primary-foreground-color);
      padding-bottom: 4px;
      .menu {
        display: flex;
        position: absolute;
        right: -1px;
        bottom: -0px;
        width: auto;
        padding: 5px;
        background-color: var(--primary-hoverground-color);
        border-radius: 3px;
        justify-content: flex-end;
        visibility: collapse;

        z-index: 2;

        button {
          width: 20px;
          height: 20px;
          padding: 0;
          margin: 0;
          border: none;
          border-radius: 10px;
          outline: none;
          margin-left: 5px;

          background: var(--primary-hoverground-color);
          color: var(--primary-foreground-color);

          &:hover {
            color: var(--primary-activeground-color);
          }

          &:first-child {
            margin-left: 0px;
          }
        }
      }
    }
    .footer {
      display: block;
      font-size: 8px;
      line-height: 10px;
      text-align: end;
      padding-bottom: 6px;
      color: #6c6f75;
    }

    &.hover {
      .menu {
        visibility: visible;
      }
    }
  }
</style>
