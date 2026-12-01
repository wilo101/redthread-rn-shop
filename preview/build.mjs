import {build} from 'esbuild';
import fs from 'fs';
fs.mkdirSync('preview/out', {recursive: true});
await build({
  entryPoints: ['preview/entry.tsx'], bundle: true, outfile: 'preview/out/app.js', platform: 'browser',
  alias: {'react-native': 'react-native-web'},
  loader: {'.png': 'dataurl', '.jpg': 'dataurl', '.ttf': 'dataurl'},
  define: {'process.env.NODE_ENV': '"production"', __DEV__: 'false', global: 'window'},
  resolveExtensions: ['.web.tsx', '.web.ts', '.tsx', '.ts', '.web.js', '.js'], logLevel: 'error',
});
const font = n => 'data:font/ttf;base64,' + fs.readFileSync(`assets/fonts/${n}.ttf`).toString('base64');
const faces = ['Syne_700Bold', 'Syne_800ExtraBold', 'Archivo_400', 'Archivo_500', 'Archivo_600', 'Archivo_700'].map(n => `@font-face{font-family:'${n}';src:url(${font(n)})}`).join('');
fs.writeFileSync('preview/out/index.html', `<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><style>${faces}html,body{margin:0;background:#FFF6E8;height:100%}#root{width:100vw;height:100vh}</style><div id=root></div><script src=app.js></script>`);
