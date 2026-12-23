// Photos with credits, fetched in batches and cached for 7 days. No photo is used twice.
const Photos = (() => {
  const TITLES = `Palak paneer|Chana masala|Pilaf|Aloo gobi|Fried rice|Mapo tofu|Jiaozi|Makizushi|Ramen|Teriyaki|
Kimchi fried rice|Bibimbap|Japchae|Dal|Paneer bhurji|Korma|Mattar paneer|Baingan bharta|Vegetable biryani|Chicken curry|
Biryani|Butter chicken|Chicken tikka|Yangzhou fried rice|Chow mein|Sweet and sour|Kung Pao chicken|Teriyaki chicken|Chicken katsu|Chicken ramen|
Salmon teriyaki|Korean fried chicken|Bulgogi|Dak-bulgogi|Dak-galbi|Gambas al ajillo|Arroz con pollo|Chicken korma|Milkshake|Spring roll|
Chicken spring roll|Katsu sandwich|Corn cheese|Tteokbokki|Ramyeon|Veggie burger|Chicken sandwich|Pizza Margherita|Vegetarian pizza|Barbecue chicken pizza|
French fries|Cheese fries|Nachos|Taco|Chicken taco|Quesadilla|Macaroni and cheese|Khichdi|Dalia (food)|Upma|
Idli|Stir frying|Dim sum|Vegetable soup|Steamed fish|Miso soup|Soba|Donburi|Edamame|Dolsot bibimbap|
Sundubu-jjigae|Japchae-bap|Ragi dosa|Mung bean soup|Dal palak|Sambar (dish)|Espinacas con garbanzos|Bacalao|Patatas bravas|Escalivada`
    .replace(/\n/g, '').split('|');
  const HERO = 'Thali', KEY = 'bloom-photos-v3', WEEK = 6048e5;
  let cache = {};
  try { const s = JSON.parse(localStorage.getItem(KEY)); if (Date.now() - s.time < WEEK) cache = s.map; } catch {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ time: Date.now(), map: cache })); } catch {} };
  const api = async (host, params) => (await (await fetch('https://' + host + '/w/api.php?action=query&format=json&origin=*&' + params)).json()).query || {};
  const INFO = 'prop=imageinfo&iiprop=url|extmetadata&iiurlwidth=960';
  const text = html => { const d = new DOMParser().parseFromString(html || '', 'text/html'); return d.body.textContent.trim(); };
  const toPhoto = page => {
    const i = page?.imageinfo?.[0];
    if (!i || !/\.jpe?g$/i.test(i.url.split('?')[0])) return null;
    const m = i.extmetadata || {};
    return { url: i.thumburl, source: i.descriptionurl, author: text(m.Artist?.value) || 'Unknown author', license: m.LicenseShortName?.value || 'see source page' };
  };
  const titleOf = id => id === 'hero0' ? HERO : TITLES[id - 1];
  const taken = () => new Set(Object.values(cache).map(p => p.url));
  const claim = (id, photo) => { if (photo && !taken().has(photo.url)) cache[id] = photo; };
  async function load(ids) {
    try { await fromArticles(ids); } catch (e) { console.warn('Wikipedia photo lookup failed', e); }
    await fromCommons(ids);
    save();
  }
  async function fromArticles(ids) {
    const q = await api('en.wikipedia.org', 'redirects=1&prop=pageimages&piprop=name&pilimit=50&titles=' + encodeURIComponent(ids.map(titleOf).join('|')));
    const step = (list, t) => (list || []).find(x => x.from === t)?.to || t;
    const files = ids.map(id => {
      const t = step(q.redirects, step(q.normalized, titleOf(id)));
      const name = Object.values(q.pages || {}).find(p => p.title === t)?.pageimage;
      return name ? 'File:' + name.replace(/_/g, ' ') : null;
    });
    const wanted = files.filter(Boolean);
    const info = wanted.length ? await api('en.wikipedia.org', INFO + '&titles=' + encodeURIComponent(wanted.join('|'))) : {};
    ids.forEach((id, n) => claim(id, toPhoto(Object.values(info.pages || {}).find(p => p.title === step(info.normalized, files[n])))));
  }
  // Backup for dishes with no article photo
  async function fromCommons(ids) {
    for (const id of ids.filter(id => !cache[id])) {
      try {
        const c = await api('commons.wikimedia.org', 'generator=search&gsrnamespace=6&gsrlimit=8&' + INFO + '&gsrsearch=' + encodeURIComponent(titleOf(id) + ' filetype:bitmap'));
        const found = Object.values(c.pages || {}).sort((a, b) => a.index - b.index).map(toPhoto).find(p => p && !taken().has(p.url));
        claim(id, found);
      } catch (e) { console.warn('Commons photo lookup failed', e); }
    }
  }
  // Collect requests made in the same moment into one batch
  let queue = [], batch = null, chain = Promise.resolve();
  function get(id) {
    if (cache[id]) return Promise.resolve(cache[id]);
    queue.push(id);
    batch ||= new Promise(done => setTimeout(() => {
      const ids = queue; queue = []; batch = null;
      chain = chain.then(async () => { for (let i = 0; i < ids.length; i += 40) await load(ids.slice(i, i + 40)).catch(() => {}); });
      chain.then(done);
    }, 20));
    return batch.then(() => cache[id]);
  }
  function show(img, id) {
    const recipe = RECIPES.find(r => r.id === id);
    const own = recipe?.image ? Promise.resolve({ url: recipe.image }) : get(id);
    own.then(photo => {
      if (!photo) return;
      const card = img.closest('.card');
      img.decoding = 'async';
      img.onload = () => img.classList.add('loaded');
      img.onerror = () => { img.onerror = null; img.src = photo.url; };
      img.src = card ? photo.url.replace('/960px-', '/500px-') : photo.url;
      if (!card && photo.source) {
        const a = Object.assign(document.createElement('a'), { className: 'credit', href: photo.source, target: '_blank', rel: 'noopener', textContent: 'Photo: ' + photo.author + ' · ' + photo.license });
        (img.closest('.hero') || img.parentElement).append(a);
      }
    });
  }
  return { show, get };
})();
