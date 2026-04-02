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
        app: resolve(__dirname, 'app/index.html'),
        
        main: resolve(__dirname, 'index.html'),
        about: resolve(__dirname, 'about/index.html'),
        features: resolve(__dirname, 'features/index.html'),
        insights: resolve(__dirname, 'insights/index.html'),
        privacy: resolve(__dirname, 'privacy/index.html'),
        terms: resolve(__dirname, 'terms/index.html'),
        not_found: resolve(__dirname, '404/index.html'),
        
        pt_main: resolve(__dirname, 'pt/index.html'),
        pt_about: resolve(__dirname, 'pt/informacoes/index.html'),
        pt_features: resolve(__dirname, 'pt/funcionalidades/index.html'),
        pt_insights: resolve(__dirname, 'pt/insights/index.html'),
        pt_privacy: resolve(__dirname, 'pt/privacidade/index.html'),
        pt_terms: resolve(__dirname, 'pt/termos/index.html'),
        pt_not_found: resolve(__dirname, 'pt/404/index.html'),
      }
    }
  }
});