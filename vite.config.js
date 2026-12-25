import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'
import svgLoader from 'vite-svg-loader'
import path from 'node:path'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const port = Number(env.VITE_PORT || env.npm_config_port || 80)
  const buildVersion = Date.now().toString()

  return {
    // 开发和生产统一使用同一个公共路径，避免环境切换后路由不一致。
    base: '/feedbackSystem/',
    plugins: [
      vue(),
      svgLoader(),
      {
        name: 'emit-build-version',
        generateBundle() {
          this.emitFile({
            type: 'asset',
            fileName: 'version.json',
            source: JSON.stringify({ version: buildVersion })
          })
        }
      }
    ],
    define: {
      __APP_BUILD_VERSION__: JSON.stringify(buildVersion)
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, 'src')
      },
      extensions: ['.mjs', '.js', '.ts', '.jsx', '.tsx', '.json', '.vue']
    },
    css: {
      preprocessorOptions: {
        scss: {
          additionalData: ''
        }
      }
    },
    server: {
      host: '0.0.0.0',
      port,
      open: true,
      proxy: {
        [env.VITE_APP_BASE_API || '/dev-api']: {
          target: 'http://120.77.217.216:8080',  // 正式
         // target: `http://192.168.50.27:8080`, // 测试
         // target: `http://192.168.50.24:8080`, // 开发
          changeOrigin: true,
          rewrite: (requestPath) => requestPath.replace(new RegExp(`^${env.VITE_APP_BASE_API || '/dev-api'}`), '')
        }
      }
    },
    build: {
      outDir: 'feedbackSystem',
      assetsDir: 'static',
      sourcemap: false,
      rollupOptions: {
        input: path.resolve(__dirname, 'index.html')
      }
    }
  }
})
