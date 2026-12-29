# for stills.js: fades the foot of a picture into the colour of the page, and saves it small enough to load quickly. Needs Pillow.
import os, sys
from PIL import Image

png, webp = sys.argv[1:]
picture = Image.open(png).convert('RGB')
fade = Image.new('L', (1, picture.height))
for y in range(picture.height):
    t = max(0, min(1, (y - 1180) / 310))
    fade.putpixel((0, y), int(255 * (t * t * (3 - 2 * t))))
picture.paste(Image.new('RGB', picture.size, (18, 11, 26)), (0, 0), fade.resize(picture.size))
picture.save(webp, quality=62, method=6)
print(os.path.basename(webp), os.path.getsize(webp) // 1024, 'KB')
