import { build } from 'esbuild';
import {fileURLToPath} from 'node:url';
import {dirname} from 'node:path';
const root=dirname(fileURLToPath(import.meta.url));
await build({absWorkingDir:root,entryPoints:['src/main.tsx'],bundle:true,outfile:'assets/game.js',format:'iife',platform:'browser',target:['es2020'],minify:true,legalComments:'eof',loader:{'.svg':'dataurl'},define:{'process.env.NODE_ENV':'"production"'}});
