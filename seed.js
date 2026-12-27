const db = require('./db');

const animals = { Cat: 'Felis catus', Tiger: 'Panthera tigris', Lion: 'Panthera leo' };

async function getImages(name) {
  const params = new URLSearchParams({
    action: 'query', format: 'json',
    generator: 'search', gsrnamespace: '6', gsrlimit: '10',
    gsrsearch: `intitle:"${name}" filetype:bitmap`,
    prop: 'imageinfo', iiprop: 'url', iiurlwidth: '500'
  });
  const res = await fetch(`https://commons.wikimedia.org/w/api.php?${params}`, {
    headers: { 'User-Agent': 'EbroGallery/1.0 (student project)' }
  });
  if (!res.ok) throw new Error(`Wikimedia error ${res.status}`);
  const data = await res.json();
  return Object.values(data.query?.pages || {}).map(p => p.imageinfo[0].thumburl);
}

async function seed() {
  const rows = [];
  for (const [category, name] of Object.entries(animals)) {
    const urls = await getImages(name);
    if (!urls.length) throw new Error(`No images for ${category}`);
    urls.forEach((url, i) => rows.push([`${category} ${i + 1}`, category, url]));
  }
  // ለ Hero እና About ክፍሎች
  const find = title => rows.find(r => r[0] === title)[2];
  rows.push(['gallery', 'Site', find('Lion 1')], ['album', 'Site', find('Tiger 1')]);

  await db.query('TRUNCATE TABLE gallery_images');
  await db.query('INSERT INTO gallery_images (title, category, image_url) VALUES ?', [rows]);
  console.log(`${rows.length} rows inserted`);
}

seed().catch(console.error).finally(() => db.end());