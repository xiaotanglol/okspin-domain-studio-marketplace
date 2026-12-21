"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// src/server/ec-preview.json
var ec_preview_default = {
  icon: "https://preview.invalid/icon",
  ec: {
    id: 23,
    img: "https://preview.invalid/image",
    link: "https://preview.invalid/action",
    title: "EcTitle",
    subtitles: [
      "sub title part 1",
      "sub title part 2"
    ],
    descns: [
      "Description Part 1",
      "Description Part 2"
    ]
  },
  app: {
    rating: 4.8,
    rcount: "5000+",
    size: "7.8",
    dls: "5,000,000+",
    age: "18"
  }
};

// src/server/ec-preview.ts
var ecHash = encodeURIComponent(JSON.stringify(ec_preview_default));
var guard = `
let studioTipTimer;
EndCard.click = async (_, code) => {
  const info = await EndCard.ready();
  const target = info?.ec?.link;
  const tip = document.createElement('div');
  tip.id = 'studio-ec-click';
  tip.setAttribute('role','status');
  tip.style.cssText='position:fixed;z-index:2147483647;left:5%;width:90%;box-sizing:border-box;bottom:19%;background:#17253bf5;color:white;padding:13px 16px;border-radius:12px;font:600 14px/1.5 system-ui,sans-serif;box-shadow:0 5px 20px #17253b26;pointer-events:none;text-align:left';
  tip.textContent = target ? '\u9884\u89C8\u8DF3\u8F6C \xB7 \u5DF2\u963B\u6B62\u4E0B\u8F7D' : '\u672A\u914D\u7F6E\u8DF3\u8F6C\u5730\u5740';
  if (target) {
    const address = document.createElement('div');
    address.style.cssText='font:12px/1.45 system-ui,sans-serif;color:#d9e5ff;overflow-wrap:anywhere;margin-top:4px';
    address.textContent = code ? target + '?code=' + code : target;
    tip.append(address);
  }
  clearTimeout(studioTipTimer);
  document.getElementById(tip.id)?.remove();
  document.body.append(tip);
  studioTipTimer = setTimeout(()=>tip.remove(),3500);
};
// A click inside the nested Vite frame cannot bubble to the canvas card.
document.addEventListener('click',event=>{
  if (parent !== window && event.isTrusted) parent.postMessage({type:'domain-studio-core',page:'ec',status:'ec-select'},'*');
},true);
// Report the supplied product image separately from SDK startup. Keep the
// original hash and let the real component issue the only image request.
const productImage = data?.ec?.img;
const reportMedia = status => parent.postMessage({type:'domain-studio-core',status,page:'ec'},'*');
const checkImage = event => {
  if(event.target instanceof HTMLImageElement && event.target.src===productImage)
    reportMedia(event.type==='load'?'media-ready':'media-error');
};
document.addEventListener('load',checkImage,true);
document.addEventListener('error',checkImage,true);
setTimeout(()=>{
  if(Array.from(document.images).some(img=>img.src===productImage && !img.complete))reportMedia('media-loading');
},2200);
const mounted = setInterval(()=>{
  if(document.querySelector('#app > *')){
    clearInterval(mounted);
    parent.postMessage({type:'domain-studio-core',status:'ready',page:'ec'},'*');
  }
},100);
`;
var ecServer = `
import { createServer } from 'vite';
const server=await createServer({
  cacheDir:'node_modules/.vite-domain-studio-'+process.env.dir,
  server:{host:'127.0.0.1',port:16173,strictPort:false,open:false},
  plugins:[{
    name:'studio-ec-preview',enforce:'pre',
    transform(code,id){
      if(!id.split('?')[0].replaceAll('\\\\','/').endsWith('/normal/tml/js/hdec.js'))return;
      if(!code.includes('win.EndCard = EndCard;'))throw Error('\u672A\u8BC6\u522B core EndCard \u63A5\u53E3');
      return code.replace('win.EndCard = EndCard;',()=>${JSON.stringify(guard)}+'win.EndCard = EndCard;');
    },
    transformIndexHtml:{order:'post',handler(html){
      // Fill a bare local URL before the SDK reads location.hash. Preserve supplied campaigns.
      const boot = '<script>if(!location.hash)history.replaceState(null,"","#${ecHash}")</script>';
      return html.replace('<head>', '<head>'+boot)
                 .replace('/tml/js/hdec.min.js?v=', '/normal/tml/js/hdec.js')
                 .replace('type="module" async src=', 'type="module" src=');
    }}
  }]
});
await server.listen();
server.printUrls();
`;

