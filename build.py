from pathlib import Path
import hashlib,json,base64,re,shutil,zipfile
root=Path(__file__).resolve().parent
page=(root/'calculator-page.html').read_text()
scripts={'STYLE':'calculator-style.css','MODEL':'calculator-model.js','CHART':'calculator-chart.js','CONTROLS':'calculator-controls.js','BILLS':'calculator-bills.js','INCOME':'calculator-income.js','COSTS':'calculator-costs.js','COST_CONTROLS':'calculator-cost-controls.js','PAYMENT_CONTROLS':'calculator-payment-controls.js','VISUALS':'calculator-visuals.js','SHARE':'calculator-share.js','EXPORT':'calculator-export.js','QUICK_MODEL':'calculator-quick-model.js','QUICK_DETAILS':'calculator-quick-details.js','QUICKSTART':'calculator-quickstart.js','PWA':'calculator-pwa.js','APP':'calculator-app.js','OFFLINE':'calculator-offline.js'}
scripts.update({'PAYDAY':'calculator-payday.js','PAYDAY_VIEW':'calculator-payday-view.js'})
for token,path in scripts.items():page=page.replace('/*__'+token+'__*/',(root/path).read_text())
config=json.loads((root/'public-config.json').read_text())
page=page.replace('/*__CONFIG__*/','const PlannerConfig='+json.dumps(config,ensure_ascii=False)+';')
assert '/*__' not in page
hashes=["'sha256-"+base64.b64encode(hashlib.sha256(script.encode()).digest()).decode()+"'" for script in re.findall(r'<script>(.*?)</script>',page,re.S)]
page=page.replace("script-src 'self' 'unsafe-inline'",'script-src '+' '.join(hashes))
out=root/'dist';out.mkdir(exist_ok=True)
(out/'index.html').write_text(page)
offline=page.replace('<link rel="manifest" href="./manifest.webmanifest">','')
(out/'offline.html').write_text(offline)
with zipfile.ZipFile(out/'offline.zip','w',compression=zipfile.ZIP_DEFLATED) as bundle:
 entry=zipfile.ZipInfo('savings-goal-calculator.html',(1980,1,1,0,0,0));entry.compress_type=zipfile.ZIP_DEFLATED
 bundle.writestr(entry,offline.encode())
version=hashlib.sha256((page+(root/'sw.js').read_text()).encode()).hexdigest()[:12]
(out/'sw.js').write_text((root/'sw.js').read_text().replace('__CACHE_VERSION__',version))
assets=root/'assets'
for name in ('icon.svg','icon-192.png','icon-512.png','apple-touch-icon.png','og-image.png'):
 shutil.copyfile(assets/name,out/name)
manifest={'id':'./','name':'存款目標計算器','short_name':'存款目標','description':'每月要儲幾多？數字只存本機、毋須登入、離線可用。','lang':'zh-Hant-HK','categories':['finance','utilities'],'start_url':'./','scope':'./','display':'standalone','background_color':'#f7f4ee','theme_color':'#f7f4ee','icons':[{'src':'./icon.svg','sizes':'any','type':'image/svg+xml','purpose':'any'},{'src':'./icon-192.png','sizes':'192x192','type':'image/png','purpose':'any'},{'src':'./icon-512.png','sizes':'512x512','type':'image/png','purpose':'any'},{'src':'./icon-512.png','sizes':'512x512','type':'image/png','purpose':'maskable'}]}
(out/'manifest.webmanifest').write_text(json.dumps(manifest,ensure_ascii=False))
(out/'_headers').write_text('/*\n  Referrer-Policy: no-referrer\n  X-Content-Type-Options: nosniff\n  Permissions-Policy: camera=(), microphone=(), geolocation=()\n/sw.js\n  Cache-Control: no-cache\n/og-image.png\n  Cache-Control: public, max-age=86400\n')
print('Built self-contained web and offline pages; cache version '+version)
