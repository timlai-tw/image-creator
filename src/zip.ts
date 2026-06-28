const encoder = new TextEncoder();

interface ZipItem {
  name: string;
  blob: Blob;
}

export async function buildZip(items: ZipItem[]): Promise<Blob> {
  const localParts: Uint8Array[] = [];
  const centralParts: Uint8Array[] = [];
  let offset = 0;

  for (const item of items) {
    const data = new Uint8Array(await item.blob.arrayBuffer());
    const name = encoder.encode(item.name);
    const crc = crc32(data);
    const localHeader = header(30);
    write32(localHeader, 0, 0x04034b50);
    write16(localHeader, 4, 20);
    write16(localHeader, 8, 0);
    write16(localHeader, 10, 0);
    write32(localHeader, 14, crc);
    write32(localHeader, 18, data.length);
    write32(localHeader, 22, data.length);
    write16(localHeader, 26, name.length);
    localParts.push(localHeader, name, data);

    const centralHeader = header(46);
    write32(centralHeader, 0, 0x02014b50);
    write16(centralHeader, 4, 20);
    write16(centralHeader, 6, 20);
    write32(centralHeader, 16, crc);
    write32(centralHeader, 20, data.length);
    write32(centralHeader, 24, data.length);
    write16(centralHeader, 28, name.length);
    write32(centralHeader, 42, offset);
    centralParts.push(centralHeader, name);

    offset += localHeader.length + name.length + data.length;
  }

  const centralSize = centralParts.reduce((sum, part) => sum + part.length, 0);
  const end = header(22);
  write32(end, 0, 0x06054b50);
  write16(end, 8, items.length);
  write16(end, 10, items.length);
  write32(end, 12, centralSize);
  write32(end, 16, offset);

  return new Blob([...localParts, ...centralParts, end].map(toBlobPart), { type: 'application/zip' });
}

function header(size: number): Uint8Array {
  return new Uint8Array(size);
}

function write16(buffer: Uint8Array, offset: number, value: number): void {
  buffer[offset] = value & 0xff;
  buffer[offset + 1] = (value >>> 8) & 0xff;
}

function write32(buffer: Uint8Array, offset: number, value: number): void {
  write16(buffer, offset, value & 0xffff);
  write16(buffer, offset + 2, (value >>> 16) & 0xffff);
}

function toBlobPart(part: Uint8Array): BlobPart {
  const copy = new Uint8Array(part.length);
  copy.set(part);
  return copy.buffer;
}

function crc32(data: Uint8Array): number {
  let crc = 0xffffffff;
  for (const byte of data) {
    crc ^= byte;
    for (let index = 0; index < 8; index += 1) {
      crc = (crc >>> 1) ^ (0xedb88320 & -(crc & 1));
    }
  }
  return (crc ^ 0xffffffff) >>> 0;
}