// src/server/domain-host.ts
var import_node_fs = require("node:fs");
var import_node_path = __toESM(require("node:path"), 1);
var import_node_os = __toESM(require("node:os"), 1);
var import_node_child_process = require("node:child_process");
var import_node_crypto = require("node:crypto");
var hostName = "DomainStudio";
var files = ["main.js", "App.vue", "build.json"];
var marker = ".domain-studio-host.json";
var digest = (value) => (0, import_node_crypto.createHash)("sha256").update(value).digest("hex");
var errorCode = (error) => error.code;
var stat = (file) => import_node_fs.promises.lstat(file).catch((error) => {
  if (errorCode(error) !== "ENOENT") throw error;
  return void 0;
});
async function locateCore() {
  const candidates = /* @__PURE__ */ new Set();
  function add(root) {
    if (!root) return;
    for (const suffix of ["", "core", "oks-tml-v3/core"]) candidates.add(import_node_path.default.resolve(root, suffix));
  }
  add(process.env.DOMAIN_STUDIO_CORE_PATH);
  for (const start of [process.cwd(), process.env.INIT_CWD]) {
    if (!start) continue;
    for (let dir = start; dir !== import_node_path.default.dirname(dir); dir = import_node_path.default.dirname(dir)) add(dir);
  }
  if (process.platform === "win32") for (const drive of ["E:", "D:", "C:", "F:"]) add(drive + "/Projects");
  for (const folder of ["Projects", "Documents", "Documents/Projects", "Developer", "Code", ""]) {
    add(import_node_path.default.join(import_node_os.default.homedir(), folder));
  }
  for (const candidate of candidates) {
    try {
      await import_node_fs.promises.access(import_node_path.default.join(candidate, "scripts/run.js"));
      await import_node_fs.promises.access(import_node_path.default.join(candidate, "src/mixins/home.js"));
      return await import_node_fs.promises.realpath(candidate);
    } catch {
    }
  }
  return "";
}
function lockPath(core, slot) {
  if (!Number.isInteger(slot) || slot < 0 || slot > 8) throw Error("\u65E0\u6548\u9884\u89C8\u4F4D\u7F6E");
  return import_node_path.default.join(core, "node_modules", ".domain-studio-lock" + (slot ? "-" + slot : ""));
}
var HostBusy = class extends Error {
};
async function reserveHost(core, slot = 0) {
  const lock = lockPath(core, slot);
  const owner = import_node_path.default.join(lock, String(process.pid));
  try {
    await import_node_fs.promises.mkdir(lock);
  } catch (error) {
    if (errorCode(error) !== "EEXIST") throw error;
    const busy = new HostBusy("DomainStudio \u5DF2\u5728\u5176\u4ED6\u5DE5\u4F5C\u53F0\u8FD0\u884C\uFF0C\u8BF7\u5148\u505C\u6B62\u8BE5\u5DE5\u4F5C\u53F0\u7684\u57DF\u540D UI \u9884\u89C8");
    const info = await import_node_fs.promises.lstat(lock);
    if (!info.isDirectory() || info.isSymbolicLink()) throw busy;
    const entries = await import_node_fs.promises.readdir(lock);
    if (!entries.length && Date.now() - info.mtimeMs > 3e4) {
      await import_node_fs.promises.rmdir(lock);
      return reserveHost(core, slot);
    }
    if (entries.length !== 1 || !/^[1-9]\d*$/.test(entries[0])) throw busy;
    try {
      process.kill(Number(entries[0]), 0);
      throw busy;
    } catch (reason) {
      if (errorCode(reason) !== "ESRCH") throw busy;
    }
    await import_node_fs.promises.unlink(import_node_path.default.join(lock, entries[0]));
    await import_node_fs.promises.rmdir(lock);
    await import_node_fs.promises.mkdir(lock);
  }
  const nonce = (0, import_node_crypto.randomUUID)();
  await import_node_fs.promises.writeFile(owner, nonce, { flag: "wx" });
  const share = async (origin, taskId, specVersion, domainUI) => {
    const temp = lock + "." + nonce + ".tmp";
    await import_node_fs.promises.writeFile(temp, JSON.stringify({ origin, taskId, specVersion, domainUI, nonce, pid: process.pid }), { flag: "wx" });
    await import_node_fs.promises.rename(temp, lock + ".json");
  };
  let released = false;
  return Object.assign(async () => {
    if (released) return;
    released = true;
    if (await import_node_fs.promises.readFile(owner, "utf8").catch(() => null) !== nonce) return;
    await import_node_fs.promises.unlink(owner);
    await import_node_fs.promises.rmdir(lock);
  }, { share });
}
async function replaceManaged(temp, dest) {
  for (let attempt = 0; ; attempt++) {
    try {
      await import_node_fs.promises.rename(temp, dest);
      return;
    } catch (error) {
      if (attempt >= 6 || !["EPERM", "EACCES", "EBUSY"].includes(errorCode(error) || "")) throw error;
      await new Promise((resolve) => setTimeout(resolve, 40 * 2 ** attempt));
    }
  }
}
async function recoverSwitch(folder, previous, build) {
  let config;
  try {
    config = JSON.parse(build)?.[hostName];
  } catch {
    return false;
  }
  if (!/^[a-zA-Z0-9_-]+$/.test(config?.DomainUI || "") || !/^[a-zA-Z0-9_-]+$/.test(config?.lan || "")) return false;
  if (build !== makeConfig(config.DomainUI, config.lan)) return false;
  const hashes = { ...previous.hashes, "build.json": digest(build) };
  for (const filename of await import_node_fs.promises.readdir(folder)) {
    if (!/^\.studio-[a-f0-9-]{36}$/.test(filename)) continue;
    const pending = import_node_path.default.join(folder, filename);
    const info = await stat(pending);
    if (!info?.isFile() || info.nlink !== 1 || info.size > 2048) continue;
    const raw = await import_node_fs.promises.readFile(pending, "utf8");
    let data;
    try {
      data = JSON.parse(raw);
    } catch {
      continue;
    }
    if (!/^[a-f0-9-]{36}$/.test(data?.taskId || "")) continue;
    if (raw !== JSON.stringify({ version: 2, taskId: data.taskId, hashes }, null, 2)) continue;
    await replaceManaged(pending, import_node_path.default.join(folder, marker));
    return true;
  }
  return false;
}
function makeConfig(domainUI, language, hostName2 = "DomainStudio") {
  return JSON.stringify({ [hostName2]: { lan: language, music: false, isExa: false, isRTB: false, DomainUI: domainUI } }, null, 2) + "\n";
}
async function verifyManaged(folder, legacyTask) {
  const info = await import_node_fs.promises.lstat(folder);
  if (!info.isDirectory() || info.isSymbolicLink() || await import_node_fs.promises.realpath(folder) !== folder) throw new Error("\u4E0D\u80FD\u8986\u76D6\u94FE\u63A5\u76EE\u5F55");
  const markerPath = import_node_path.default.join(folder, marker);
  const metadata = await stat(markerPath);
  if (!metadata?.isFile() || metadata.isSymbolicLink() || metadata.nlink !== 1) throw new Error("\u975E\u6258\u7BA1\u76EE\u5F55\u6216\u6807\u8BB0\u4E3A\u94FE\u63A5\uFF0C\u5DF2\u4FDD\u7559\u539F\u5185\u5BB9");
  const previous = JSON.parse(await import_node_fs.promises.readFile(markerPath, "utf8"));
  if (legacyTask ? previous?.version !== 1 || previous.taskId !== legacyTask : previous?.version !== 2)
    throw new Error("\u5BBF\u4E3B\u6807\u8BB0\u4E0E\u9884\u671F\u4E0D\u4E00\u81F4\uFF0C\u5DF2\u4FDD\u7559\u539F\u5185\u5BB9");
  for (const file of files) {
    const source = import_node_path.default.join(folder, file);
    const entry = await stat(source);
    const edited = new Error("\u5BBF\u4E3B\u6587\u4EF6\u5DF2\u88AB\u4FEE\u6539\uFF0C\u8BF7\u5148\u4FDD\u7559\u4FEE\u6539\uFF1A" + file);
    if (!entry?.isFile() || entry.isSymbolicLink() || entry.nlink !== 1) throw edited;
    const body = await import_node_fs.promises.readFile(source, "utf8");
    if (digest(body) === previous.hashes?.[file]) continue;
    if (!legacyTask && file === "build.json" && await recoverSwitch(folder, previous, body)) continue;
    throw edited;
  }
}
async function prepareCoreHost(corePath, taskId, domainUI, language) {
  const release = await reserveHost(corePath);
  try {
    return await writeManagedHost(corePath, taskId, domainUI, language);
  } finally {
    await release();
  }
}
async function writeManagedHost(corePath, taskId, domainUI, language, slot = 0) {
  lockPath(corePath, slot);
  const hostName2 = slot ? "DomainStudioPreview" + slot : "DomainStudio";
  if (!/^[a-f\d]{8}-(?:[a-f\d]{4}-){3}[a-f\d]{12}$/i.test(taskId) || !/^[a-zA-Z\d_-]+$/.test(domainUI) || !/^[a-zA-Z\d_-]+$/.test(language)) throw new Error("\u5BBF\u4E3B\u53C2\u6570\u65E0\u6548");
  const core = await import_node_fs.promises.realpath(corePath);
  for (const file of ["scripts/run.js", "src/mixins/home.js", "node_modules/vite/bin/vite.js", "src/domain-ui/" + domainUI + "/index.vue"]) {
    try {
      await import_node_fs.promises.access(import_node_path.default.join(core, file));
    } catch {
      throw new Error("core \u8FD0\u884C\u6587\u4EF6\u7F3A\u5931\uFF1A" + file);
    }
  }
  const reserved = await import_node_fs.promises.readFile(import_node_path.default.join(core, "docs/reserved-template-names.txt"), "utf8");
  if (reserved.split(/\r?\n/).some((line) => line.trim().toLowerCase() === hostName2.toLowerCase())) throw new Error("\u9ED8\u8BA4\u5BBF\u4E3B\u540D\u79F0\u5DF2\u88AB\u4FDD\u7559");
  const views = import_node_path.default.join(core, "src/views");
  if (await import_node_fs.promises.realpath(views) !== views) throw new Error("\u4E0D\u80FD\u5728\u94FE\u63A5\u76EE\u5F55\u5185\u7BA1\u7406\u5BBF\u4E3B");
  const target = import_node_path.default.join(views, hostName2);
  const legacy = import_node_path.default.join(views, "DomainStudioHost_" + taskId.replaceAll("-", ""));
  const content = {};
  for (const file of ["main.js", "App.vue"]) content[file] = await import_node_fs.promises.readFile(import_node_path.default.resolve(__dirname, "../templates/core-host", file), "utf8");
  content["build.json"] = makeConfig(domainUI, language, hostName2);
  content[marker] = JSON.stringify({ version: 2, taskId, hashes: Object.fromEntries(files.map((file) => [file, digest(content[file])])) }, null, 2);
  if (await stat(target)) {
    await verifyManaged(target);
  } else if (!slot && await stat(legacy)) {
    await verifyManaged(legacy, taskId);
    await import_node_fs.promises.rename(legacy, target);
  } else {
    await import_node_fs.promises.mkdir(target);
  }
  const staged = import_node_path.default.join(target, ".studio-" + (0, import_node_crypto.randomUUID)());
  const changed = !await stat(import_node_path.default.join(target, marker)) || await import_node_fs.promises.readFile(import_node_path.default.join(target, marker), "utf8") !== content[marker];
  if (changed) await import_node_fs.promises.writeFile(staged, content[marker], { flag: "wx" });
  for (const file of files) {
    const dest = import_node_path.default.join(target, file);
    if (await stat(dest) && await import_node_fs.promises.readFile(dest, "utf8") === content[file]) continue;
    const temp = import_node_path.default.join(target, ".studio-" + (0, import_node_crypto.randomUUID)());
    await import_node_fs.promises.writeFile(temp, content[file], { flag: "wx" });
    await replaceManaged(temp, dest);
  }
  if (changed) await replaceManaged(staged, import_node_path.default.join(target, marker));
  if (!await stat(import_node_path.default.join(target, ".git"))) await new Promise((resolve, reject) => {
    const child = (0, import_node_child_process.spawn)("git", ["init", "--quiet", target], { cwd: core, windowsHide: true, stdio: "ignore" });
    child.once("error", reject);
    child.once("exit", (code) => code === 0 ? resolve() : reject(new Error("\u9ED8\u8BA4\u5BBF\u4E3B\u672C\u5730 Git \u521D\u59CB\u5316\u5931\u8D25")));
  });
  return { corePath: core, template: hostName2, target };
}

// src/server/core-host-cli.ts
var import_node_util = require("node:util");
var { values } = (0, import_node_util.parseArgs)({ options: { core: { type: "string" }, task: { type: "string" }, brand: { type: "string" }, language: { type: "string", default: "en" } } });
async function main() {
  try {
    const core = values.core || await locateCore();
    if (!core || !values.task || !values.brand) throw new Error("\u7528\u6CD5\uFF1Anode dist/core-host.cjs [--core <core\u6839\u76EE\u5F55>] --task <\u4EFB\u52A1UUID> --brand <\u57DF\u540DUI\u76EE\u5F55> [--language en]");
    console.log(JSON.stringify(await prepareCoreHost(core, values.task, values.brand, values.language), null, 2));
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    process.exitCode = 1;
  }
}
void main();
