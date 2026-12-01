# Contact sheets for review: python3 tools/sheets.py out.jpg file1 file2 ...
import sys
from PIL import Image
out, fs = sys.argv[1], sys.argv[2:]
ims = [Image.open(f).convert('RGB') for f in fs]; h = 700
ims = [i.resize((int(i.width * h / i.height), h)) for i in ims]
S = Image.new('RGB', (sum(i.width for i in ims) + 8 * len(ims), h), 'white'); x = 0
for i in ims: S.paste(i, (x, 0)); x += i.width + 8
S.save(out, quality=82)
