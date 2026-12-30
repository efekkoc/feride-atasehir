// node src/tek-dosya.js  ->  ../feride.html (her şey içinde, tek dosya)
const fs = require('fs'), path = require('path'), k = path.join(__dirname, '..');
const oku = (f) => fs.readFileSync(path.join(k, f), 'utf8'), b64 = (f) => fs.readFileSync(path.join(k, f)).toString('base64');
const js = (f) => '<script>' + oku(f).replace(/<\/script/gi, '<\\/script') + '</script>';
const css = oku('stil.css').replace(/url\((assets\/[^)]+\.woff2)\)/g, (_, f) => `url(data:font/woff2;base64,${b64(f)})`);
let h = oku('index.html');
const d = (a, b) => { if (!h.includes(a)) throw new Error('bulunamadı: ' + a); h = h.replace(a, () => b); };
d('<link rel="stylesheet" href="stil.css">', `<style>${css}</style>`);
d('href="assets/ikon.svg"', `href="data:image/svg+xml;base64,${b64('assets/ikon.svg')}"`);
d('<script src="site.js"></script>', js('site.js'));
d('<script src="assets/sahne.js" defer></script>', js('assets/sahne.js'));
h = h.replace(/src="(assets\/[^"]+\.webp)"/g, (_, f) => `src="data:image/webp;base64,${b64(f)}"`);
h = h.replace(/<link rel="preload"[^>]*>\n/, '').replace(/<meta property="og:image"[^>]*>\n/, '');
fs.writeFileSync(path.join(k, '..', 'feride.html'), h);

// claude.ai'de paylaşılan sürüm: ../feride-paylas.html
d('width=device-width,initial-scale=1,viewport-fit=cover', 'width=device-width,initial-scale=1');
d('</title>', '</title>\n<meta name="claude:search" content="Ataşehir\'deki canlı müzikli meyhane Feride için tanıtım sitesi. Kaydırdıkça kadife perdeli 3D bir sahnede gezilir; haftalık program, yılbaşı gecesi, meze tabakları, adres ve WhatsApp rezervasyon formu vardır. Koyu kırmızı gazino havasında restoran web sitesi.">');
const geri = String.raw`<script type="module">const h=self.claude?.hot,$=i=>document.getElementById(i),v=e=>/checkbox|radio/.test(e.type)?e.checked:e.value,was={},t={},L=new Promise(r=>addEventListener('DOMContentLoaded',r)).then(()=>document.querySelectorAll('input,textarea,select').forEach(e=>{if(/^[cr]|-o/.test(e.type)||!/[^a-z](file|select-m.*|pass(wd|words?|code|phrase|port)?|pwd|[a-z]*(secret|token)|(api|private)[\W_]*keys?|cc(n.*)?|(credit|debit)?card(n.*)?|cv[vc]|security[\W_]*(code|num.*)|ssn|iban|pin(code)?|t?otp|(account|routing)[\W_]*n(um(ber)?|o)|one-time)[^a-z]/i.test(['',e.type,e.id,e.name,e.autocomplete,e.ariaLabel,e.placeholder,e.labels?.[0]?.textContent,''].join().replace(/[A-Z]+/g,c=>' '+c)))was[e.id]=v(e)}));let n=0;for(const x of['keydown','pointerdown'])addEventListener(x,e=>e.isTrusted&&(n=0),true);addEventListener('input',e=>{t[e.target.id]=1;h?.snapshot(()=>({_:Object.keys(t).filter(i=>i in was&&$(i)).map(i=>[i,was[i],v($(i))]),n:n+1}))},true);h?.ready(async d=>{await L;if((n=d.n|0)<9)d._?.forEach(([i,a,b])=>{const e=$(i),c=e&&v(e);if(e&&was[i]===a&&c!==b)if(b===!!b)e.click();else if(e.value=b,e.value!==b)e.value=c;else for(const x of['input','change'])e.dispatchEvent(new Event(x,{bubbles:true}))})})</script>`;
d('</body></html>', geri + '\n</body></html>');
fs.writeFileSync(path.join(k, '..', 'feride-paylas.html'), h);
