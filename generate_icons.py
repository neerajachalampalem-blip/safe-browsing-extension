#!/usr/bin/env python3
"""
Generate valid PNG icons for the Safe Browsing Chrome Extension.
Creates 16x16, 32x32, 48x48, and 128x128 PNG files with a professional shield design.

Run this script:
    python generate_icons.py
"""

import struct
import zlib
import os


def create_png(width, height, pixels):
    """Create a valid PNG file from pixel data."""
    signature = b'\x89PNG\r\n\x1a\n'

    ihdr_data = struct.pack('>IIBBBBB', width, height, 8, 6, 0, 0, 0)
    ihdr_crc = zlib.crc32(b'IHDR' + ihdr_data) & 0xffffffff
    ihdr = struct.pack('>I', len(ihdr_data)) + b'IHDR' + ihdr_data + struct.pack('>I', ihdr_crc)

    raw_data = b''
    for row in pixels:
        raw_data += b'\x00'  # Filter type: None
        for r, g, b, a in row:
            raw_data += struct.pack('BBBB', r, g, b, a)

    compressed = zlib.compress(raw_data)
    idat_crc = zlib.crc32(b'IDAT' + compressed) & 0xffffffff
    idat = struct.pack('>I', len(compressed)) + b'IDAT' + compressed + struct.pack('>I', idat_crc)

    iend_crc = zlib.crc32(b'IEND') & 0xffffffff
    iend = struct.pack('>I', 0) + b'IEND' + struct.pack('>I', iend_crc)

    return signature + ihdr + idat + iend


def draw_shield_icon(size):
    """
    Draw a professional shield icon.
    Navy blue shield (#1a237e) with white checkmark on transparent background.
    """
    navy = (26, 35, 126, 255)        # Primary shield color
    navy_light = (40, 53, 147, 255)  # Lighter navy for highlight
    white = (255, 255, 255, 255)     # White checkmark
    transparent = (0, 0, 0, 0)       # Transparent background

    pixels = []
    center_x = size / 2.0
    center_y = size / 2.0

    for y in range(size):
        row = []
        for x in range(size):
            nx = (x - center_x) / (size / 2.0)
            ny = (y - center_y) / (size / 2.0)

            # Shield shape: rounded top, tapering bottom point
            if ny < -0.8:
                shield_width = 0.55
            elif ny < -0.4:
                shield_width = 0.85
            elif ny < 0.3:
                shield_width = 0.85
            else:
                taper = (ny - 0.3) / 0.7
                shield_width = 0.85 * (1.0 - taper * 0.85)

            in_shield = abs(nx) < shield_width

            # Top edge rounding
            if ny < -0.75 and abs(nx) > 0.6:
                corner_dx = abs(nx) - 0.6
                corner_dy = ny + 0.85
                dist = (corner_dx**2 + corner_dy**2) ** 0.5
                if dist > 0.2:
                    in_shield = False

            if in_shield:
                color = navy

                # White checkmark
                check_thickness = 0.18 if size >= 32 else 0.22

                if -0.4 < nx < 0.0:
                    expected_y = 0.0 + (nx + 0.35) * (0.35 / 0.30)
                    if abs(ny - expected_y) < check_thickness:
                        color = white

                if -0.05 < nx < 0.5:
                    expected_y = 0.35 - (nx + 0.05) * (0.7 / 0.5)
                    if abs(ny - expected_y) < check_thickness:
                        color = white

                row.append(color)
            else:
                row.append(transparent)

        pixels.append(row)

    return pixels


def main():
    script_dir = os.path.dirname(os.path.abspath(__file__))
    output_dir = os.path.join(script_dir, "extension", "icons")

    os.makedirs(output_dir, exist_ok=True)

    sizes = [16, 32, 48, 128]
    print("Generating Safe Browsing Extension icons...")
    print(f"Output directory: {output_dir}")
    print()

    for size in sizes:
        pixels = draw_shield_icon(size)
        png_data = create_png(size, size, pixels)

        filename = f"icon{size}.png"
        filepath = os.path.join(output_dir, filename)

        with open(filepath, 'wb') as f:
            f.write(png_data)

        print(f"  ✓ {filename}: {size}x{size} pixels, {len(png_data)} bytes")

    print()
    print("All icons generated successfully!")
    print()
    print("Next steps:")
    print("  1. Open Chrome → chrome://extensions")
    print("  2. Enable Developer Mode")
    print("  3. Click Load unpacked → select extension/ folder")


if __name__ == "__main__":
    main()