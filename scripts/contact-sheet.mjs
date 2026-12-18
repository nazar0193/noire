import sharp from 'sharp';
const dir = process.argv[2], out = process.argv[3];
const names = ['silence','after-hours','velvet-smoke','white-amber','midnight-fig','the-last-light','black-orchid','stillness'];
const tiles = await Promise.all(names.map(n => sharp(`${dir}/${n}-card.webp`).resize(225,300).toBuffer()));
await sharp({ create: { width: 900, height: 600, channels: 3, background: '#222' } })
  .composite(tiles.map((b,i)=>({ input:b, left:(i%4)*225, top:Math.floor(i/4)*300 }))).jpeg({quality:80}).toFile(out);
