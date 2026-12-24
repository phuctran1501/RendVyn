import {
  detectFileMimeType,
  getExtensionForMimeType,
} from './file-signature.helper';

describe('file-signature.helper', () => {
  it('nhận diện đúng magic bytes của JPEG', () => {
    const jpeg = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10]);
    expect(detectFileMimeType(jpeg)).toBe('image/jpeg');
    expect(getExtensionForMimeType('image/jpeg')).toBe('jpg');
  });

  it('nhận diện đúng magic bytes của PNG', () => {
    const png = Buffer.from([
      0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00,
    ]);
    expect(detectFileMimeType(png)).toBe('image/png');
    expect(getExtensionForMimeType('image/png')).toBe('png');
  });

  it('nhận diện đúng magic bytes của WebP', () => {
    const webp = Buffer.from('RIFF\x24\x00\x00\x00WEBPVP8 ', 'latin1');
    expect(detectFileMimeType(webp)).toBe('image/webp');
    expect(getExtensionForMimeType('image/webp')).toBe('webp');
  });

  it('nhận diện đúng magic bytes của PDF', () => {
    const pdf = Buffer.from('%PDF-1.7\n%sample', 'ascii');
    expect(detectFileMimeType(pdf)).toBe('application/pdf');
    expect(getExtensionForMimeType('application/pdf')).toBe('pdf');
  });

  it('từ chối SVG, HTML, text thuần, video MP4 và buffer rỗng', () => {
    const svg = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"></svg>');
    const html = Buffer.from(
      '<html><body><script>alert(1)</script></body></html>',
    );
    const plainText = Buffer.from('fake image content');
    const mp4 = Buffer.from([
      0x00, 0x00, 0x00, 0x18, 0x66, 0x74, 0x79, 0x70, 0x6d, 0x70, 0x34, 0x32,
    ]);

    expect(detectFileMimeType(svg)).toBeNull();
    expect(detectFileMimeType(html)).toBeNull();
    expect(detectFileMimeType(plainText)).toBeNull();
    expect(detectFileMimeType(mp4)).toBeNull();
    expect(detectFileMimeType(Buffer.alloc(0))).toBeNull();
  });
});
