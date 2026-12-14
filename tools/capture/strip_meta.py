"""
Removes metadata from photos without re-encoding them (pixels and colour profile kept):
JPEG APP1 (EXIF/XMP), APP12/APP13 (IPTC/Photoshop) and comments; PNG text/time/EXIF chunks;
WebP EXIF/XMP chunks.
Usage: python3 -I strip_meta.py <file or directory>...
"""
import sys, os, struct

def jpeg(b):
    if b[:2] != b'\xff\xd8': return b
    out, i = bytearray(b[:2]), 2
    while i < len(b):
        if b[i] != 0xff: return b  # unexpected layout: leave untouched
        m = b[i + 1]
        if m == 0xda:  # start of scan: the rest is image data
            out += b[i:]; return bytes(out)
        if m in (0xd8, 0x01) or 0xd0 <= m <= 0xd7:
            out += b[i:i + 2]; i += 2; continue
        n = struct.unpack('>H', b[i + 2:i + 4])[0]
        seg = b[i:i + 2 + n]
        if not (m == 0xe1 or m in (0xec, 0xed) or m == 0xfe):
            out += seg
        i += 2 + n
    return bytes(out)

def png(b):
    if b[:8] != b'\x89PNG\r\n\x1a\n': return b
    out, i = bytearray(b[:8]), 8
    while i < len(b):
        n = struct.unpack('>I', b[i:i + 4])[0]
        t = b[i + 4:i + 8]
        if t not in (b'tEXt', b'iTXt', b'zTXt', b'tIME', b'eXIf'):
            out += b[i:i + 12 + n]
        i += 12 + n
    return bytes(out)

def webp(b):
    if b[:4] != b'RIFF' or b[8:12] != b'WEBP': return b
    out, i, flags_at = bytearray(b[:12]), 12, None
    while i + 8 <= len(b):
        t = b[i:i + 4]; n = struct.unpack('<I', b[i + 4:i + 8])[0]
        chunk = b[i:i + 8 + n + (n & 1)]
        if t == b'VP8X': flags_at = len(out) + 8
        if t not in (b'EXIF', b'XMP '): out += chunk
        i += 8 + n + (n & 1)
    if flags_at is not None: out[flags_at] &= ~0x0c & 0xff  # clear the EXIF/XMP flags
    out[4:8] = struct.pack('<I', len(out) - 8)
    return bytes(out)

def strip(path):
    b = open(path, 'rb').read()
    ext = os.path.splitext(path)[1].lower()
    nb = jpeg(b) if ext in ('.jpg', '.jpeg') else png(b) if ext == '.png' else webp(b) if ext == '.webp' else b
    if nb != b:
        open(path, 'wb').write(nb)
        print('stripped', path, len(b) - len(nb), 'bytes')

for a in sys.argv[1:]:
    if os.path.isdir(a):
        for d, _, fs in os.walk(a):
            for f in fs: strip(os.path.join(d, f))
    else: strip(a)
