import { defineConfig } from 'vite';
import monkey from 'vite-plugin-monkey';

export default defineConfig({
  plugins: [
    monkey({
      entry: 'src/main.js',
      userscript: {
        name: '齐大教务助手',
        namespace: 'https://greasyfork.org/users/737539',
        version: '2.6.0',
        description: '集成抢课功能与教学评估功能，一体化教务助手',
        author: '忘忧',
        icon: 'https://xyh.qqhru.edu.cn/favicon.ico',
        license: 'MIT',
        match: [
          'http://111.43.36.164/*',
          'http://172.20.139.153:7700/*',
          'https://172-20-139-153-7700.webvpn.qqhru.edu.cn/*',
        ],
        grant: [
          'GM_getValue',
          'GM_setValue',
          'GM_deleteValue',
          'GM_notification',
        ],
        updateURL: 'https://greasyfork.org/scripts/users/737539/齐大教务助手.meta.js',
        downloadURL: 'https://greasyfork.org/scripts/users/737539/齐大教务助手.user.js',
      },
      build: {
        // 构建产物与原脚本兼容
        fileName: '齐大教务助手.user.js',
      },
    }),
  ],
});
