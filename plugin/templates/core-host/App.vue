<template>
  <main @mousedown.capture="keepSubmitTarget" @click.capture="keepSubmitTarget" class="domain-studio-host" :data-sdk-state="sdkState" :data-page="page">
    <small v-if="samplePrizes&&!indexPage" class="host-sample-label">{{ eyewear?'Dữ liệu mẫu · Chỉ xem trước':language.startsWith('pt')?'Dados de exemplo · somente prévia':'Sample data · preview only' }}</small>
    <p v-if="sampleNotice" class="host-sample-notice" role="status">{{ sampleNotice }}</p>
    <p v-if="sdkError" class="host-error" role="alert">{{ sdkError }}</p>
    <Feedback v-if="sdkState === 'ready' && (page === 'feedback' || page === 'chat')" ref="support" @onFeedbackSubmitSuccess="openChat" />
    <Option v-if="sdkState === 'ready'" ref="domain" :is-exa="isExa" :language="language"
      :show-icon="showIcon" :index-page="indexPage" :pop-type="popType" :wlist="wlist"
      :prizes-loading="prizesLoading" :prizes-error="prizesError"
      @icon-type="handleIcon" @close="closeTip" @close-list="back_game" @reload-prizes="refreshPrizes" />
  </main>
</template>

<script setup>
import { computed, getCurrentInstance, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import Feedback from '@/components/option/Feedback.vue';
import { HdAd } from '@/util/HdAd.js';
import Home from '@/mixins/home.js';
import Option from '@/components/option';

const { proxy } = getCurrentInstance();
const { indexPage, popType, wlist, iconType, getMyRewards, back_game, openModel, deleteCloseModel } = Home();
const params = new URLSearchParams(location.hash.replace(/^#\??/, ''));
const page = params.get('page') || 'entry';
const samplePrizes = page !== 'prizes' || params.get('sample') !== '0';
const sampleNotice = ref('');
function onSampleClaim(){sampleNotice.value=coupon?(pt?'Prévia: nenhum cupom foi usado.':'Preview only: no coupon was used.'):eyewear?'Đây là bản xem trước. Chưa có giao dịch nào được thực hiện.':language.startsWith('pt')?'Exemplo: nenhuma recompensa foi resgatada.':'Preview only: no reward was claimed.';}
window.addEventListener('domain-studio-sample-claim',onSampleClaim);
const language = params.get('lan') || proxy.$build.lan || 'en';
const isExa = params.has('exa') ? params.get('exa') === '1' : !!proxy.$build.isExa;
const showIcon = computed(() => params.has('hidePrizes') || proxy.$build.isRTB ? [1, 2] : [0, 1, 2]);
const support = ref(), domain = ref(), sdkState = ref('loading'), sdkError = ref('');
const prizesLoading = ref(false), prizesError = ref('');
let disposed = false, initialRuleObserver, initialRuleTimer;

function notify(status, message = '') {
  // No Campaign, email, SDK parameters or other business data leave the frame.
  parent.postMessage({ type: 'domain-studio-core', status, page, message }, '*');
}
// Isolated iframe only. Never send preview email, contents, or ratings to the SDK.
const pt = language.startsWith('pt');
// This fixture belongs only to Talvexaes. Submitted feedback remains simulated here.
const eyewear = proxy.$build.DomainUI === 'talvexaes' && language.startsWith('vi');
const audio = proxy.$build.DomainUI === 'playbebop';
const coupon = audio && isExa;
const question = coupon ? (pt ? 'Como uso meu cupom?' : 'How do I use my coupon?') : eyewear ? (isExa ? 'Khi nào tôi nhận được mã?' : 'Vì sao tôi chưa nhận được quà?') : pt ? 'Como posso resgatar meu prêmio?' : 'How do I claim my prize?';
const reply = coupon ? (pt ? 'Em Meus cupons, toque em Usar cupom.' : 'Open My coupons and tap Use coupon.') : eyewear
  ? (isExa ? 'Kiểm tra tài khoản và hạn giao mã. Khi nhận được mã, hãy làm theo hướng dẫn trên phiếu.'
           : 'Hãy mở mục Giải thưởng của tôi để xem thông tin và thời hạn nhận quà.')
  : pt ? 'Abra a lista de prêmios e selecione Resgatar.' : 'Open your prize list and select Get.';
function installSampleSupport() {
  HdAd.faq = async () => audio || eyewear ? '' : '<h3>' + question + '</h3><p>' + reply + '</p>';
  HdAd.customer = async (_email, _request, _round, qas) => {
    await new Promise(resolve => setTimeout(resolve, 320));
    const rating = qas?.length && qas.every(item => item.a);
    if (rating) return {data: ''};
    return {data: qas?.length > 1
      ? (coupon ? reply : eyewear ? 'Hãy kiểm tra thời hạn và làm theo hướng dẫn trên trang chi tiết.' : pt ? 'Verifique o prazo e siga as instruções na página do prêmio.' : 'Check the deadline and follow the instructions on the prize page.')
      : reply};
  };
}
// The public mobile form moves on blur. Keep the desktop pointer over
// Submit until its native click handler runs, without triggering it twice.
function keepSubmitTarget(event) {
  const field = document.activeElement;
  if (event.button === 0 && field?.matches('input, textarea') &&
      event.target.matches('div') && event.target.textContent.trim() === window.$lan.feedback?.submit &&
      event.target.parentElement?.contains(field)) {
    // The nested Option form also needs to release its input while Modal is mounted.
    if (event.type === 'mousedown') event.preventDefault();
    else field.blur();
  }
}
function openChat(content) {
  if (!domain.value?.openChat) throw new Error('当前域名未接入公共 AI Chat');
  // Let the public form process blur before its Modal ref unmounts.
  if (document.activeElement?.matches('input, textarea')) document.activeElement.blur();
  domain.value.openChat(content);
}
function closeTip() { deleteCloseModel('popType'); }
async function refreshPrizes() {
  prizesLoading.value = true;
  prizesError.value = '';
  try {
    if(samplePrizes){const pt=language.startsWith('pt'),brand=proxy.$build.DomainUI;const names=pt?['Caixa de som','Fones de ouvido','Headset']:['Speaker','Headphones','Headset'];const source=brand==='playbebop'?['speaker','headphones','headset'].map((name,i)=>({title:names[i],img:`/src/domain-ui/${brand}/assets/${name}.webp`})):(proxy.$method.meta?.rms||[]).slice(0,3);wlist.value=source.map((item,i)=>({id:`studio-sample-${i}`,title:item.title||`Sample prize ${i+1}`,img:item.img,__domainStudioSample:true}));return;}
    await proxy.$method.ready();
    if (disposed) return;
    getMyRewards();
    if (!Array.isArray(wlist.value)) throw new Error('SDK getMyRewards must return an array');
  } catch (error) {
    wlist.value = [];
    prizesError.value = String(error.message || error);
  } finally { prizesLoading.value = false; }
}
async function handleIcon(type, callback) {
  if (type !== 1) return iconType(type, callback);
  // Home owns the list and its return stack, just as in a regular play template.
  if (indexPage.value) openModel('indexPage', false);
  await refreshPrizes();
}
function refreshVisiblePrizes() { if (!indexPage.value) void refreshPrizes(); }

function dismissSeparateStartupRule() {
  // The core SDK can mount its startup rule in a separate app outside #app.
  // Enter the selected preview state through that dialog's real close button.
  // Never remove arbitrary DOM or alter the SDK's meta/storage/records.
  const dismiss = () => {
    for (const root of document.body.children) {
      if (root.id === 'app' || root.tagName !== 'DIV') continue;
      const dialog = root.querySelector('[role="dialog"]');
      const close = dialog?.querySelector('button[aria-label]');
      if (close) { close.click(); initialRuleObserver?.disconnect(); clearTimeout(initialRuleTimer); return true; }
    }
    return false;
  };
  if (!dismiss()) {
    initialRuleObserver = new MutationObserver(dismiss);
    initialRuleObserver.observe(document.body, {childList:true,subtree:true});
    initialRuleTimer = setTimeout(() => initialRuleObserver?.disconnect(), 2000);
  }
}

watch(domain, async component => {
  if (!component || disposed) return;
  await nextTick();
  if (page === 'prizes') await handleIcon(1);
  else if (page === 'rules') iconType(2);
  else if (page === 'noTimes') openModel('popType', 1);
  else if (page === 'noPrize') openModel('popType', 2);
  else if (page === 'chat') {
    openChat({email:'preview@example.com',requestContent:question,qas:[{q:question,a:reply}]});
  } else if (page === 'feedback') {
    if (domain.value?.openFeedback) domain.value.openFeedback();
    else support.value.show();
  }
  notify('ready');
}, {flush:'post'});

onMounted(async () => {
  try {
    await proxy.$method.ready();
    if (disposed) return;
    // Support can also be opened from the entry icons after closing the SDK prize list.
    installSampleSupport();
    if (proxy.$method.meta?.ipr) dismissSeparateStartupRule();
    sdkState.value = 'ready';
    window.addEventListener('focus', refreshVisiblePrizes);
  } catch (error) {
    sdkState.value = 'failed';
    sdkError.value = String(error.message || error);
    notify('failed', sdkError.value);
  }
});
onBeforeUnmount(() => { disposed = true; window.removeEventListener('domain-studio-sample-claim',onSampleClaim); initialRuleObserver?.disconnect(); clearTimeout(initialRuleTimer); window.removeEventListener('focus', refreshVisiblePrizes); });
</script>

<style>
html, body, #app, .domain-studio-host { width: 100%; min-height: 100%; margin: 0; }
html, body, #app { height: 100%; }
.domain-studio-host { position: relative; height: 100dvh; overflow: hidden; background: #fff; }
.host-sample-label{position:fixed;bottom:.8rem;left:1rem;z-index:100;color:#865214;background:#fff1d4;padding:.4rem;font:1rem Arial,sans-serif}.host-sample-notice{position:fixed;bottom:3rem;left:2rem;right:2rem;z-index:200;background:#fff1d4;color:#865214;padding:1rem;font:1.2rem/1.5 Arial,sans-serif;border-radius:.5rem}.host-error { padding: 2rem; font: 1.4rem/1.6 Arial, sans-serif; color: #a43737; white-space: pre-wrap; }
</style>
