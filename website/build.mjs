// Turns ../game into one file, ../build/index.html, with friends connecting straight to each other.
import {build} from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const web=path.dirname(fileURLToPath(import.meta.url)),root=path.dirname(web),game=path.join(root,'game'),src=path.join(web,'src'),out=path.join(root,'build');
const read=(...p)=>fs.readFileSync(path.join(...p),'utf8');
const swap=(text,from,to)=>{if(text.split(from).length!==2)throw new Error('The build expected to find this exactly once: '+from.slice(0,70));return text.replace(from,()=>to)};

// a working copy, with the website's networking and its own start screen text
fs.rmSync(src,{recursive:true,force:true});fs.cpSync(game,src,{recursive:true});fs.copyFileSync(path.join(web,'web.js'),path.join(src,'web.js'));
let js=read(game,'game.js');
const solo="'Solo mode here. Friends need to be signed in to Claude and invited to this page.'",solo2="'Solo mode. This browser can’t do multiplayer.'";
js=swap(js,"Invite friends to this page, then everyone uses the same city code.'","Send friends the link to this page, then everyone types the same city code.'");
js=js.replaceAll(solo,()=>solo2);
fs.writeFileSync(path.join(src,'game.js'),js);fs.writeFileSync(path.join(src,'main.js'),"import './web.js';\nimport './game.js';\n");
const r=await build({entryPoints:[path.join(src,'main.js')],bundle:true,minify:true,format:'esm',target:'es2022',legalComments:'none',write:false,logLevel:'error'});
const code=r.outputFiles[0].text.replaceAll('</script','<\\/script');

// fonts go inside the file too, so it needs nothing else
const font=(name,id)=>`@font-face{font-family:'${name}';font-display:swap;src:url(data:font/woff2;base64,${fs.readFileSync(path.join(web,'node_modules','@fontsource',id,'files',id+'-latin-400-normal.woff2')).toString('base64')}) format('woff2')}`;
let h=read(game,'index.html');
h=swap(h,'<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Chango&family=Lilita+One&display=swap">',`<style>${font('Chango','chango')}${font('Lilita One','lilita-one')}</style>`);
h=h.replace(/<script type="importmap">.*?<\/script>/s,'').replace(/<meta name="claude:search"[^>]*>/,'');
h=swap(h,'<div class="share"><claude-share></claude-share><claude-people></claude-people></div>','');
h=swap(h,'<script type="module" src="./game.js"></script>',`<script type="module">${code}</script>`);
if(!/^<!doctype/i.test(h))h='<!doctype html>\n'+h;
fs.mkdirSync(out,{recursive:true});fs.writeFileSync(path.join(out,'index.html'),h);fs.rmSync(src,{recursive:true,force:true});
console.log(`Done: build/index.html (${Math.round(h.length/1024)} KB)`);
