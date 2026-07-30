/**
 * Lightweight browser-compatible TAR archive generator
 */

export const createTarArchive = async (files) => {
  // Each TAR header is 512 bytes
  const blocks = [];

  for (const item of files) {
    const fileName = item.name;
    const buffer = new Uint8Array(await item.blob.arrayBuffer());
    const size = buffer.byteLength;

    // Build 512 byte header block
    const header = new Uint8Array(512);
    const encoder = new TextEncoder();

    // 1. File Name (0..99)
    const nameBytes = encoder.encode(fileName);
    header.set(nameBytes.subarray(0, 100), 0);

    // 2. File Mode (100..107) -> 0000644\0
    header.set(encoder.encode('0000644\0'), 100);

    // 3. Owner UID (108..115) -> 0000000\0
    header.set(encoder.encode('0000000\0'), 108);

    // 4. Owner GID (116..123) -> 0000000\0
    header.set(encoder.encode('0000000\0'), 116);

    // 5. Size in octal (124..135) -> 11 chars octal + space/NUL
    const octalSize = size.toString(8).padStart(11, '0');
    header.set(encoder.encode(octalSize + ' '), 124);

    // 6. Mtime in octal (136..147)
    const mtime = Math.floor(Date.now() / 1000).toString(8).padStart(11, '0');
    header.set(encoder.encode(mtime + ' '), 136);

    // 7. Checksum placeholder (148..155) -> 8 spaces
    header.set(encoder.encode('        '), 148);

    // 8. Typeflag (156) -> '0' for normal file
    header[156] = 48; // ASCII '0'

    // Compute checksum
    let sum = 0;
    for (let i = 0; i < 512; i++) {
      sum += header[i];
    }
    const octalSum = sum.toString(8).padStart(6, '0') + '\0 ';
    header.set(encoder.encode(octalSum), 148);

    blocks.push(header);

    // File Data
    blocks.push(buffer);

    // Pad file data to 512 byte boundary
    const remainder = size % 512;
    if (remainder > 0) {
      const padding = new Uint8Array(512 - remainder);
      blocks.push(padding);
    }
  }

  // TAR end marker: two 512-byte zero blocks
  blocks.push(new Uint8Array(1024));

  return new Blob(blocks, { type: 'application/x-tar' });
};
