# for contrast.js: how far each line of text stands out from what is behind it. Needs Pillow and NumPy.
# Ordinary text should reach 4.5 to 1, and big text 3 to 1.
import glob, json, re, sys
import numpy as np
from PIL import Image


def light(colour):
    c = np.asarray(colour, float) / 255
    c = np.where(c <= .03928, c / 12.92, ((c + .055) / 1.055) ** 2.4)
    return c @ np.array([.2126, .7152, .0722])


found = []
for file in glob.glob(sys.argv[1] + '/*.json'):
    shot = json.load(open(file))
    picture = np.asarray(Image.open(file[:-4] + 'png').convert('RGB'))
    for words, left, top, right, bottom, colour, size, weight in shot['text']:
        behind = picture[max(0, top):bottom, max(0, left):right]
        ink = [float(v) for v in re.findall(r'[\d.]+', colour)]
        if behind.size == 0 or (len(ink) > 3 and ink[3] == 0):
            continue
        ink = float(light(ink[:3]))
        # the part behind the words that is closest to their own colour, leaving out the odd stray dot
        worst = float(np.percentile(light(behind), 98 if ink > .18 else 2))
        ratio = (max(ink, worst) + .05) / (min(ink, worst) + .05)
        big = size >= 24 or (size >= 18.6 and weight >= 700)
        found.append((round(ratio, 2), 3 if big else 4.5, shot['tag'], words, round(size)))

found.sort()
low = [f for f in found if f[0] < f[1]]
print(f'{len(found)} lines of text, {len(low)} too hard to read. The lowest:')
for f in low[:30] or found[:5]:
    print('  ', *f, sep=' | ')
sys.exit(1 if low or not found else 0)
