# يرفع ملفات الإصدار على GitHub Release باستخدام curl (التوكن من مدير بيانات الاعتماد، ما بيتطبعش)
import subprocess, json, urllib.request, urllib.parse, sys, os
cred = subprocess.run(['git', 'credential', 'fill'], input='protocol=https\nhost=github.com\n\n', capture_output=True, text=True).stdout
tok = dict(l.split('=', 1) for l in cred.splitlines() if '=' in l)['password']
H = {'Authorization': 'Bearer ' + tok, 'Accept': 'application/vnd.github+json', 'User-Agent': 'kitchu'}
rel = json.loads(urllib.request.urlopen(urllib.request.Request('https://api.github.com/repos/mbahgat/Kitchu/releases/tags/v1.1.0', headers=H)).read())
have = {a['name'] for a in rel['assets']}
up = rel['upload_url'].split('{')[0]
files = [('Kitchu-1.1.0.apk', 'application/vnd.android.package-archive'), ('Kitchu-User-Guide-AR.pdf', 'application/pdf'), ('Kitchu-User-Guide-EN.pdf', 'application/pdf'), ('Sample-Kitchen-Loft.dkd.json', 'application/json'), ('Kitchu-Setup-1.1.0.exe', 'application/octet-stream')]
for f, ct in files:
    if f in have: print('skip', f, flush=True); continue
    path = os.path.join('assets-tmp', 'release-assets', f)
    r = subprocess.run(['curl', '-sS', '-o', 'NUL', '-w', '%{http_code} %{speed_upload}', '--max-time', '3000', '-X', 'POST', '-H', 'Authorization: Bearer ' + tok, '-H', 'Content-Type: ' + ct, '--data-binary', '@' + path, up + '?name=' + urllib.parse.quote(f)], capture_output=True, text=True)
    print('asset', f, r.stdout.strip(), r.stderr.strip()[:200].replace(tok, '***'), flush=True)
print('finished', flush=True)
