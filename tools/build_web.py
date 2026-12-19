"""index.html(Claude 버전)에서 웹 버전(site/)을 만든다. 화면과 기능 코드는 index.html 하나만 고치면 된다."""
import pathlib, re, shutil, sys
root = pathlib.Path(__file__).resolve().parent.parent
src = (root / 'index.html').read_text(encoding='utf-8')
out = root / 'site'

def one(s, a, b):
    n = s.count(a)
    if n != 1:
        sys.exit(f'build_web: expected 1 match, got {n}: {a[:60]}')
    return s.replace(a, b)

V = '10.14.1'
html = one(src, "const HOST='artifact';", "const HOST='web';")
html = re.sub(r'<meta name="claude:search"[^>]*>\n?', '', html)
html = one(html, '<meta name="viewport" content="width=device-width,initial-scale=1">',
    '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\n'
    '<link rel="manifest" href="manifest.webmanifest">\n'
    '<link rel="icon" href="icon-192.png">\n'
    '<link rel="apple-touch-icon" href="apple-touch-icon.png">\n'
    '<meta name="apple-mobile-web-app-capable" content="yes">\n'
    '<meta name="mobile-web-app-capable" content="yes">\n'
    '<meta name="apple-mobile-web-app-title" content="40일">\n'
    '<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">')
sdk = ''.join(f'<script src="https://www.gstatic.com/firebasejs/{V}/firebase-{m}-compat.js" crossorigin="anonymous"></script>\n' for m in ('app', 'auth', 'firestore'))
html = one(html, '\n<script>\n', '\n' + sdk + '<script src="fb.js"></script>\n<script>\n')

if out.exists():
    shutil.rmtree(out)
out.mkdir()
(out / 'index.html').write_text(html, encoding='utf-8')
for f in (root / 'web').iterdir():
    shutil.copy(f, out / f.name)
import html as _h
sp = out / 'setup.html'
sp.write_text(sp.read_text(encoding='utf-8').replace('__RULES__', _h.escape((root / 'firestore.rules').read_text(encoding='utf-8'))), encoding='utf-8')
(out / '.nojekyll').write_text('')
print('built', out)
