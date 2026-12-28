import assert from 'node:assert/strict';

/** Read dimensions and alpha metadata from PNG or WebP (lossless VP8L / alpha VP8X).
 * The actual RGBA verification is performed once when converting each asset.
 */
export function spriteImageHeader(bytes: Buffer) {
  if (bytes.toString('ascii', 1, 4) === 'PNG') {
    return { width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20), alpha: bytes[25] === 6, lossless: true, format: 'png' };
  }
  assert.equal(bytes.toString('ascii', 0, 4), 'RIFF');
  assert.equal(bytes.toString('ascii', 8, 12), 'WEBP');
  if (bytes.toString('ascii', 12,16) === 'VP8X') {
    const flags=bytes[20];
    let lossless=false;
    for(let offset=12;offset+8<=bytes.length;){
      const size=bytes.readUInt32LE(offset+4);
      if(bytes.toString('ascii',offset,offset+4)==='VP8L')lossless=true;
      offset+=8+size+(size%2);
    }
    return {width:1+bytes.readUIntLE(24,3),height:1+bytes.readUIntLE(27,3),alpha:Boolean(flags&0x10),lossless,format:'webp'};
  }
  assert.equal(bytes.toString('ascii', 12,16), 'VP8L');
  assert.equal(bytes[20], 0x2f, 'VP8L version marker');
  const size = bytes.readUInt32LE(21);
  return {
    width: 1 + (size & 0x3fff), height: 1 + ((size >>> 14) & 0x3fff),
    alpha: Boolean(size & (1 << 28)), lossless: true, format: 'webp',
  };
}
