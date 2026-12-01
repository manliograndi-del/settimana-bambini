"""Prepara (una volta sola) le due cartine di fondo della mappa degli eventi: Torino città e Torino con i dintorni.
Scarica le tessere di OpenStreetMap, le incolla in un'unica immagine e scrive img/mappa-eventi/<nome>.webp + mappa-eventi.js
con i confini di ogni cartina. Sul sito i segni degli eventi vengono messi sopra l'immagine già pronta: niente si scarica al momento.
Uso: python3 scripts/mappa-base.py   (da rifare solo se si vogliono cambiare i confini)"""
import io, json, math, os, time, urllib.request
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CARTINE = {  # nome: (sud, nord, ovest, est, zoom)
    'torino': (45.005, 45.140, 7.578, 7.773, 13),
    'dintorni': (44.860, 45.315, 7.270, 7.905, 11),
}
def px(lat, lon, z):
    n = 256 * 2 ** z
    x = (lon + 180) / 360 * n
    y = (1 - math.log(math.tan(math.radians(lat)) + 1 / math.cos(math.radians(lat))) / math.pi) / 2 * n
    return x, y
def tessera(z, x, y):
    cache = os.path.join('/tmp', 'osm-tiles', str(z), str(x), f'{y}.png')
    if not os.path.exists(cache):
        os.makedirs(os.path.dirname(cache), exist_ok=True)
        req = urllib.request.Request(f'https://tile.openstreetmap.org/{z}/{x}/{y}.png', headers={'User-Agent': 'settimana-bambini/1.0 (preparazione cartina)'})
        with urllib.request.urlopen(req) as r, open(cache, 'wb') as f: f.write(r.read())
        time.sleep(0.2)
    return Image.open(cache).convert('RGB')
info = {}
for nome, (s, n, w, e, z) in CARTINE.items():
    x0, y0 = px(n, w, z); x1, y1 = px(s, e, z)
    img = Image.new('RGB', (round(x1 - x0), round(y1 - y0)))
    for tx in range(int(x0 // 256), int(x1 // 256) + 1):
        for ty in range(int(y0 // 256), int(y1 // 256) + 1):
            img.paste(tessera(z, tx, ty), (round(tx * 256 - x0), round(ty * 256 - y0)))
    img.save(os.path.join(ROOT, 'img', 'mappa-eventi', nome + '.webp'), quality=80)
    info[nome] = {'img': f'img/mappa-eventi/{nome}.webp', 'z': z, 'x0': round(x0, 1), 'y0': round(y0, 1), 'w': img.width, 'h': img.height}
    print(nome, img.size)
with open(os.path.join(ROOT, 'mappa-eventi.js'), 'w') as f:
    f.write('/* Generato da scripts/mappa-base.py. Cartine di fondo della mappa degli eventi (© OpenStreetMap). */\nconst MAPPA = ' + json.dumps(info) + ';\n')
