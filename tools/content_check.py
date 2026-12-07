"""Clinical content check: run before every release (and in CI).

Fails if superseded drug regimens appear anywhere a trainee or the AI tutor can read them,
or if the app's guideline stamp and the tutor's knowledge file disagree.
Add a line to SUPERSEDED whenever a TCCC change replaces something.
"""
import pathlib, re, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
FILES = ['index.html', 'visual.js', 'tutor-server/lib/knowledge.mts']
# term -> why it is superseded. Lines that say a drug WAS the old recommendation are allowed with "pre-2025" or "replaced".
SUPERSEDED = {
    r'moxifloxacin|موكسيفلوكساسين': 'TCCC Change 25-1 (Dec 2025): oral antibiotic is cefadroxil 1 g daily (or cephalexin)',
    r'ertapenem|إرتابينيم|ارتابينيم': 'TCCC Change 25-1 (Dec 2025): parenteral antibiotic is ceftriaxone 2 g daily',
}
ALLOW = re.compile(r'pre-2025|replaced|استبدل', re.I)

def main():
    bad = []
    for f in FILES:
        text = (ROOT / f).read_text(encoding='utf8')
        for n, line in enumerate(text.splitlines(), 1):
            for pat, why in SUPERSEDED.items():
                for m in re.finditer(pat, line, re.I):
                    ctx = line[max(0, m.start() - 160):m.end() + 160]
                    if not ALLOW.search(ctx):
                        bad.append(f'{f}:{n}: "{m.group(0)}" — {why}')
    html = (ROOT / 'index.html').read_text(encoding='utf8')
    know = (ROOT / 'tutor-server/lib/knowledge.mts').read_text(encoding='utf8')
    rev = re.search(r"reviewed:'(\d{4}-\d{2}-\d{2})'", html)
    if not rev:
        bad.append('index.html: GL.reviewed date missing')
    elif rev.group(1) not in know:
        bad.append(f'tutor knowledge not reviewed on the same date as the app ({rev.group(1)})')
    gl = html.split('const GL=')[1].split('};')[0] if 'const GL=' in html else ''
    if not gl:
        bad.append('index.html: guideline source (const GL) missing')
    for change in re.findall(r'Change (\d\d-\d)', gl):
        if f'Change {change}' not in know:
            bad.append(f'tutor knowledge does not mention TCCC Change {change}')
    if bad:
        print('Clinical content check FAILED:\n  ' + '\n  '.join(bad))
        sys.exit(1)
    print(f'Clinical content check passed ({len(FILES)} files, reviewed {rev.group(1)}).')

if __name__ == '__main__':
    main()
