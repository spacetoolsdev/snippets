import { defineConfig } from 'vite';
import tailwindcss from '@tailwindcss/vite';
import { resolve, basename } from 'path';
import { exec } from 'child_process';

const watchAndBuildPages = () => {
  return {
    name: 'watch-and-build-pages',
    configureServer(server) {
      server.watcher.add([
        resolve(__dirname, 'src/pages'),
        resolve(__dirname, 'src/locales'),
        resolve(__dirname, 'src/components')
      ]);

      server.watcher.on('all', (eventName, file) => {
        if (!['add', 'change', 'unlink'].includes(eventName)) return;

        const filePath = file.replace(/\\/g, '/');
        
        if (
          filePath.includes('/src/pages/') || 
          filePath.includes('/src/locales/') || 
          filePath.includes('/src/components/')
        ) {
          console.log(`\n🔄 Refazendo tradução (${eventName}): ${basename(file)}`);
          
          exec('node src/scripts/build-pages.js', (err) => { 
            if (err) {
              console.error(`❌ Erro no build-pages: ${err}`);
              return;
            }
            console.log(`✅ Páginas traduzidas com sucesso!`);
            server.ws.send({ type: 'full-reload', path: '*' });
          });
        }
      });
    }
  }
}

export default defineConfig({
  appType: 'mpa',
  plugins: [
    tailwindcss(),
    watchAndBuildPages()
  ],
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        portuguese: resolve(__dirname, 'pt/index.html'),
        app: resolve(__dirname, 'app/index.html')
      }
    }
  }
});