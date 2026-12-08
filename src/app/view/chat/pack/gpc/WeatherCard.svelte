<script lang="ts">
  import type { WeatherCard } from '../../../../model/chat/WeatherCard';
  export let weather: WeatherCard;
  export let icon = '';
  let failed = false;
  $: source = (() => {
    try {
      const host = new URL(icon).hostname;
      return host === 'weather.go.kr' || host.endsWith('.weather.go.kr') ? '기상청 날씨누리' : '';
    } catch {
      return '';
    }
  })();
  $: {
    icon;
    failed = false;
  }
</script>

<div class="weather-card">
  <div class="symbol" aria-hidden="true">
    {#if icon && !failed}
      <img src={icon} alt="" on:error={() => (failed = true)} />
    {:else}
      <!-- Neutral fallback: missing condition data must not imply sunshine/rain. -->
      <svg viewBox="0 0 64 64" fill="none"
        ><path
          d="M17 45h30a11 11 0 0 0 1-22 17 17 0 0 0-32-2 12 12 0 0 0 1 24Z"
          stroke="currentColor"
          stroke-width="3"
          stroke-linejoin="round"
        /></svg
      >
    {/if}
  </div>
  <div class="details">
    <div class="location">{weather.location}</div>
    <div class="reading">
      <strong>{weather.temperature}</strong>{#if weather.condition}<span>{weather.condition}</span
        >{/if}
    </div>
    {#if weather.feelsLike}<div class="feels-like">체감 {weather.feelsLike}</div>{/if}
    {#if source}<div class="source">{source}</div>{/if}
  </div>
</div>

<style>
  .weather-card {
    display: flex;
    align-items: center;
    gap: 14px;
    box-sizing: border-box;
    width: 100%;
    min-width: 0;
    padding: 14px 16px;
    border: 1px solid var(--primary-borderground-color);
    border-radius: 8px;
    background: var(--primary-background-color);
    color: var(--primary-foreground-color);
  }
  .symbol {
    flex: 0 0 56px;
    width: 56px;
    height: 56px;
    display: grid;
    place-items: center;
    color: #aab9cb;
  }
  img,
  svg {
    display: block;
    width: 56px;
    height: 56px;
    object-fit: contain;
  }
  .details {
    min-width: 0;
    flex: 1;
  }
  .source {
    font-size: 10px;
    opacity: 0.5;
    margin-top: 5px;
  }
  .location {
    font-size: 14px;
    font-weight: 600;
    overflow-wrap: anywhere;
    line-height: 1.4;
  }
  .reading {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: 8px;
    margin: 3px 0;
  }
  strong {
    font-size: 25px;
    font-weight: 600;
    line-height: 1.2;
    letter-spacing: -0.5px;
  }
  span,
  .feels-like {
    font-size: 12px;
    line-height: 1.5;
    opacity: 0.72;
    overflow-wrap: anywhere;
  }
  @media (max-width: 340px) {
    .weather-card {
      padding: 12px;
      gap: 10px;
    }
    .symbol {
      flex-basis: 42px;
      width: 42px;
      height: 42px;
    }
    img,
    svg {
      width: 42px;
      height: 42px;
    }
  }
</style>
