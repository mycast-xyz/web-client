<script lang="ts">
  import Card from '../../src/app/view/chat/pack/gpc/GeneralPurposeCard.svelte';
  let icon = '/missing-weather.png';
</script>

<main>
  <div class="author">기상캐스터 잔나</div>
  <section id="repaired"><Card title="서울 (비)" subtitle="기온 8.4℃ · 체감 7.7℃" icon="https://www.weather.go.kr/w/resources/icon/DY@64/A/Light/DB05.png" orientation="horizontal" /></section>
  <section id="weather">
    <Card title="서울 ()" subtitle="8.4°C(8.4°C)" {icon} orientation="horizontal" />
  </section>
  <section id="long">
    <Card
      title="아주 긴 지역 이름을 가진 동네 ()"
      subtitle="-12.5°C(-16°C)"
      {icon}
      orientation="horizontal"
    />
  </section>
  <section id="normal">
    <Card title="일반 카드" subtitle="기존 카드 내용" {icon} orientation="horizontal" />
  </section>
  <button on:click={() => (icon = '/valid-weather.svg')}>아이콘 변경</button>
</main>

<style>
  :global(:root) {
    --primary-background-color: #282c34;
    --primary-foreground-color: #eef1f6;
    --primary-borderground-color: #3b414b;
  }
  :global(body) {
    margin: 0;
    background: #202225;
    color: #eef1f6;
    font-family: Arial, sans-serif;
  }
  main {
    padding: 20px;
    max-width: 360px;
  }
  section {
    margin-top: 10px;
  }
  .author {
    font-size: 13px;
    margin-bottom: 6px;
  }
</style>
