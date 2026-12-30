// icons/icon.svg dosyasından PNG simgeleri üretir (Playwright gerekir).
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const dir = path.join(__dirname, '../icons'), src = fs.readFileSync(path.join(dir, 'icon.svg'), 'utf8');
(async () => {
  const b = await chromium.launch();
  for (const [name, size, mask] of [['icon-192', 192], ['icon-512', 512], ['maskable-512', 512, true]]) {
    const p = await b.newPage({ viewport: { width: size, height: size } });
    await p.setContent(`<body style="margin:0;background:${mask ? '#0b0e22' : 'transparent'}">${src.replace('<svg ', `<svg style="display:block;width:${size}px;height:${size}px;${mask ? 'transform:scale(.78)' : ''}" `)}`);
    await p.screenshot({ path: path.join(dir, name + '.png'), omitBackground: !mask });
  }
  await b.close();
})();
