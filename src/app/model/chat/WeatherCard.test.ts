import { describe, it, expect } from 'vitest';
import { weatherCard } from './WeatherCard';
describe('legacy weather cards', () => {
  it('accepts the repaired KMA bot format', () => {
    expect(
      weatherCard(
        '서울 (비)',
        '기온 8.6℃ · 체감 8.6℃',
        'https://www.weather.go.kr/w/resources/icon/DY@64/A/Light/DB05.png'
      )?.condition
    ).toBe('비');
    expect(weatherCard('서울', '기온 0℃', '')?.temperature).toBe('0°C');
  });
  it('cleans missing condition and labels the second temperature', () => {
    expect(weatherCard('서울 ()', '8.4°C(8.4°C)', 'https://invalid.test/icon.png')).toEqual({
      location: '서울',
      condition: '',
      temperature: '8.4°C',
      feelsLike: '8.4°C'
    });
  });
  it('preserves a known weather provider condition and negative Celsius values', () => {
    expect(
      weatherCard('서울 (맑음)', '-2℃(-4.2 °C)', 'https://openweathermap.org/icon.png')
    ).toEqual({ location: '서울', condition: '맑음', temperature: '-2°C', feelsLike: '-4.2°C' });
  });
  it('does not rewrite unrelated cards or trust lookalike weather hosts', () => {
    expect(weatherCard('책 제목', '20°C', 'https://example.test/image.png')).toBeNull();
    expect(weatherCard('서울', '20°C', 'https://openweathermap.org.evil.test/icon')).toBeNull();
    expect(weatherCard('서울 ()', '정보 없음')).toBeNull();
  });
});
