export type WeatherCard = {
  location: string;
  condition: string;
  temperature: string;
  feelsLike: string;
};

// Older weather bots send e.g. "서울 ()" / "8.4°C(8.4°C)" as a general card.
// Require both temperature syntax and weather-specific evidence; leave other cards alone.
export function weatherCard(title = '', subtitle = '', icon = ''): WeatherCard | null {
  const temperatures = [...subtitle.matchAll(/-?\d+(?:\.\d+)?\s*(?:°\s*C|℃)/gi)].map((m) =>
    m[0].replace(/\s/g, '').replace(/℃|°c/gi, '°C')
  );
  const emptyCondition = /\(\s*\)\s*$/.test(title);
  let weatherIcon = false;
  try {
    const host = new URL(icon).hostname;
    weatherIcon =
      host === 'openweathermap.org' ||
      host.endsWith('.openweathermap.org') ||
      host === 'weather.go.kr' ||
      host.endsWith('.weather.go.kr');
  } catch {
    /* optional icon */
  }
  if (!temperatures.length || (!emptyCondition && !weatherIcon && !/^기온\s/.test(subtitle)))
    return null;
  const parts = title.match(/^(.*?)\s*\(([^()]*)\)\s*$/);
  return {
    location: (parts ? parts[1] : title).trim() || '날씨',
    condition: parts?.[2].trim() || '',
    temperature: temperatures[0],
    feelsLike: temperatures[1] || ''
  };
}
