const filePath = /^\/file\/[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}\/view$/;
export function uploadedFileUrl(type: string, body: string): string | null {
  let candidate = body;
  try {
    if (type === 'link') candidate = JSON.parse(body).uri;
    else if (type === 'rich-text') candidate = JSON.parse(body).text;
    else if (type !== 'chat') return null;
    const url = new URL(candidate.trim());
    const trusted =
      url.origin === 'https://mycast.xyz:9011' ||
      (import.meta.env.DEV && url.origin === 'http://127.0.0.1:19010');
    return trusted &&
      filePath.test(url.pathname) &&
      !url.search &&
      !url.hash &&
      !url.username &&
      !url.password
      ? url.href
      : null;
  } catch {
    return null;
  }
}
