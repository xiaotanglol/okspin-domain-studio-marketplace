import { createApp } from 'vue';
import { HdAd } from '@/util/HdAd.js';
import setRem from '@/util/rem.js';
import languages from '@/../lan.json';
import { Popup, Icon, Field, Button, Loading } from 'vant';
import 'vant/lib/index.css';
import App from './App.vue';
import '@/assets/css/common.scss';

const params = new URLSearchParams(location.hash.replace(/^#\??/, ''));
const build = process.env.BUILD_CONFIG;
const language = params.get('lan') || build.lan || 'en';
window.$lan = languages[language] || languages[language.split('-')[0]] || languages.en;
document.documentElement.lang = language;
setRem();
const app = createApp(App).use(Popup).use(Icon).use(Field).use(Button).use(Loading);
app.config.globalProperties.$build = { ...build, lan: language, isExa: params.has('exa') ? params.get('exa') === '1' : !!build.isExa };
app.config.globalProperties.$method = new Proxy(window.HdAd, {
  get(target, key) {
    // The shared support form awaits this promise even for a local example.
    if (key === 'requestParams') return Promise.resolve({});
    if (key === 'clickReward') return reward => {
      if (reward?.__domainStudioSample) {
        window.dispatchEvent(new CustomEvent('domain-studio-sample-claim'));
        return;
      }
      return target.clickReward(reward);
    };
    const value = Reflect.get(target, key, target);
    return typeof value === 'function' ? value.bind(target) : value;
  }
});
app.config.globalProperties.$sdk = window.HdSDK;
window.addEventListener('unhandledrejection', event => {
  // Keep support preview errors separate from SDK startup errors.
  event.preventDefault();
  const support = ['feedback', 'chat'].includes(params.get('page'));
  const message = support ? '客服示例会话加载失败，请重新打开预览。' : String(event.reason?.message || 'core 接口请求失败');
  console.error(message);
  parent.postMessage({type:'domain-studio-core',status:support?'service-error':'failed',message}, '*');
});
app.config.errorHandler = error => {
  console.error(error);
  parent.postMessage({type:'domain-studio-core',status:'failed',message:String(error?.message || error)}, '*');
};
app.mount('#app');
