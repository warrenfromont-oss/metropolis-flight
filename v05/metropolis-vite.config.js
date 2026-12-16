import {defineConfig} from 'vite';
import {resolve} from 'node:path';
export default defineConfig({base:'./',publicDir:false,define:{__CAPTURE__:false,__EDGE__:false},build:{target:'es2022',outDir:'metropolis-dist',emptyOutDir:true,rollupOptions:{input:resolve('metropolis-preview.html')}}});