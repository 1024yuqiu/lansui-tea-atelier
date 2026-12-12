"""用已安装的 OFL 字体把原创包装 SVG 文字转为轮廓，不分发系统商业字体。"""
import sys
import re
from pathlib import Path
from xml.etree import ElementTree as ET
sys.path.insert(0, str(Path('.cache/python').resolve()))
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen

font_dir = Path('node_modules/@fontsource/noto-serif-sc')
css = (font_dir / '400.css').read_text(encoding='utf-8')
faces = []
for block in re.findall(r'@font-face\s*\{([^}]+)\}', css):
    source = re.search(r'url\(([^)]+\.woff2)\)', block).group(1)
    ranges = re.search(r'unicode-range:\s*([^;]+)', block).group(1)
    intervals = []
    for item in ranges.split(','):
        limits = item.strip()[2:].split('-')
        intervals.append((int(limits[0], 16), int(limits[-1], 16)))
    faces.append((font_dir / source, intervals))

loaded = {}
glyph_cache = {}
def glyph_for(character):
    if character in glyph_cache:
        return glyph_cache[character]
    code = ord(character)
    face = next(path for path, ranges in reversed(faces) if any(a <= code <= b for a, b in ranges))
    if face not in loaded:
        font = TTFont(face)
        loaded[face] = (font, font.getBestCmap(), font.getGlyphSet())
    font, cmap, glyphs = loaded[face]
    name = cmap[code]
    pen = SVGPathPen(glyphs)
    glyphs[name].draw(pen)
    result = (pen.getCommands(), font['hmtx'][name][0], font['head'].unitsPerEm)
    glyph_cache[character] = result
    return result

ns = 'http://www.w3.org/2000/svg'
ET.register_namespace('', ns)
tag = lambda value: f'{{{ns}}}{value}'
converted = 0
for path in sorted(Path('public/images').glob('product-*.svg')):
    tree = ET.parse(path)
    root = tree.getroot()
    count = 0
    for parent in list(root.iter()):
        for node in list(parent):
            if node.tag != tag('text'):
                continue
            text = ''.join(node.itertext())
            size = float(node.get('font-size', '16'))
            spacing = float(node.get('letter-spacing', '0'))
            glyphs = [glyph_for(character) for character in text]
            width = sum(advance * size / units for _, advance, units in glyphs) + spacing * (len(text) - 1)
            x = float(node.get('x', '0'))
            y = float(node.get('y', '0'))
            if node.get('text-anchor') == 'middle':
                x -= width / 2
            group = ET.Element(tag('g'), {'fill': node.get('fill', 'currentColor'), 'aria-label': text})
            if node.get('transform'):
                group.set('transform', node.get('transform'))
            for commands, advance, units in glyphs:
                scale = size / units
                if commands:
                    ET.SubElement(group, tag('path'), {'d': commands, 'transform': f'translate({x:.4f} {y}) scale({scale:.6f} {-scale:.6f})'})
                x += advance * scale + spacing
            index = list(parent).index(node)
            parent.remove(node)
            parent.insert(index, group)
            count += 1
    if count:
        metadata = ET.Element(tag('metadata'))
        metadata.text = 'Original product illustration. Text outlines from Noto Serif SC (SIL Open Font License 1.1). Font license: node_modules/@fontsource/noto-serif-sc/LICENSE; see THIRD-PARTY-LICENSES.md.'
        root.insert(0, metadata)
        tree.write(path, encoding='utf-8', xml_declaration=False)
        converted += count
print(f'Outlined {converted} text elements across 6 SVG assets using Noto Serif SC. No system font data embedded.')
