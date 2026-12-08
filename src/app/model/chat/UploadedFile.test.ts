import { expect, it } from 'vitest';
import { uploadedFileUrl } from './UploadedFile';
it('recognizes only trusted attachment views in existing chat payloads', () => {
  const url = 'https://mycast.xyz:9011/file/12345678-1234-1234-1234-123456789abc/view';
  expect(uploadedFileUrl('chat', url)).toBe(url);
  expect(uploadedFileUrl('link', JSON.stringify({ uri: url }))).toBe(url);
  expect(uploadedFileUrl('rich-text', JSON.stringify({ text: url }))).toBe(url);
  for (const bad of [
    url.replace('mycast.xyz', 'attacker.test'),
    url.replace('https:', 'http:'),
    url + '?x=1',
    url + '#x',
    url.replace('/view', '/download'),
    url.replace('mycast.xyz', 'u:p@mycast.xyz')
  ])
    expect(uploadedFileUrl('chat', bad)).toBeNull();
  expect(uploadedFileUrl('image', url)).toBeNull();
  expect(uploadedFileUrl('link', 'bad JSON')).toBeNull();
});
