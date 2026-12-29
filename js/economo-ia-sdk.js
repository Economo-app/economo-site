(()=>{var St=()=>{};var Ot=function(t){let e=[],n=0;for(let s=0;s<t.length;s++){let i=t.charCodeAt(s);i<128?e[n++]=i:i<2048?(e[n++]=i>>6|192,e[n++]=i&63|128):(i&64512)===55296&&s+1<t.length&&(t.charCodeAt(s+1)&64512)===56320?(i=65536+((i&1023)<<10)+(t.charCodeAt(++s)&1023),e[n++]=i>>18|240,e[n++]=i>>12&63|128,e[n++]=i>>6&63|128,e[n++]=i&63|128):(e[n++]=i>>12|224,e[n++]=i>>6&63|128,e[n++]=i&63|128)}return e},Wn=function(t){let e=[],n=0,s=0;for(;n<t.length;){let i=t[n++];if(i<128)e[s++]=String.fromCharCode(i);else if(i>191&&i<224){let r=t[n++];e[s++]=String.fromCharCode((i&31)<<6|r&63)}else if(i>239&&i<365){let r=t[n++],o=t[n++],a=t[n++],c=((i&7)<<18|(r&63)<<12|(o&63)<<6|a&63)-65536;e[s++]=String.fromCharCode(55296+(c>>10)),e[s++]=String.fromCharCode(56320+(c&1023))}else{let r=t[n++],o=t[n++];e[s++]=String.fromCharCode((i&15)<<12|(r&63)<<6|o&63)}}return e.join("")},se={byteToCharMap_:null,charToByteMap_:null,byteToCharMapWebSafe_:null,charToByteMapWebSafe_:null,ENCODED_VALS_BASE:"ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789",get ENCODED_VALS(){return this.ENCODED_VALS_BASE+"+/="},get ENCODED_VALS_WEBSAFE(){return this.ENCODED_VALS_BASE+"-_."},HAS_NATIVE_SUPPORT:typeof atob=="function",encodeByteArray(t,e){if(!Array.isArray(t))throw Error("encodeByteArray takes an array as a parameter");this.init_();let n=e?this.byteToCharMapWebSafe_:this.byteToCharMap_,s=[];for(let i=0;i<t.length;i+=3){let r=t[i],o=i+1<t.length,a=o?t[i+1]:0,c=i+2<t.length,l=c?t[i+2]:0,f=r>>2,u=(r&3)<<4|a>>4,d=(a&15)<<2|l>>6,E=l&63;c||(E=64,o||(d=64)),s.push(n[f],n[u],n[d],n[E])}return s.join("")},encodeString(t,e){return this.HAS_NATIVE_SUPPORT&&!e?btoa(t):this.encodeByteArray(Ot(t),e)},decodeString(t,e){return this.HAS_NATIVE_SUPPORT&&!e?atob(t):Wn(this.decodeStringToByteArray(t,e))},decodeStringToByteArray(t,e){this.init_();let n=e?this.charToByteMapWebSafe_:this.charToByteMap_,s=[];for(let i=0;i<t.length;){let r=n[t.charAt(i++)],a=i<t.length?n[t.charAt(i)]:0;++i;let l=i<t.length?n[t.charAt(i)]:64;++i;let u=i<t.length?n[t.charAt(i)]:64;if(++i,r==null||a==null||l==null||u==null)throw new Oe;let d=r<<2|a>>4;if(s.push(d),l!==64){let E=a<<4&240|l>>2;if(s.push(E),u!==64){let m=l<<6&192|u;s.push(m)}}}return s},init_(){if(!this.byteToCharMap_){this.byteToCharMap_={},this.charToByteMap_={},this.byteToCharMapWebSafe_={},this.charToByteMapWebSafe_={};for(let t=0;t<this.ENCODED_VALS.length;t++)this.byteToCharMap_[t]=this.ENCODED_VALS.charAt(t),this.charToByteMap_[this.byteToCharMap_[t]]=t,this.byteToCharMapWebSafe_[t]=this.ENCODED_VALS_WEBSAFE.charAt(t),this.charToByteMapWebSafe_[this.byteToCharMapWebSafe_[t]]=t,t>=this.ENCODED_VALS_BASE.length&&(this.charToByteMap_[this.ENCODED_VALS_WEBSAFE.charAt(t)]=t,this.charToByteMapWebSafe_[this.ENCODED_VALS.charAt(t)]=t)}}},Oe=class extends Error{constructor(){super(...arguments),this.name="DecodeBase64StringError"}},jn=function(t){let e=Ot(t);return se.encodeByteArray(e,!0)},Ie=function(t){return jn(t).replace(/\./g,"")},It=function(t){try{return se.decodeString(t,!0)}catch(e){console.error("base64Decode failed: ",e)}return null};function x(t){return vt(void 0,t)}function vt(t,e){if(!(e instanceof Object))return e;switch(e.constructor){case Date:let n=e;return new Date(n.getTime());case Object:t===void 0&&(t={});break;case Array:t=[];break;default:return e}for(let n in e)!e.hasOwnProperty(n)||!zn(n)||(t[n]=vt(t[n],e[n]));return t}function zn(t){return t!=="__proto__"}function K(){if(typeof self!="undefined")return self;if(typeof window!="undefined")return window;if(typeof global!="undefined")return global;throw new Error("Unable to locate global object.")}var qn=()=>K().__FIREBASE_DEFAULTS__,Kn=()=>{if(typeof process=="undefined"||typeof process.env=="undefined")return;let t=process.env.__FIREBASE_DEFAULTS__;if(t)return JSON.parse(t)},Yn=/^(?:(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)*localhost|127\.0\.0\.1|\[::1\]|::1)$/i,Jn=/^(?:(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)*localhost|127\.0\.0\.1|\[::1\]):(\d{1,5})$/i,Rt=new Set;function Ce(t){Rt.has(t)||(Rt.add(t),console.warn(`[@firebase/util] ${t}`))}function Xn(t){if(typeof t!="string")return!1;let e=Jn.exec(t);if(!e)return!1;let n=Number(e[1]);return n>=1&&n<=65535}function Qn(t){var n;if(!t||typeof t!="object"||Array.isArray(t))return;let e=t;if("forceEnvironment"in e&&(Ce("Ignoring `forceEnvironment` in the __FIREBASE_DEFAULTS__ cookie."),delete e.forceEnvironment),"emulatorHosts"in e){let s=typeof location!="undefined"&&location?location.hostname:(n=document.location)==null?void 0:n.hostname;if(!s||!Yn.test(s))Ce(`Ignoring \`emulatorHosts\` in the __FIREBASE_DEFAULTS__ cookie because '${s||"unknown"}' is not a loopback address, so the SDK will connect to production services. Call connect*Emulator() to use the emulators here.`),delete e.emulatorHosts;else if(!e.emulatorHosts||typeof e.emulatorHosts!="object"||Array.isArray(e.emulatorHosts))delete e.emulatorHosts;else{for(let i of Object.keys(e.emulatorHosts)){let r=e.emulatorHosts[i];Xn(r)||(Ce(`Ignoring \`emulatorHosts.${i}\` in the __FIREBASE_DEFAULTS__ cookie because '${String(r)}' is not a loopback host, so '${i}' will connect to production. Call connect*Emulator() to use an emulator on another host.`),delete e.emulatorHosts[i])}Object.keys(e.emulatorHosts).length===0&&delete e.emulatorHosts}}return Object.keys(e).length>0?e:void 0}var Zn=()=>{if(typeof document=="undefined")return;let t;try{t=document.cookie.match(/__FIREBASE_DEFAULTS__=([^;]+)/)}catch{return}let e=t&&It(t[1]);return e?Qn(JSON.parse(e)):void 0},es=()=>{try{return St()||qn()||Kn()||Zn()}catch(t){console.info(`Unable to get __FIREBASE_DEFAULTS__ due to: ${t}`);return}};var ve=()=>{var t;return(t=es())==null?void 0:t.config};var D=class{constructor(){this.reject=()=>{},this.resolve=()=>{},this.promise=new Promise((e,n)=>{this.resolve=e,this.reject=n})}wrapCallback(e){return(n,s)=>{n?this.reject(n):this.resolve(s),typeof e=="function"&&(this.promise.catch(()=>{}),e.length===1?e(n):e(n,s))}}};function kt(){let t=typeof chrome=="object"?chrome.runtime:typeof browser=="object"?browser.runtime:void 0;return typeof t=="object"&&t.id!==void 0}function Y(){try{return typeof indexedDB=="object"}catch{return!1}}function Dt(){return new Promise((t,e)=>{try{let n=!0,s="validate-browser-context-for-indexeddb-analytics-module",i=self.indexedDB.open(s);i.onsuccess=()=>{i.result.close(),n||self.indexedDB.deleteDatabase(s),t(!0)},i.onupgradeneeded=()=>{n=!1},i.onerror=()=>{var r;e(((r=i.error)==null?void 0:r.message)||"")}}catch(n){e(n)}})}var ts="FirebaseError",R=class t extends Error{constructor(e,n,s){super(n),this.code=e,this.customData=s,this.name=ts,Object.setPrototypeOf(this,t.prototype),Error.captureStackTrace&&Error.captureStackTrace(this,G.prototype.create)}},G=class{constructor(e,n,s){this.service=e,this.serviceName=n,this.errors=s}create(e,...n){let s=n[0]||{},i=`${this.service}/${e}`,r=this.errors[e],o=r?ns(r,s):"Error",a=`${this.serviceName}: ${o} (${i}).`;return new R(i,a,s)}};function ns(t,e){try{let n=0,s="";for(;n<t.length;){let i=t.indexOf("{$",n);if(i===-1){s+=t.substring(n);break}let r=t.indexOf("}",i+2);if(r===-1){s+=t.substring(n);break}let o=t.substring(i+2,r),a=e[o];s+=t.substring(n,i)+(a!=null?String(a):`<${o}?>`),n=r+1}return s}catch{return t}}function ie(t,e){if(t===e)return!0;let n=Object.keys(t),s=Object.keys(e);for(let i of n){if(!s.includes(i))return!1;let r=t[i],o=e[i];if(Ct(r)&&Ct(o)){if(!ie(r,o))return!1}else if(r!==o)return!1}for(let i of s)if(!n.includes(i))return!1;return!0}function Ct(t){return t!==null&&typeof t=="object"}var ss=1e3,is=2,rs=14400*1e3,os=.5;function Nt(t,e=ss,n=is){let s=e*Math.pow(n,t),i=Math.round(os*s*(Math.random()-.5)*2);return Math.min(rs,s+i)}function re(t){return t&&t._delegate?t._delegate:t}var S=class{constructor(e,n,s){this.name=e,this.instanceFactory=n,this.type=s,this.multipleInstances=!1,this.serviceProps={},this.instantiationMode="LAZY",this.onInstanceCreated=null}setInstantiationMode(e){return this.instantiationMode=e,this}setMultipleInstances(e){return this.multipleInstances=e,this}setServiceProps(e){return this.serviceProps=e,this}setInstanceCreatedCallback(e){return this.onInstanceCreated=e,this}};var V="[DEFAULT]";var ke=class{constructor(e,n){this.name=e,this.container=n,this.component=null,this.instances=new Map,this.instancesDeferred=new Map,this.instancesOptions=new Map,this.onInitCallbacks=new Map}get(e){let n=this.normalizeInstanceIdentifier(e);if(!this.instancesDeferred.has(n)){let s=new D;if(this.instancesDeferred.set(n,s),this.isInitialized(n)||this.shouldAutoInitialize())try{let i=this.getOrInitializeService({instanceIdentifier:n});i&&s.resolve(i)}catch{}}return this.instancesDeferred.get(n).promise}getImmediate(e){var i;let n=this.normalizeInstanceIdentifier(e==null?void 0:e.identifier),s=(i=e==null?void 0:e.optional)!=null?i:!1;if(this.isInitialized(n)||this.shouldAutoInitialize())try{return this.getOrInitializeService({instanceIdentifier:n})}catch(r){if(s)return null;throw r}else{if(s)return null;throw Error(`Service ${this.name} is not available`)}}getComponent(){return this.component}setComponent(e){if(e.name!==this.name)throw Error(`Mismatching Component ${e.name} for Provider ${this.name}.`);if(this.component)throw Error(`Component for ${this.name} has already been provided`);if(this.component=e,!!this.shouldAutoInitialize()){if(cs(e))try{this.getOrInitializeService({instanceIdentifier:V})}catch{}for(let[n,s]of this.instancesDeferred.entries()){let i=this.normalizeInstanceIdentifier(n);try{let r=this.getOrInitializeService({instanceIdentifier:i});s.resolve(r)}catch{}}}}clearInstance(e=V){this.instancesDeferred.delete(e),this.instancesOptions.delete(e),this.instances.delete(e)}async delete(){let e=Array.from(this.instances.values());await Promise.all([...e.filter(n=>"INTERNAL"in n).map(n=>n.INTERNAL.delete()),...e.filter(n=>"_delete"in n).map(n=>n._delete())])}isComponentSet(){return this.component!=null}isInitialized(e=V){return this.instances.has(e)}getOptions(e=V){return this.instancesOptions.get(e)||{}}initialize(e={}){let{options:n={}}=e,s=this.normalizeInstanceIdentifier(e.instanceIdentifier);if(this.isInitialized(s))throw Error(`${this.name}(${s}) has already been initialized`);if(!this.isComponentSet())throw Error(`Component ${this.name} has not been registered yet`);let i=this.getOrInitializeService({instanceIdentifier:s,options:n});for(let[r,o]of this.instancesDeferred.entries()){let a=this.normalizeInstanceIdentifier(r);s===a&&o.resolve(i)}return i}onInit(e,n){var o;let s=this.normalizeInstanceIdentifier(n),i=(o=this.onInitCallbacks.get(s))!=null?o:new Set;i.add(e),this.onInitCallbacks.set(s,i);let r=this.instances.get(s);return r&&e(r,s),()=>{i.delete(e)}}invokeOnInitCallbacks(e,n){let s=this.onInitCallbacks.get(n);if(s)for(let i of s)try{i(e,n)}catch{}}getOrInitializeService({instanceIdentifier:e,options:n={}}){let s=this.instances.get(e);if(!s&&this.component&&(s=this.component.instanceFactory(this.container,{instanceIdentifier:as(e),options:n}),this.instances.set(e,s),this.instancesOptions.set(e,n),this.invokeOnInitCallbacks(s,e),this.component.onInstanceCreated))try{this.component.onInstanceCreated(this.container,e,s)}catch{}return s||null}normalizeInstanceIdentifier(e=V){return this.component?this.component.multipleInstances?e:V:e}shouldAutoInitialize(){return!!this.component&&this.component.instantiationMode!=="EXPLICIT"}};function as(t){return t===V?void 0:t}function cs(t){return t.instantiationMode==="EAGER"}var oe=class{constructor(e){this.name=e,this.providers=new Map}addComponent(e){let n=this.getProvider(e.name);if(n.isComponentSet())throw new Error(`Component ${e.name} has already been registered with ${this.name}`);n.setComponent(e)}addOrOverwriteComponent(e){this.getProvider(e.name).isComponentSet()&&this.providers.delete(e.name),this.addComponent(e)}getProvider(e){if(this.providers.has(e))return this.providers.get(e);let n=new ke(e,this);return this.providers.set(e,n),n}getProviders(){return Array.from(this.providers.values())}};var Lt;(function(t){t.LAZY="LAZY",t.EAGER="EAGER",t.EXPLICIT="EXPLICIT"})(Lt||(Lt={}));var Pt;(function(t){t.PUBLIC="PUBLIC",t.PRIVATE="PRIVATE",t.VERSION="VERSION"})(Pt||(Pt={}));var ls=[],b;(function(t){t[t.DEBUG=0]="DEBUG",t[t.VERBOSE=1]="VERBOSE",t[t.INFO=2]="INFO",t[t.WARN=3]="WARN",t[t.ERROR=4]="ERROR",t[t.SILENT=5]="SILENT"})(b||(b={}));var us={debug:b.DEBUG,verbose:b.VERBOSE,info:b.INFO,warn:b.WARN,error:b.ERROR,silent:b.SILENT},ds=b.INFO,fs={[b.DEBUG]:"log",[b.VERBOSE]:"log",[b.INFO]:"info",[b.WARN]:"warn",[b.ERROR]:"error"},hs=(t,e,...n)=>{if(e<t.logLevel)return;let s=new Date().toISOString(),i=fs[e];if(i)console[i](`[${s}]  ${t.name}:`,...n);else throw new Error(`Attempted to log a message with an invalid logType (value: ${e})`)},F=class{constructor(e){this.name=e,this._logLevel=ds,this._logHandler=hs,this._userLogHandler=null,ls.push(this)}get logLevel(){return this._logLevel}set logLevel(e){if(!(e in b))throw new TypeError(`Invalid value "${e}" assigned to \`logLevel\``);this._logLevel=e}setLogLevel(e){this._logLevel=typeof e=="string"?us[e]:e}get logHandler(){return this._logHandler}set logHandler(e){if(typeof e!="function")throw new TypeError("Value assigned to `logHandler` must be a function");this._logHandler=e}get userLogHandler(){return this._userLogHandler}set userLogHandler(e){this._userLogHandler=e}debug(...e){this._userLogHandler&&this._userLogHandler(this,b.DEBUG,...e),this._logHandler(this,b.DEBUG,...e)}log(...e){this._userLogHandler&&this._userLogHandler(this,b.VERBOSE,...e),this._logHandler(this,b.VERBOSE,...e)}info(...e){this._userLogHandler&&this._userLogHandler(this,b.INFO,...e),this._logHandler(this,b.INFO,...e)}warn(...e){this._userLogHandler&&this._userLogHandler(this,b.WARN,...e),this._logHandler(this,b.WARN,...e)}error(...e){this._userLogHandler&&this._userLogHandler(this,b.ERROR,...e),this._logHandler(this,b.ERROR,...e)}};var ps=(t,e)=>e.some(n=>t instanceof n),Mt,xt;function ms(){return Mt||(Mt=[IDBDatabase,IDBObjectStore,IDBIndex,IDBCursor,IDBTransaction])}function gs(){return xt||(xt=[IDBCursor.prototype.advance,IDBCursor.prototype.continue,IDBCursor.prototype.continuePrimaryKey])}var Ft=new WeakMap,Ne=new WeakMap,Ut=new WeakMap,De=new WeakMap,Pe=new WeakMap;function Es(t){let e=new Promise((n,s)=>{let i=()=>{t.removeEventListener("success",r),t.removeEventListener("error",o)},r=()=>{n(C(t.result)),i()},o=()=>{s(t.error),i()};t.addEventListener("success",r),t.addEventListener("error",o)});return e.then(n=>{n instanceof IDBCursor&&Ft.set(n,t)}).catch(()=>{}),Pe.set(e,t),e}function _s(t){if(Ne.has(t))return;let e=new Promise((n,s)=>{let i=()=>{t.removeEventListener("complete",r),t.removeEventListener("error",o),t.removeEventListener("abort",o)},r=()=>{n(),i()},o=()=>{s(t.error||new DOMException("AbortError","AbortError")),i()};t.addEventListener("complete",r),t.addEventListener("error",o),t.addEventListener("abort",o)});Ne.set(t,e)}var Le={get(t,e,n){if(t instanceof IDBTransaction){if(e==="done")return Ne.get(t);if(e==="objectStoreNames")return t.objectStoreNames||Ut.get(t);if(e==="store")return n.objectStoreNames[1]?void 0:n.objectStore(n.objectStoreNames[0])}return C(t[e])},set(t,e,n){return t[e]=n,!0},has(t,e){return t instanceof IDBTransaction&&(e==="done"||e==="store")?!0:e in t}};function Bt(t){Le=t(Le)}function bs(t){return t===IDBDatabase.prototype.transaction&&!("objectStoreNames"in IDBTransaction.prototype)?function(e,...n){let s=t.call(ae(this),e,...n);return Ut.set(s,e.sort?e.sort():[e]),C(s)}:gs().includes(t)?function(...e){return t.apply(ae(this),e),C(Ft.get(this))}:function(...e){return C(t.apply(ae(this),e))}}function ys(t){return typeof t=="function"?bs(t):(t instanceof IDBTransaction&&_s(t),ps(t,ms())?new Proxy(t,Le):t)}function C(t){if(t instanceof IDBRequest)return Es(t);if(De.has(t))return De.get(t);let e=ys(t);return e!==t&&(De.set(t,e),Pe.set(e,t)),e}var ae=t=>Pe.get(t);function $t(t,e,{blocked:n,upgrade:s,blocking:i,terminated:r}={}){let o=indexedDB.open(t,e),a=C(o);return s&&o.addEventListener("upgradeneeded",c=>{s(C(o.result),c.oldVersion,c.newVersion,C(o.transaction),c)}),n&&o.addEventListener("blocked",c=>n(c.oldVersion,c.newVersion,c)),a.then(c=>{r&&c.addEventListener("close",()=>r()),i&&c.addEventListener("versionchange",l=>i(l.oldVersion,l.newVersion,l))}).catch(()=>{}),a}var ws=["get","getKey","getAll","getAllKeys","count"],As=["put","add","delete","clear"],Me=new Map;function Ht(t,e){if(!(t instanceof IDBDatabase&&!(e in t)&&typeof e=="string"))return;if(Me.get(e))return Me.get(e);let n=e.replace(/FromIndex$/,""),s=e!==n,i=As.includes(n);if(!(n in(s?IDBIndex:IDBObjectStore).prototype)||!(i||ws.includes(n)))return;let r=async function(o,...a){let c=this.transaction(o,i?"readwrite":"readonly"),l=c.store;return s&&(l=l.index(a.shift())),(await Promise.all([l[n](...a),i&&c.done]))[0]};return Me.set(e,r),r}Bt(t=>({...t,get:(e,n,s)=>Ht(e,n)||t.get(e,n,s),has:(e,n)=>!!Ht(e,n)||t.has(e,n)}));var Fe=class{constructor(e){this.container=e}getPlatformInfoString(){return this.container.getProviders().map(n=>{if(Ts(n)){let s=n.getImmediate();return`${s.library}/${s.version}`}else return null}).filter(n=>n).join(" ")}};function Ts(t){let e=t.getComponent();return(e==null?void 0:e.type)==="VERSION"}var Ue="@firebase/app",Gt="0.16.8";var I=new F("@firebase/app"),Ss="@firebase/app-compat",Rs="@firebase/analytics-compat",Cs="@firebase/analytics",Os="@firebase/app-check-compat",Is="@firebase/app-check",vs="@firebase/auth",ks="@firebase/auth-compat",Ds="@firebase/crashlytics",Ns="@firebase/database",Ls="@firebase/data-connect",Ps="@firebase/database-compat",Ms="@firebase/functions",xs="@firebase/functions-compat",Fs="@firebase/installations",Us="@firebase/installations-compat",Bs="@firebase/messaging",Hs="@firebase/messaging-compat",$s="@firebase/performance",Gs="@firebase/performance-compat",Vs="@firebase/remote-config",Ws="@firebase/remote-config-compat",js="@firebase/storage",zs="@firebase/storage-compat",qs="@firebase/firestore",Ks="@firebase/ai",Ys="@firebase/firestore-compat",Js="firebase";var Be="[DEFAULT]",Xs={[Ue]:"fire-core",[Ss]:"fire-core-compat",[Cs]:"fire-analytics",[Rs]:"fire-analytics-compat",[Is]:"fire-app-check",[Os]:"fire-app-check-compat",[vs]:"fire-auth",[ks]:"fire-auth-compat",[Ds]:"fire-cls",[Ns]:"fire-rtdb",[Ls]:"fire-data-connect",[Ps]:"fire-rtdb-compat",[Ms]:"fire-fn",[xs]:"fire-fn-compat",[Fs]:"fire-iid",[Us]:"fire-iid-compat",[Bs]:"fire-fcm",[Hs]:"fire-fcm-compat",[$s]:"fire-perf",[Gs]:"fire-perf-compat",[Vs]:"fire-rc",[Ws]:"fire-rc-compat",[js]:"fire-gcs",[zs]:"fire-gcs-compat",[qs]:"fire-fst",[Ys]:"fire-fst-compat",[Ks]:"fire-vertex","fire-js":"fire-js",[Js]:"fire-js-all"};var le=new Map,Qs=new Map,He=new Map;function Vt(t,e){try{t.container.addComponent(e)}catch(n){I.debug(`Component ${e.name} failed to register with FirebaseApp ${t.name}`,n)}}function U(t){let e=t.name;if(He.has(e))return I.debug(`There were multiple attempts to register component ${e}.`),!1;He.set(e,t);for(let n of le.values())Vt(n,t);for(let n of Qs.values())Vt(n,t);return!0}function X(t,e){let n=t.container.getProvider("heartbeat").getImmediate({optional:!0});return n&&n.triggerHeartbeat(),t.container.getProvider(e)}function qt(t){return t==null?!1:t.settings!==void 0}var Zs={"no-app":"No Firebase App '{$appName}' has been created - call initializeApp() first","bad-app-name":"Illegal App name: '{$appName}'","duplicate-app":"Firebase App named '{$appName}' already exists with different {$mismatchedParam}. Existing: '{$oldValue}'. New: '{$newValue}'.","app-deleted":"Firebase App named '{$appName}' already deleted","server-app-deleted":"Firebase Server App has been deleted","no-options":"Need to provide options, when not being deployed to hosting via source.","invalid-app-argument":"firebase.{$appName}() takes either no argument or a Firebase App instance.","invalid-log-argument":"First argument to `onLog` must be null or a function.","idb-open":"Error thrown when opening IndexedDB. Original error: {$originalErrorMessage}.","idb-get":"Error thrown when reading from IndexedDB. Original error: {$originalErrorMessage}.","idb-set":"Error thrown when writing to IndexedDB. Original error: {$originalErrorMessage}.","idb-delete":"Error thrown when deleting from IndexedDB. Original error: {$originalErrorMessage}.","finalization-registry-not-supported":"FirebaseServerApp deleteOnDeref field defined but the JS runtime does not support FinalizationRegistry.","invalid-server-app-environment":"FirebaseServerApp is not for use in browser environments."},N=new G("app","Firebase",Zs);var $e=class{constructor(e,n,s){this._isDeleted=!1,this._options={...e},this._config={...n},this._name=n.name,this._automaticDataCollectionEnabled=n.automaticDataCollectionEnabled,this._container=s,this.container.addComponent(new S("app",()=>this,"PUBLIC"))}get automaticDataCollectionEnabled(){return this.checkDestroyed(),this._automaticDataCollectionEnabled}set automaticDataCollectionEnabled(e){this.checkDestroyed(),this._automaticDataCollectionEnabled=e}get name(){return this.checkDestroyed(),this._name}get options(){return this.checkDestroyed(),this._options}get config(){return this.checkDestroyed(),this._config}get container(){return this._container}get isDeleted(){return this._isDeleted}set isDeleted(e){this._isDeleted=e}checkDestroyed(){if(this.isDeleted)throw N.create("app-deleted",{appName:this._name})}};function je(t,e={}){let n=t;typeof e!="object"&&(e={name:e});let s={name:Be,automaticDataCollectionEnabled:!0,...e},i=s.name;if(typeof i!="string"||!i)throw N.create("bad-app-name",{appName:String(i)});if(n||(n=ve()),!n)throw N.create("no-options");let r=le.get(i);if(r)if(ie(n,r.options)){if(ie(s,r.config))return r;throw N.create("duplicate-app",{appName:i,mismatchedParam:"config",oldValue:JSON.stringify(r.config),newValue:JSON.stringify(s)})}else throw N.create("duplicate-app",{appName:i,mismatchedParam:"options",oldValue:JSON.stringify(r.options),newValue:JSON.stringify(n)});let o=new oe(i);for(let c of He.values())o.addComponent(c);let a=new $e(n,s,o);return le.set(i,a),a}function ue(t=Be){let e=le.get(t);if(!e&&t===Be&&ve())return je();if(!e)throw N.create("no-app",{appName:t});return e}function O(t,e,n){var o;let s=(o=Xs[t])!=null?o:t;n&&(s+=`-${n}`);let i=s.match(/\s|\//),r=e.match(/\s|\//);if(i||r){let a=[`Unable to register library "${s}" with version "${e}":`];i&&a.push(`library name "${s}" contains illegal characters (whitespace or "/")`),i&&r&&a.push("and"),r&&a.push(`version name "${e}" contains illegal characters (whitespace or "/")`),I.warn(a.join(" "));return}U(new S(`${s}-version`,()=>({library:s,version:e}),"VERSION"))}var ei="firebase-heartbeat-database",ti=1,J="firebase-heartbeat-store",xe=null;function Kt(){return xe||(xe=$t(ei,ti,{upgrade:(t,e)=>{switch(e){case 0:try{t.createObjectStore(J)}catch(n){console.warn(n)}}}}).catch(t=>{throw N.create("idb-open",{originalErrorMessage:t.message})})),xe}async function ni(t){try{let n=(await Kt()).transaction(J),s=await n.objectStore(J).get(Yt(t));return await n.done,s}catch(e){if(e instanceof R)I.warn(e.message);else{let n=N.create("idb-get",{originalErrorMessage:e==null?void 0:e.message});I.warn(n.message)}}}async function Wt(t,e){try{let s=(await Kt()).transaction(J,"readwrite");await s.objectStore(J).put(e,Yt(t)),await s.done}catch(n){if(n instanceof R)I.warn(n.message);else{let s=N.create("idb-set",{originalErrorMessage:n==null?void 0:n.message});I.warn(s.message)}}}function Yt(t){return`${t.name}!${t.options.appId}`}var si=1024,ii=30,Ge=class{constructor(e){this.container=e,this._heartbeatsCache=null;let n=this.container.getProvider("app").getImmediate();this._storage=new Ve(n),this._heartbeatsCachePromise=this._storage.read().then(s=>(this._heartbeatsCache=s,s))}async triggerHeartbeat(){var e,n;try{let i=this.container.getProvider("platform-logger").getImmediate().getPlatformInfoString(),r=jt();if(((e=this._heartbeatsCache)==null?void 0:e.heartbeats)==null&&(this._heartbeatsCache=await this._heartbeatsCachePromise,((n=this._heartbeatsCache)==null?void 0:n.heartbeats)==null)||this._heartbeatsCache.lastSentHeartbeatDate===r||this._heartbeatsCache.heartbeats.some(o=>o.date===r))return;if(this._heartbeatsCache.heartbeats.push({date:r,agent:i}),this._heartbeatsCache.heartbeats.length>ii){let o=oi(this._heartbeatsCache.heartbeats);this._heartbeatsCache.heartbeats.splice(o,1)}return this._storage.overwrite(this._heartbeatsCache)}catch(s){I.warn(s)}}async getHeartbeatsHeader(){var e;try{if(this._heartbeatsCache===null&&await this._heartbeatsCachePromise,((e=this._heartbeatsCache)==null?void 0:e.heartbeats)==null||this._heartbeatsCache.heartbeats.length===0)return"";let n=jt(),{heartbeatsToSend:s,unsentEntries:i}=ri(this._heartbeatsCache.heartbeats),r=Ie(JSON.stringify({version:2,heartbeats:s}));return this._heartbeatsCache.lastSentHeartbeatDate=n,i.length>0?(this._heartbeatsCache.heartbeats=i,await this._storage.overwrite(this._heartbeatsCache)):(this._heartbeatsCache.heartbeats=[],this._storage.overwrite(this._heartbeatsCache)),r}catch(n){return I.warn(n),""}}};function jt(){return new Date().toISOString().substring(0,10)}function ri(t,e=si){let n=[],s=t.slice();for(let i of t){let r=n.find(o=>o.agent===i.agent);if(r){if(r.dates.push(i.date),zt(n)>e){r.dates.pop();break}}else if(n.push({agent:i.agent,dates:[i.date]}),zt(n)>e){n.pop();break}s=s.slice(1)}return{heartbeatsToSend:n,unsentEntries:s}}var Ve=class{constructor(e){this.app=e,this._canUseIndexedDBPromise=this.runIndexedDBEnvironmentCheck()}async runIndexedDBEnvironmentCheck(){return Y()?Dt().then(()=>!0).catch(()=>!1):!1}async read(){if(await this._canUseIndexedDBPromise){let n=await ni(this.app);return n!=null&&n.heartbeats?n:{heartbeats:[]}}else return{heartbeats:[]}}async overwrite(e){var s;if(await this._canUseIndexedDBPromise){let i=await this.read();return Wt(this.app,{lastSentHeartbeatDate:(s=e.lastSentHeartbeatDate)!=null?s:i.lastSentHeartbeatDate,heartbeats:e.heartbeats})}else return}async add(e){var s;if(await this._canUseIndexedDBPromise){let i=await this.read();return Wt(this.app,{lastSentHeartbeatDate:(s=e.lastSentHeartbeatDate)!=null?s:i.lastSentHeartbeatDate,heartbeats:[...i.heartbeats,...e.heartbeats]})}else return}};function zt(t){return Ie(JSON.stringify({version:2,heartbeats:t})).length}function oi(t){if(t.length===0)return-1;let e=0,n=t[0].date;for(let s=1;s<t.length;s++)t[s].date<n&&(n=t[s].date,e=s);return e}function ai(t){U(new S("platform-logger",e=>new Fe(e),"PRIVATE")),U(new S("heartbeat",e=>new Ge(e),"PRIVATE")),O(Ue,Gt,t),O(Ue,Gt,"esm2020"),O("fire-js","")}var We="firebase-js-sdk-policy",ci=["https://www.googletagmanager.com/gtag/js","https://apis.google.com/js/api.js","https://www.google.com/recaptcha/api.js","https://www.google.com/recaptcha/enterprise.js"],ce,Jt=!1;function Xt(t){if(!ci.some(n=>t.startsWith(n)&&(t.length===n.length||t.charAt(n.length)==="?")))throw new TypeError(`Firebase: Refusing to load untrusted script URL: ${t}`);return t}function li(){if(ce===void 0){ce=null;let t=typeof window!="undefined"?window.trustedTypes:void 0;if(t!=null&&t.createPolicy)try{ce=t.createPolicy(We,{createScriptURL:Xt})}catch{Jt=!0}}return ce}function Qt(t,e){Xt(e);let n=li();if(n){t.src=n.createScriptURL(e);return}try{t.src=e}catch(s){throw Jt&&I.error(`Unable to load ${e} because this page requires Trusted Types for scripts but does not allow the "${We}" Trusted Types policy. To fix this, add "${We}" to the trusted-types directive of the page's Content-Security-Policy.`),s}}ai("");var ui="firebase",di="13.5.1";O(ui,di,"app");var qe=new Map,on={activated:!1,tokenObservers:[]},fi={initialized:!1,enabled:!1};function g(t){return qe.get(t)||{...on}}function hi(t,e){return qe.set(t,e),qe.get(t)}function ge(){return fi}var an="https://content-firebaseappcheck.googleapis.com/v1";var pi="exchangeRecaptchaEnterpriseToken",mi="exchangeDebugToken",Zt={RETRIAL_MIN_WAIT:30*1e3,RETRIAL_MAX_WAIT:960*1e3},cn=60*1e3,gi=1440*60*1e3;var Ke=class{constructor(e,n,s,i,r){if(this.operation=e,this.retryPolicy=n,this.getWaitDuration=s,this.lowerBound=i,this.upperBound=r,this.generation=0,this.running=!1,this.timeoutId=null,this.dueAt=null,this.nextErrorWaitInterval=i,i>r)throw new Error("Proactive refresh lower bound greater than upper bound!")}start(){this.stop(),this.nextErrorWaitInterval=this.lowerBound,this.running=!0,this.schedule(!0,this.generation)}stop(){this.running=!1,this.generation++,this.timeoutId!==null&&(clearTimeout(this.timeoutId),this.timeoutId=null),this.dueAt=null}isRunning(){return this.running}reschedule(){!this.running||this.timeoutId===null||(clearTimeout(this.timeoutId),this.timeoutId=null,this.dueAt=null,this.schedule(!0,this.generation))}syncTimer(e){if(!this.running||this.timeoutId===null||this.dueAt===null)return;e!==void 0&&e>this.dueAt&&(this.dueAt=e),clearTimeout(this.timeoutId);let n=this.dueAt-Date.now();if(n<=0){this.timeoutId=null,this.dueAt=null,this.run(this.generation);return}let s=this.generation;this.timeoutId=setTimeout(()=>{this.timeoutId=null,this.dueAt=null,this.run(s)},n)}isCurrentRun(e){return this.running&&e===this.generation}schedule(e,n){if(!this.isCurrentRun(n))return;let s=this.getNextRun(e);this.isCurrentRun(n)&&(this.dueAt=Date.now()+s,this.timeoutId=setTimeout(()=>{this.timeoutId=null,this.dueAt=null,this.run(n)},s))}async run(e){if(this.isCurrentRun(e))try{await this.operation(()=>this.isCurrentRun(e)),this.schedule(!0,e)}catch(n){if(!this.isCurrentRun(e))return;this.retryPolicy(n)?this.schedule(!1,e):e===this.generation&&this.stop()}}getNextRun(e){if(e)return this.nextErrorWaitInterval=this.lowerBound,this.getWaitDuration();{let n=this.nextErrorWaitInterval;return this.nextErrorWaitInterval*=2,this.nextErrorWaitInterval>this.upperBound&&(this.nextErrorWaitInterval=this.upperBound),Math.max(n,this.getWaitDuration(n))}}};var Ei={"already-initialized":"You have already called initializeAppCheck() for FirebaseApp {$appName} with different options. To avoid this error, call initializeAppCheck() with the same options as when it was originally called. This will return the already initialized instance.","use-before-activation":"App Check is being used before initializeAppCheck() is called for FirebaseApp {$appName}. Call initializeAppCheck() before instantiating other Firebase services.","fetch-network-error":"Fetch failed to connect to a network. Check Internet connection. Original error: {$originalErrorMessage}.","fetch-parse-error":"Fetch client could not parse response. Original error: {$originalErrorMessage}.","fetch-status-error":"Fetch server returned an HTTP error status. HTTP status: {$httpStatus}.","storage-open":"Error thrown when opening storage. Original error: {$originalErrorMessage}.","storage-get":"Error thrown when reading from storage. Original error: {$originalErrorMessage}.","storage-set":"Error thrown when writing to storage. Original error: {$originalErrorMessage}.","recaptcha-error":"ReCAPTCHA error.","initial-throttle":"{$httpStatus} error. Attempts allowed again after {$time}",throttled:"Requests throttled due to previous {$httpStatus} error. Attempts allowed again after {$time}","exchange-timeout":"Timed out after {$timeoutMillis} ms waiting for an App Check token.","app-deleted":"This App Check instance was deleted with deleteApp()."},y=new G("appCheck","AppCheck",Ei);function Ye(t=!1){var n;let e=t?(n=self.grecaptcha)==null?void 0:n.enterprise:self.grecaptcha;return typeof(e==null?void 0:e.ready)=="function"?e:void 0}function he(t){return typeof(t==null?void 0:t.render)=="function"&&typeof(t==null?void 0:t.execute)=="function"}function Qe(t){if(!g(t).activated)throw y.create("use-before-activation",{appName:t.name})}function Z(){return y.create("exchange-timeout",{timeoutMillis:cn})}function Q(t){if(t!=null&&t.aborted)throw Z()}function Ee(){return{document:typeof document!="undefined"?document:void 0,navigator:typeof navigator!="undefined"?navigator:void 0,window:typeof window!="undefined"?window:void 0,self:typeof self!="undefined"?self:void 0,location:typeof location!="undefined"?location:void 0,isBrowserExtension:kt()}}function _i(t){var n;let e=(n=t.location)==null?void 0:n.protocol;return e==="http:"||e==="https:"||!!t.isBrowserExtension||!!t.navigator&&"connection"in t.navigator}function Ze(t=Ee()){var e;return((e=t.document)==null?void 0:e.visibilityState)==="hidden"}function ee(t=Ee()){var e;return((e=t.navigator)==null?void 0:e.onLine)===!1&&_i(t)}function en(t=Ee()){return Ze(t)||ee(t)}function bi(t){if(t.window&&typeof t.window.addEventListener=="function"&&typeof t.window.removeEventListener=="function")return t.window;if(t.self&&typeof t.self.addEventListener=="function"&&typeof t.self.removeEventListener=="function")return t.self}function yi(t,e=Ee()){let n=[];if(e.document&&typeof e.document.addEventListener=="function"&&typeof e.document.removeEventListener=="function"){let i=e.document;i.addEventListener("visibilitychange",t),n.push(()=>{i.removeEventListener("visibilitychange",t)})}let s=bi(e);return s&&(s.addEventListener("online",t),s.addEventListener("offline",t),n.push(()=>{s.removeEventListener("online",t),s.removeEventListener("offline",t)})),()=>{for(let i of n)i()}}function ln(t){let e=Math.round(t/1e3),n=Math.floor(e/(3600*24)),s=Math.floor((e-n*3600*24)/3600),i=Math.floor((e-n*3600*24-s*3600)/60),r=e-n*3600*24-s*3600-i*60,o="";return n&&(o+=de(n)+"d:"),s&&(o+=de(s)+"h:"),o+=de(i)+"m:"+de(r)+"s",o}function de(t){return t===0?"00":t>=10?t.toString():"0"+t}async function et({url:t,body:e},n,s){let i={"Content-Type":"application/json"},r=n.getImmediate({optional:!0});if(r){let d=await r.getHeartbeatsHeader();d&&(i["X-Firebase-Client"]=d)}let o={method:"POST",body:JSON.stringify(e),headers:i,signal:s};Q(s);let a;try{a=await fetch(t,o)}catch(d){throw y.create("fetch-network-error",{originalErrorMessage:d==null?void 0:d.message})}if(a.status!==200)throw y.create("fetch-status-error",{httpStatus:a.status});let c;try{c=await a.json()}catch(d){throw y.create("fetch-parse-error",{originalErrorMessage:d==null?void 0:d.message})}let l=c.ttl.match(/^([\d.]+)(s)$/);if(!l||!l[2]||isNaN(Number(l[1])))throw y.create("fetch-parse-error",{originalErrorMessage:`ttl field (timeToLive) is not in standard Protobuf Duration format: ${c.ttl}`});let f=Number(l[1])*1e3,u=Date.now();return{token:c.token,expireTimeMillis:u+f,issuedAtTimeMillis:u}}function wi(t,e){let{projectId:n,appId:s,apiKey:i}=t.options;return{url:`${an}/projects/${n}/apps/${s}:${pi}?key=${i}`,body:{recaptcha_enterprise_token:e}}}function un(t,e){let{projectId:n,appId:s,apiKey:i}=t.options;return{url:`${an}/projects/${n}/apps/${s}:${mi}?key=${i}`,body:{debug_token:e}}}var Ai="firebase-app-check-database",Ti=1,te="firebase-app-check-store",dn="debug-token",fe=null;function fn(){return fe||(fe=new Promise((t,e)=>{try{let n=indexedDB.open(Ai,Ti);n.onsuccess=s=>{t(s.target.result)},n.onerror=s=>{var i;e(y.create("storage-open",{originalErrorMessage:(i=s.target.error)==null?void 0:i.message}))},n.onupgradeneeded=s=>{let i=s.target.result;s.oldVersion===0&&i.createObjectStore(te,{keyPath:"compositeKey"})}}catch(n){e(y.create("storage-open",{originalErrorMessage:n==null?void 0:n.message}))}}),fe)}function Si(t){return pn(mn(t))}function Ri(t,e){return hn(mn(t),e)}function Ci(t){return hn(dn,t)}function Oi(){return pn(dn)}async function hn(t,e){let s=(await fn()).transaction(te,"readwrite"),r=s.objectStore(te).put({compositeKey:t,value:e});return new Promise((o,a)=>{r.onsuccess=l=>{o()};let c=l=>{var f;a(y.create("storage-set",{originalErrorMessage:(f=l.target.error)==null?void 0:f.message}))};s.onerror=c,s.onabort=c})}async function pn(t){let n=(await fn()).transaction(te,"readonly"),i=n.objectStore(te).get(t);return new Promise((r,o)=>{i.onsuccess=c=>{let l=c.target.result;r(l?l.value:void 0)};let a=c=>{var l;o(y.create("storage-get",{originalErrorMessage:(l=c.target.error)==null?void 0:l.message}))};n.onerror=a,n.onabort=a})}function mn(t){return`${t.options.appId}-${t.name}`}var B=new F("@firebase/app-check");async function tt(t){if(Y()){let e;try{e=await Si(t)}catch(n){B.warn(`Failed to read token from IndexedDB. Error: ${n}`)}return e}}function Ii(t,e){return Y()?Ri(t,e).catch(n=>{B.warn(`Failed to write token to IndexedDB. Error: ${n}`)}):Promise.resolve()}async function vi(t){let e;try{e=await Oi()}catch{}if(e)return e;{let n=crypto.randomUUID(),s=`To use this token for app debugging, register it with your project.

Firebase App Check debug token: ${n}

`,i=t==null?void 0:t.options.appId,r=t==null?void 0:t.options.projectId;return r&&i?s+=`You can do so in the Firebase Console:
https://console.firebase.google.com/project/${r}/appcheck/apps?selectedAppId=${i}

Or using the Firebase CLI:
firebase appcheck:debugtokens:create ${n} --project ${r} --app ${i}

`:s+=`You will need to add it to your app's App Check settings in the Firebase Console for it to work.

`,s+=`Note: To keep your project secure, please revoke and delete this token using the
Firebase Console or the CLI (\`firebase appcheck:debugtokens:delete\`) when you finish debugging.

Warning: This debug token is a secret and should not be shared or uploaded to source code.

Debug Token Guide: https://firebase.google.com/docs/app-check/web/debug-provider
Firebase CLI install instructions: https://firebase.google.com/docs/cli
`,console.log(s),Ci(n).catch(o=>B.warn(`Failed to persist debug token to IndexedDB. Error: ${o}`)),n}}function nt(){return ge().enabled}async function st(){let t=ge();if(t.enabled&&t.token)return t.token.promise;throw Error(`
            Can't get debug token in production mode.
        `)}function ki(t){let e=K(),n=ge();if(n.initialized=!0,typeof e.FIREBASE_APPCHECK_DEBUG_TOKEN!="string"&&e.FIREBASE_APPCHECK_DEBUG_TOKEN!==!0)return;n.enabled=!0;let s=new D;n.token=s,typeof e.FIREBASE_APPCHECK_DEBUG_TOKEN=="string"?s.resolve(e.FIREBASE_APPCHECK_DEBUG_TOKEN):s.resolve(vi(t))}var Di={error:"UNKNOWN_ERROR"};function Ni(t){return se.encodeString(JSON.stringify(t),!1)}function _e(t,e,{fromExchange:n}){var i;let s=g(t);s.deleted||(s.token=e,s.wasLastFailureWhenHiddenOrOffline=!1,n&&(s.allowRequestsAfter=void 0),wn(t,{token:e.token}),(i=s.tokenRefresher)==null||i.reschedule())}function gn(t){var e,n;if(t instanceof R&&(t.code==="appCheck/throttled"||t.code==="appCheck/initial-throttle")){let s=(e=t.customData)==null?void 0:e.allowRequestsAfter;return{httpStatus:Number((n=t.customData)==null?void 0:n.httpStatus),allowRequestsAfter:typeof s=="number"?s:void 0}}}function En(t){let e=gn(t);return e!==void 0&&(e.httpStatus===403||e.httpStatus===404)}function Li(t,e){let{token:n}=g(t);wn(t,n&&T(n)?{token:n.token,internalError:e}:W(e))}function L(){return y.create("app-deleted")}function tn(t,e){let{app:n}=t,s=g(n),i=en(),r=new D,o=new AbortController,a=()=>{clearTimeout(c),s.inFlightExchange===f&&(s.inFlightExchange=void 0)},c=setTimeout(()=>{a(),r.reject(Z()),o.abort()},cn),l=()=>{a(),r.reject(L()),o.abort()},f={promise:r.promise.catch(u=>{var d,E;if(a(),!s.deleted){let m=gn(u);(m==null?void 0:m.allowRequestsAfter)!==void 0&&(s.allowRequestsAfter=m.allowRequestsAfter);let _=En(u);Li(n,u),s.deleted||((f.onlineDuringExchange||i&&!en())&&!_&&!ee()&&((d=s.tokenRefresher)!=null&&d.isRunning())?(s.wasLastFailureWhenHiddenOrOffline=!1,s.tokenRefresher.start()):(m==null?void 0:m.allowRequestsAfter)!==void 0&&((E=s.tokenRefresher)==null||E.syncTimer(m.allowRequestsAfter+1)))}throw u}).finally(a),cancel:l};return s.inFlightExchange=f,(async()=>{var u;try{let d=await e(o.signal);if(o.signal.aborted||s.deleted)return;a();let E=Ii(n,d);if(_e(n,d,{fromExchange:!0}),s.deleted){r.reject(L());return}let m=(u=s.pendingWriteCancels)!=null?u:s.pendingWriteCancels=new Set;m.add(l);try{await E}finally{m.delete(l)}if(o.signal.aborted||s.deleted){r.reject(L());return}r.resolve(d)}catch(d){r.reject(d)}})(),f.promise}async function _n(t,e=!1,n=!1){var c,l,f;let s=t.app;Qe(s);let i=g(s);if(i.deleted)return W(L());i.tokenRefresher&&pe(t);let r=i.token,o;if(r&&!T(r)&&(i.token=void 0,r=void 0),!r&&!e){if(i.cachedTokenPromise)await i.cachedTokenPromise,r=i.token&&T(i.token)?i.token:void 0;else if(!i.inFlightExchange){let u=await tt(s);if(i.deleted)return W(L());i.token&&T(i.token)?r=i.token:u&&T(u)&&(_e(s,u,{fromExchange:!1}),r=u)}}if(i.deleted)return W(L());if(!e&&r&&T(r))return{token:r.token};try{let u=(c=i.inFlightExchange)==null?void 0:c.promise;if(!u)if(nt()){let d=await st();if(i.deleted)return W(L());u=(f=(l=i.inFlightExchange)==null?void 0:l.promise)!=null?f:tn(t,E=>et(un(s,d),t.heartbeatServiceProvider,E))}else u=tn(t,d=>i.provider.getToken(!1,d));r=await u}catch(u){u.code==="appCheck/throttled"||u.code==="appCheck/initial-throttle"?B.warn(u.message):n&&!i.deleted&&B.error(u),o=u}if(i.deleted)return W(L());if(!o&&r)return{token:r.token};let a=i.token&&T(i.token)?i.token:r;return a&&T(a)?{token:a.token,internalError:o}:W(o)}async function Pi(t){let e=t.app;Qe(e);let{provider:n,deleted:s}=g(e);if(s)throw L();if(nt()){let i=await st(),r=un(e,i);r.body.limited_use=!0;let{token:o}=await et(r,t.heartbeatServiceProvider);return{token:o}}else{let{token:i}=await n.getToken(!0);return{token:i}}}function bn(t,e,n,s){let{app:i}=t,r=g(i);if(r.deleted)return;let o={next:n,error:s,type:e};if(r.tokenObservers=[...r.tokenObservers,o],r.token&&T(r.token)){let a=r.token;Promise.resolve().then(()=>{r.deleted||!r.tokenObservers.includes(o)||(n({token:a.token}),pe(t))}).catch(()=>{})}Promise.resolve(r.cachedTokenPromise).then(()=>pe(t))}function yn(t,e){var i;let n=g(t),s=n.tokenObservers.filter(r=>r.next!==e);s.length===0&&((i=n.tokenRefresher)!=null&&i.isRunning())&&n.tokenRefresher.stop(),n.tokenObservers=s}function Mi(t){let e=g(t.app);e.deleted||e.eventListenersCleanup||(e.eventListenersCleanup=yi(n=>{let s=g(t.app),i=(n==null?void 0:n.type)==="online"?"online":(n==null?void 0:n.type)==="visibilitychange"&&!Ze()?"visible":void 0;i==="online"&&s.inFlightExchange&&(s.inFlightExchange.onlineDuringExchange=!0),s.tokenRefresher&&pe(t,{trigger:i})}))}function pe(t,{trigger:e}={}){var r;let{app:n}=t,s=g(n);if(s.deleted)return;if(!(!!s.isTokenAutoRefreshEnabled&&s.tokenObservers.length>0)){(r=s.tokenRefresher)!=null&&r.isRunning()&&s.tokenRefresher.stop();return}if(s.tokenRefresher||(s.tokenRefresher=Fi(t)),ee()){s.tokenRefresher.isRunning()&&s.tokenRefresher.stop();return}s.tokenRefresher.isRunning()?e&&!s.inFlightExchange&&(e==="online"||s.wasLastFailureWhenHiddenOrOffline?(s.wasLastFailureWhenHiddenOrOffline=!1,s.tokenRefresher.start()):s.tokenRefresher.syncTimer()):(s.wasLastFailureWhenHiddenOrOffline=!1,s.tokenRefresher.start())}function xi(t){var n,s,i;let e=g(t);if(e.deleted=!0,e.token=void 0,e.cachedTokenPromise=void 0,(n=e.eventListenersCleanup)==null||n.call(e),e.eventListenersCleanup=void 0,(s=e.tokenRefresher)!=null&&s.isRunning()&&e.tokenRefresher.stop(),e.tokenRefresher=void 0,(i=e.inFlightExchange)==null||i.cancel(),e.pendingWriteCancels){for(let r of[...e.pendingWriteCancels])r();e.pendingWriteCancels.clear()}}function ze(t){let e=t.issuedAtTimeMillis+(t.expireTimeMillis-t.issuedAtTimeMillis)*.5+3e5,n=t.expireTimeMillis-300*1e3;return Math.min(e,n)}function Fi(t){let{app:e}=t;return new Ke(async n=>{var a;let s=g(e),i=()=>{var c;return s.deleted||!n()?!0:ee()?((c=s.tokenRefresher)==null||c.stop(),!0):!!(s.token&&T(s.token)&&ze(s.token)>Date.now())};if(i())return;if(!s.inFlightExchange){if(s.cachedTokenPromise){if(await s.cachedTokenPromise,i())return}else{let c=s.token,l=await tt(e);if(i())return;if(l&&T(l)){let f=ze(l)>Date.now();if((!s.token||!T(s.token)||f&&s.token===c&&l.expireTimeMillis>s.token.expireTimeMillis)&&(_e(e,l,{fromExchange:!1}),f||i()))return}}if(s.allowRequestsAfter!==void 0&&Date.now()<=s.allowRequestsAfter)return}let r=await _n(t,!0);if(s.deleted||!n())return;let o=(a=r.error)!=null?a:r.internalError;if(o)throw o},n=>{let s=g(e);return ee()?(s.wasLastFailureWhenHiddenOrOffline=!1,!1):(s.wasLastFailureWhenHiddenOrOffline=En(n)?!1:Ze(),!0)},n=>{let s=g(e),i=s.allowRequestsAfter!==void 0?Math.max(0,s.allowRequestsAfter+1-Date.now()):0;if(n!==void 0)return Math.max(n,i);let r=s.token?Math.max(0,ze(s.token)-Date.now()):0;return Math.max(i,r)},Zt.RETRIAL_MIN_WAIT,Zt.RETRIAL_MAX_WAIT)}function wn(t,e){let n=g(t).tokenObservers;for(let s of n)try{if(s.type==="EXTERNAL"&&e.error!=null)s.error(e.error);else{if(s.type==="INTERNAL"&&(e.error!=null||e.internalError!=null))continue;s.next(e)}}catch{}}function T(t){return t.expireTimeMillis-Date.now()>0}function W(t){return{token:Ni(Di),error:t}}var Je=class{constructor(e,n){this.app=e,this.heartbeatServiceProvider=n}_delete(){let{tokenObservers:e}=g(this.app);for(let n of e)yn(this.app,n.next);return xi(this.app),Promise.resolve()}};function Ui(t,e){return new Je(t,e)}function Bi(t){return{getToken:e=>_n(t,e),getLimitedUseToken:()=>Pi(t),addTokenListener:e=>bn(t,"INTERNAL",e),removeTokenListener:e=>yn(t.app,e)}}var Hi="@firebase/app-check",$i="0.14.0";var Gi="https://www.google.com/recaptcha/api.js",Vi="https://www.google.com/recaptcha/enterprise.js",Wi="https://www.gstatic.com/recaptcha/",Xe=new WeakMap;function ji(t,e){return An(t,e,!0)}function An(t,e,n,s=!1){let i=new D;i.promise.catch(()=>{});let r=g(t);r.reCAPTCHAState={initialized:i,siteKey:e,isEnterprise:n,successCount:0,errorCount:0,initFailed:!1};let o,a,c,l=()=>{Xe.delete(i),a&&c&&(a.removeEventListener("error",c),c=void 0)},f=m=>{var _;l(),((_=g(t).reCAPTCHAState)==null?void 0:_.initialized)===i&&(m&&(o==null||o.remove()),a==null||a.remove()),o=void 0,a=void 0,zi(t,i)};Xe.set(i,()=>f(!0));let u=qi(t),d=Ye(n);if(s?he(d):!!d)nn(t,e,n,d,u,i,l,()=>f(!0));else{let m=n?Vi+"?render=explicit":Gi,_=new Set(Array.from(document.scripts));o=Ji(m,()=>{var $,Tt;if((($=g(t).reCAPTCHAState)==null?void 0:$.initialized)!==i||(Tt=g(t).reCAPTCHAState)!=null&&Tt.initFailed){l();return}let M=Ye(n);if(!M){f(!0);return}he(M)||(a=Array.from(document.scripts).find(Re=>!_.has(Re)&&Re!==o&&Re.src.startsWith(Wi)),a&&(c=()=>{f(!0)},a.addEventListener("error",c,{once:!0}))),nn(t,e,n,M,u,i,l,()=>f(!0))},()=>{f(!1)})}return i.promise}function zi(t,e){let n=g(t).reCAPTCHAState;(n==null?void 0:n.initialized)===e&&(n.initFailed=!0),e.reject(y.create("recaptcha-error"))}function nn(t,e,n,s,i,r,o,a){s.ready(()=>{var f;let c=g(t).reCAPTCHAState;if((c==null?void 0:c.initialized)!==r||c.initFailed)return;let l=he(s)?s:(f=Ye(n))!=null?f:s;if(!he(l)){a();return}try{Yi(t,e,l,i),o(),r.resolve(l)}catch(u){B.warn(`Failed to render reCAPTCHA widget: ${(u==null?void 0:u.message)||u}`),a()}})}function sn(t,e,n){return e?e.aborted?(t.catch(()=>{}),Promise.reject(Z())):new Promise((s,i)=>{let r=()=>{i(Z()),n==null||n()};e.addEventListener("abort",r,{once:!0}),t.then(o=>{e.removeEventListener("abort",r),s(o)},o=>{e.removeEventListener("abort",r),i(o)})}):t}function qi(t){let e=`fire_app_check_${t.name}`;if(!document.getElementById(e)){let n=document.createElement("div");n.id=e,n.style.display="none",(document.body||document.documentElement).appendChild(n)}return e}async function Ki(t,e){var f,u,d,E;Qe(t),Q(e);let n=g(t).reCAPTCHAState;n.initFailed&&n.siteKey&&(An(t,n.siteKey,!!n.isEnterprise,!0).catch(()=>{}),n=g(t).reCAPTCHAState);let s=n.initialized,i=await sn(s.promise,e,()=>{var m;(m=Xe.get(s))==null||m()});Q(e);let r=g(t).reCAPTCHAState,o=(f=r.successCount)!=null?f:0,a=(u=r.errorCount)!=null?u:0,c=await sn(new Promise((m,_)=>{let M=g(t).reCAPTCHAState;i.ready(()=>{if(e!=null&&e.aborted){_(Z());return}try{i.execute(M.widgetId,{action:"fire_app_check"}).then(m,$=>{_(y.create("recaptcha-error"))})}catch{_(y.create("recaptcha-error"))}})}),e);Q(e);let l=g(t).reCAPTCHAState;if(((d=l==null?void 0:l.successCount)!=null?d:0)<=o||((E=l==null?void 0:l.errorCount)!=null?E:0)!==a)throw l&&!l.hasWarnedOnRejectedToken&&(l.hasWarnedOnRejectedToken=!0,B.warn("reCAPTCHA did not report a successful attestation for this request; skipping the App Check token exchange.")),y.create("recaptcha-error");return l&&(l.hasWarnedOnRejectedToken=!1),c}function Yi(t,e,n,s){let i=n.render(s,{sitekey:e,size:"invisible",callback:()=>{var a;let o=g(t).reCAPTCHAState;o&&(o.successCount=((a=o.successCount)!=null?a:0)+1)},"error-callback":()=>{var a;let o=g(t).reCAPTCHAState;o&&(o.errorCount=((a=o.errorCount)!=null?a:0)+1)}}),r=g(t);r.reCAPTCHAState={...r.reCAPTCHAState,widgetId:i}}function Ji(t,e,n){let s=document.createElement("script");return Qt(s,t),s.onload=e,s.onerror=()=>{s.remove(),n()},document.head.appendChild(s),s}var me=class t{constructor(e){this._siteKey=e,this._throttleData=null}async getToken(e=!1,n){var r,o;Qi(this._throttleData);let s=await Ki(this._app,n);Q(n);let i;try{let a=wi(this._app,s);e&&(a.body.limited_use=!0),i=await et(a,this._heartbeatServiceProvider,n)}catch(a){throw!(n!=null&&n.aborted)&&((r=a.code)!=null&&r.includes("fetch-status-error"))?(this._throttleData=Xi(Number((o=a.customData)==null?void 0:o.httpStatus),this._throttleData),y.create("initial-throttle",{time:ln(this._throttleData.allowRequestsAfter-Date.now()),httpStatus:this._throttleData.httpStatus,allowRequestsAfter:this._throttleData.allowRequestsAfter})):a}return n!=null&&n.aborted||(this._throttleData=null),i}initialize(e){this._app=e,this._heartbeatServiceProvider=X(e,"heartbeat"),ji(e,this._siteKey).catch(()=>{})}isEqual(e){return e instanceof t?this._siteKey===e._siteKey:!1}};function Xi(t,e){if(t===404||t===403)return{backoffCount:1,allowRequestsAfter:Date.now()+gi,httpStatus:t};{let n=e?e.backoffCount:0,s=Nt(n,1e3,2);return{backoffCount:n+1,allowRequestsAfter:Date.now()+s,httpStatus:t}}}function Qi(t){if(t&&Date.now()-t.allowRequestsAfter<=0)throw y.create("throttled",{time:ln(t.allowRequestsAfter-Date.now()),httpStatus:t.httpStatus,allowRequestsAfter:t.allowRequestsAfter})}function Tn(t=ue(),e){var i;t=re(t);let n=X(t,"app-check");if(ge().initialized||ki(t),nt()&&st().then(r=>{console.log(`Firebase App Check debug token: ${r}`)}),n.isInitialized()){let r=n.getImmediate(),o=n.getOptions();if(o&&!!o.isTokenAutoRefreshEnabled==!!e.isTokenAutoRefreshEnabled&&((i=o.provider)!=null&&i.isEqual(e.provider)))return r;throw y.create("already-initialized",{appName:t.name})}Zi(t,e.provider,e.isTokenAutoRefreshEnabled);let s=n.initialize({options:e});return Mi(s),g(t).isTokenAutoRefreshEnabled&&bn(s,"INTERNAL",()=>{}),s}function Zi(t,e,n=!1){let s=hi(t,{...on});s.activated=!0,s.provider=e;let i=tt(t).then(r=>(!s.deleted&&!s.token&&r&&T(r)&&_e(t,r,{fromExchange:!1}),r)).finally(()=>{s.cachedTokenPromise===i&&(s.cachedTokenPromise=void 0)});s.cachedTokenPromise=i,s.isTokenAutoRefreshEnabled=n&&t.automaticDataCollectionEnabled,!t.automaticDataCollectionEnabled&&n&&B.warn("`isTokenAutoRefreshEnabled` is true but `automaticDataCollectionEnabled` was set to false during `initializeApp()`. This blocks automatic token refresh."),s.provider.initialize(t)}var er="app-check",rn="app-check-internal";function tr(){U(new S(er,t=>{let e=t.getProvider("app").getImmediate(),n=t.getProvider("heartbeat");return Ui(e,n)},"PUBLIC").setInstantiationMode("EXPLICIT").setInstanceCreatedCallback((t,e,n)=>{t.getProvider(rn).initialize()})),U(new S(rn,t=>{let e=t.getProvider("app-check").getImmediate();return Bi(e)},"PUBLIC").setInstantiationMode("EXPLICIT")),O(Hi,$i)}tr();var Sn="@firebase/ai",ct="3.2.0";var q="AI",nr="global",sr="firebasevertexai.googleapis.com",ye="v1beta",Rn=ct,ir="gl-js",rr="hybrid",or=180*1e3,ar="gemini-3.5-flash-lite";var p=class t extends R{constructor(e,n,s){let i=q,r=`${i}/${e}`,o=`${i}: ${n} (${r})`;super(e,o),this.code=e,this.customErrorData=s,Error.captureStackTrace&&Error.captureStackTrace(this,t),Object.setPrototypeOf(this,t.prototype),this.toString=()=>o}};var Cn=["user","model","function","system"];var Nn={HARM_SEVERITY_NEGLIGIBLE:"HARM_SEVERITY_NEGLIGIBLE",HARM_SEVERITY_LOW:"HARM_SEVERITY_LOW",HARM_SEVERITY_MEDIUM:"HARM_SEVERITY_MEDIUM",HARM_SEVERITY_HIGH:"HARM_SEVERITY_HIGH",HARM_SEVERITY_UNSUPPORTED:"HARM_SEVERITY_UNSUPPORTED"};var A={STOP:"STOP",MAX_TOKENS:"MAX_TOKENS",SAFETY:"SAFETY",RECITATION:"RECITATION",OTHER:"OTHER",BLOCKLIST:"BLOCKLIST",PROHIBITED_CONTENT:"PROHIBITED_CONTENT",SPII:"SPII",MALFORMED_FUNCTION_CALL:"MALFORMED_FUNCTION_CALL",IMAGE_SAFETY:"IMAGE_SAFETY",IMAGE_PROHIBITED_CONTENT:"IMAGE_PROHIBITED_CONTENT",IMAGE_OTHER:"IMAGE_OTHER",NO_IMAGE:"NO_IMAGE",IMAGE_RECITATION:"IMAGE_RECITATION",LANGUAGE:"LANGUAGE",UNEXPECTED_TOOL_CALL:"UNEXPECTED_TOOL_CALL",TOO_MANY_TOOL_CALLS:"TOO_MANY_TOOL_CALLS",MISSING_THOUGHT_SIGNATURE:"MISSING_THOUGHT_SIGNATURE",MALFORMED_RESPONSE:"MALFORMED_RESPONSE"};var v={PREFER_ON_DEVICE:"prefer_on_device",ONLY_ON_DEVICE:"only_on_device",ONLY_IN_CLOUD:"only_in_cloud",PREFER_IN_CLOUD:"prefer_in_cloud"},lt={ON_DEVICE:"on_device",IN_CLOUD:"in_cloud"};var h={ERROR:"error",REQUEST_ERROR:"request-error",RESPONSE_ERROR:"response-error",FETCH_ERROR:"fetch-error",SESSION_CLOSED:"session-closed",INVALID_CONTENT:"invalid-content",API_NOT_ENABLED:"api-not-enabled",ALREADY_INITIALIZED:"already-initialized",INVALID_SCHEMA:"invalid-schema",NO_API_KEY:"no-api-key",NO_APP_ID:"no-app-id",NO_MODEL:"no-model",NO_PROJECT_ID:"no-project-id",PARSE_FAILED:"parse-failed",UNSUPPORTED:"unsupported",DEVICE_MODEL_NOT_INITIALIZED:"device-model-not-initialized"};var P={AGENT_PLATFORM:"AGENT_PLATFORM",GOOGLE_AI:"GOOGLE_AI"};var we=class{constructor(e){this.backendType=e}},z=class extends we{constructor(){super(P.GOOGLE_AI)}_getModelPath(e,n){return`/${ye}/projects/${e}/${n}`}_getTemplatePath(e,n){return`/${ye}/projects/${e}/templates/${n}`}},Ae=class extends we{constructor(e){super(P.AGENT_PLATFORM),this.location=nr,e&&(this.location=e)}_getModelPath(e,n){return`/${ye}/projects/${e}/locations/${this.location}/${n}`}_getTemplatePath(e,n){return`/${ye}/projects/${e}/locations/${this.location}/templates/${n}`}};function cr(t){if(t instanceof z)return`${q}/googleai`;if(t instanceof Ae)return`${q}/agentplatform/${t.location}`;throw new p(h.ERROR,`Invalid backend: ${JSON.stringify(t.backendType)}`)}function lr(t){let e=t.split("/");if(e[0]!==q)throw new p(h.ERROR,`Invalid instance identifier, unknown prefix '${e[0]}'`);switch(e[1]){case"agentplatform":let s=e[2];if(!s)throw new p(h.ERROR,`Invalid instance identifier, unknown location '${t}'`);return new Ae(s);case"googleai":return new z;default:throw new p(h.ERROR,`Invalid instance identifier string: '${t}'`)}}var w=new F("@firebase/ai"),H;(function(t){t.UNAVAILABLE="unavailable",t.DOWNLOADABLE="downloadable",t.DOWNLOADING="downloading",t.AVAILABLE="available"})(H||(H={}));var Ln={type:"text",languages:["en"]},it=[Ln,{type:"image"}],rt=[Ln],Te=class t{constructor(e,n,s){this.languageModelProvider=e,this.mode=n,this.downloadPromise=null,this.downloadRequested=!1,this.onDeviceParams={createOptions:{expectedInputs:it,expectedOutputs:rt}},s&&(this.onDeviceParams=s,this.onDeviceParams.createOptions?(this.onDeviceParams.createOptions.expectedInputs||(this.onDeviceParams.createOptions.expectedInputs=it),this.onDeviceParams.createOptions.expectedOutputs||(this.onDeviceParams.createOptions.expectedOutputs=rt)):this.onDeviceParams.createOptions={expectedInputs:it,expectedOutputs:rt})}async isAvailable(e){return await this.getOnDeviceStatus(e)==="available"}async getOnDeviceStatus(e,n={}){var i;let s=await((i=this.languageModelProvider)==null?void 0:i.availability(this.onDeviceParams.createOptions));if(s===H.DOWNLOADABLE||s===H.DOWNLOADING){if(!this.downloadRequested)return w.debug("On-device model needs to be downloaded, but initializeDeviceModel() has not been called."),"not-initialized";if(this.downloadPromise){if(!n.waitForDownload)return"download-in-progress";w.debug("Waiting for download of LanguageModel to complete.");try{await this.downloadPromise}catch(r){throw new p(h.ERROR,r.message)}}}else if(s!==H.AVAILABLE)return w.debug(`On-device inference unavailable because availability is "${s}".`),"unavailable";return t.isOnDeviceRequest(e)?"available":(w.debug("On-device inference unavailable because request is incompatible."),"request-not-supported")}async generateContent(e){let n=await this.createSession(),s=await Promise.all(e.contents.map(t.toLanguageModelMessage)),i=await n.prompt(s,this.onDeviceParams.promptOptions);return t.toResponse(i)}async generateContentStream(e){let n=await this.createSession(),s=await Promise.all(e.contents.map(t.toLanguageModelMessage)),i=n.promptStreaming(s,this.onDeviceParams.promptOptions);return t.toStreamResponse(i)}async countTokens(e){throw new p(h.REQUEST_ERROR,"Count Tokens is not yet available for on-device model.")}static isOnDeviceRequest(e){if(e.contents.length===0)return w.debug("Empty prompt rejected for on-device inference."),!1;for(let n of e.contents){if(n.parts.some(s=>"functionResponse"in s))return w.debug("Content with a function response part rejected for on-device inference."),!1;for(let s of n.parts)if("inlineData"in s&&s.inlineData&&t.SUPPORTED_MIME_TYPES.indexOf(s.inlineData.mimeType)===-1)return w.debug(`Unsupported mime type "${s.inlineData.mimeType}" rejected for on-device inference.`),!1}return!0}async downloadIfAvailable(e){var s;let n=await((s=this.languageModelProvider)==null?void 0:s.availability(this.onDeviceParams.createOptions));return(n===H.DOWNLOADABLE||n===H.DOWNLOADING)&&this.download(e),n}download(e){var i,r;if(this.downloadPromise)return;let n={...this.onDeviceParams.createOptions};n&&!n.monitor&&e&&(n.monitor=o=>{o.addEventListener("downloadprogress",a=>{e(a.loaded)})}),this.downloadRequested=!0;let s=(i=this.languageModelProvider)==null?void 0:i.create(n);s==null||s.catch(()=>{this.downloadRequested=!1}),this.downloadPromise=(r=s==null?void 0:s.finally(()=>{this.downloadPromise=null}))!=null?r:null}static async toLanguageModelMessage(e){let n=await Promise.all(e.parts.map(t.toLanguageModelMessageContent));return{role:t.toLanguageModelMessageRole(e.role),content:n}}static async toLanguageModelMessageContent(e){if("text"in e&&typeof e.text=="string")return{type:"text",value:e.text};if("inlineData"in e&&e.inlineData){let s=await(await fetch(`data:${e.inlineData.mimeType};base64,${e.inlineData.data}`)).blob();return{type:"image",value:await createImageBitmap(s)}}throw new p(h.REQUEST_ERROR,"Processing of this Part type is not currently supported.")}static toLanguageModelMessageRole(e){return e==="model"?"assistant":"user"}async createSession(){if(!this.languageModelProvider)throw new p(h.UNSUPPORTED,"Chrome AI requested for unsupported browser version.");let e=await this.languageModelProvider.create(this.onDeviceParams.createOptions);return this.oldSession&&this.oldSession.destroy(),this.oldSession=e,e}static toResponse(e){return{json:async()=>({candidates:[{content:{parts:[{text:e}]}}]})}}static toStreamResponse(e){let n=new TextEncoder;return{body:e.pipeThrough(new TransformStream({transform(s,i){let r=JSON.stringify({candidates:[{content:{role:"model",parts:[{text:s}]}}]});i.enqueue(n.encode(`data: ${r}

`))}}))}}};Te.SUPPORTED_MIME_TYPES=["image/jpeg","image/png"];function ur(t,e,n){let i=(e||K()).LanguageModel;if(i&&t)return new Te(i,t,n)}var ut=class{constructor(e,n,s,i,r){this.app=e,this.backend=n,this._authProvider=s,this._appCheckProvider=i,this.chromeAdapterFactory=r,this._auth=null,this._appCheck=null}get auth(){return!this._auth&&this._authProvider&&(this._auth=this._authProvider.getImmediate({optional:!0})),this._auth}get appCheck(){return!this._appCheck&&this._appCheckProvider&&(this._appCheck=this._appCheckProvider.getImmediate({optional:!0})),this._appCheck}_delete(){return Promise.resolve()}set options(e){this._options=e}get options(){return this._options}};function dr(t,{instanceIdentifier:e}){if(!e)throw new p(h.ERROR,"AIService instance identifier is undefined.");let n=lr(e),s=t.getProvider("app").getImmediate(),i=t.getProvider("auth-internal"),r=t.getProvider("app-check-internal");return new ut(s,n,i,r,ur)}function fr(t){var n,s,i,r,o,a;if((s=(n=t.app)==null?void 0:n.options)!=null&&s.apiKey)if((r=(i=t.app)==null?void 0:i.options)!=null&&r.projectId){if(!((a=(o=t.app)==null?void 0:o.options)!=null&&a.appId))throw new p(h.NO_APP_ID,'The "appId" field is empty in the local Firebase config. Firebase AI requires this field to contain a valid app ID.')}else throw new p(h.NO_PROJECT_ID,'The "projectId" field is empty in the local Firebase config. Firebase AI requires this field to contain a valid project ID.');else throw new p(h.NO_API_KEY,'The "apiKey" field is empty in the local Firebase config. Firebase AI requires this field to contain a valid API key.');let e={apiKey:t.app.options.apiKey,project:t.app.options.projectId,appId:t.app.options.appId,automaticDataCollectionEnabled:t.app.automaticDataCollectionEnabled,backend:t.backend};if(qt(t.app)&&t.app.settings.appCheckToken){let c=t.app.settings.appCheckToken;e.getAppCheckToken=()=>Promise.resolve({token:c})}else e.getAppCheckToken=async()=>{var l;let c=t.appCheck;if(c)return(l=t.options)!=null&&l.useLimitedUseAppCheckTokens?c.getLimitedUseToken():c.getToken()};return e.getAuthToken=async()=>{let c=t.auth;return c?c.getToken():null},e}var dt=class t{constructor(e,n){this._apiSettings=fr(e),this.model=t.normalizeModelName(n,this._apiSettings.backend.backendType)}static normalizeModelName(e,n){return n===P.GOOGLE_AI?t.normalizeGoogleAIModelName(e):t.normalizeVertexAIModelName(e)}static normalizeGoogleAIModelName(e){return`models/${e}`}static normalizeVertexAIModelName(e){let n;return e.includes("/")?e.startsWith("models/")?n=`publishers/google/${e}`:n=e:n=`publishers/google/models/${e}`,n}};var hr="Timeout has expired.",ot="AbortError",ft=class{constructor(e){this.params=e}toString(){let e=new URL(this.baseUrl);return e.pathname=this.pathname,e.search=this.queryParams.toString(),e.toString()}get pathname(){return this.params.templateId?`${this.params.apiSettings.backend._getTemplatePath(this.params.apiSettings.project,this.params.templateId)}:${this.params.task}`:`${this.params.apiSettings.backend._getModelPath(this.params.apiSettings.project,this.params.model)}:${this.params.task}`}get baseUrl(){var e,n;return(n=(e=this.params.singleRequestOptions)==null?void 0:e.baseUrl)!=null?n:`https://${sr}`}get queryParams(){let e=new URLSearchParams;return this.params.stream&&e.set("alt","sse"),e}};function pr(t){let e=[];return e.push(`${ir}/${Rn}`),e.push(`fire/${Rn}`),(t.params.apiSettings.inferenceMode===v.PREFER_ON_DEVICE||t.params.apiSettings.inferenceMode===v.PREFER_IN_CLOUD)&&e.push(rr),e.join(" ")}async function mr(t){let e=new Headers;if(e.append("Content-Type","application/json"),e.append("x-goog-api-client",pr(t)),e.append("x-goog-api-key",t.params.apiSettings.apiKey),t.params.apiSettings.automaticDataCollectionEnabled&&e.append("X-Firebase-Appid",t.params.apiSettings.appId),t.params.apiSettings.getAppCheckToken){let n=await t.params.apiSettings.getAppCheckToken();n&&(e.append("X-Firebase-AppCheck",n.token),n.error&&w.warn(`Unable to obtain a valid App Check token: ${n.error.message}`))}if(t.params.apiSettings.getAuthToken){let n=await t.params.apiSettings.getAuthToken();n&&e.append("Authorization",`Firebase ${n.accessToken}`)}return e}async function Et(t,e){var l,f,u;let n=new ft(t),s,i=(l=t.singleRequestOptions)==null?void 0:l.signal,r=((f=t.singleRequestOptions)==null?void 0:f.timeout)!=null&&t.singleRequestOptions.timeout>=0?t.singleRequestOptions.timeout:or,o=new AbortController,a=setTimeout(()=>{o.abort(new DOMException(hr,ot)),w.debug(`Aborting request to ${n} due to timeout (${r}ms)`)},r),c=AbortSignal.any(i?[i,o.signal]:[o.signal]);if(i&&i.aborted)throw clearTimeout(a),new DOMException((u=i.reason)!=null?u:"Aborted externally before fetch",ot);try{let d={method:"POST",headers:await mr(n),signal:c,body:e};if(s=await fetch(n.toString(),d),!s.ok){let E="",m;try{let _=await s.json();E=_.error.message,_.error.details&&(E+=` ${JSON.stringify(_.error.details)}`,m=_.error.details)}catch{}throw s.status===403&&m&&m.some(_=>_.reason==="SERVICE_DISABLED")&&m.some(_=>{var M,$;return($=(M=_.links)==null?void 0:M[0])==null?void 0:$.description.includes("Google developers console API activation")})?new p(h.API_NOT_ENABLED,`The Firebase AI SDK requires the Firebase AI API ('firebasevertexai.googleapis.com') to be enabled in your Firebase project. Enable this API by visiting the Firebase Console at https://console.firebase.google.com/project/${n.params.apiSettings.project}/ailogic/ and clicking "Get started". If you enabled this API recently, wait a few minutes for the action to propagate to our systems and then retry.`,{status:s.status,statusText:s.statusText,errorDetails:m}):new p(h.FETCH_ERROR,`Error fetching from ${n}: [${s.status} ${s.statusText}] ${E}`,{status:s.status,statusText:s.statusText,errorDetails:m})}}catch(d){let E=d;throw d.code!==h.FETCH_ERROR&&d.code!==h.API_NOT_ENABLED&&d instanceof Error&&d.name!==ot&&(E=new p(h.ERROR,`Error fetching from ${n.toString()}: ${d.message}`),E.stack=d.stack),E}finally{clearTimeout(a)}return s}function be(t){if(t.candidates&&t.candidates.length>0){if(t.candidates.length>1&&w.warn(`This response had ${t.candidates.length} candidates. Returning text from the first candidate only. Access response.candidates directly to use the other candidates.`),Mn(t.candidates[0]))throw new p(h.RESPONSE_ERROR,`Response error: ${j(t)}. Response body stored in error.response`,{response:t});return!0}else return!1}function k(t){return"type"in t&&t.type?t:t.text!==void 0?{...t,type:"text"}:t.inlineData!==void 0?{...t,type:"inlineData"}:t.functionCall!==void 0?{...t,type:"functionCall"}:t.functionResponse!==void 0?{...t,type:"functionResponse"}:t.fileData!==void 0?{...t,type:"fileData"}:t.executableCode!==void 0?{...t,type:"executableCode"}:t.codeExecutionResult!==void 0?{...t,type:"codeExecutionResult"}:t}function Se(t,e=lt.IN_CLOUD){var s,i;if((s=t.candidates)!=null&&s[0]&&!t.candidates[0].hasOwnProperty("index")&&(t.candidates[0].index=0),t.candidates)for(let r of t.candidates)(i=r.content)!=null&&i.parts&&(r.content.parts=r.content.parts.map(k));let n=gr(t);return n.inferenceSource=e,n}function gr(t){return t.text=()=>{if(be(t))return On(t,e=>!("thought"in e&&e.thought));if(t.promptFeedback)throw new p(h.RESPONSE_ERROR,`Text not available. ${j(t)}`,{response:t});return""},t.thoughtSummary=()=>{if(be(t)){let e=On(t,n=>!!("thought"in n&&n.thought));return e===""?void 0:e}else if(t.promptFeedback)throw new p(h.RESPONSE_ERROR,`Thought summary not available. ${j(t)}`,{response:t})},t.inlineDataParts=()=>{if(be(t))return Er(t);if(t.promptFeedback)throw new p(h.RESPONSE_ERROR,`Data not available. ${j(t)}`,{response:t})},t.functionCalls=()=>{if(be(t))return Pn(t);if(t.promptFeedback)throw new p(h.RESPONSE_ERROR,`Function call not available. ${j(t)}`,{response:t})},t}function On(t,e){var s,i,r,o;let n=[];if((i=(s=t.candidates)==null?void 0:s[0].content)!=null&&i.parts)for(let a of(o=(r=t.candidates)==null?void 0:r[0].content)==null?void 0:o.parts){let c=k(a);c.type==="text"&&e(c)&&n.push(c.text)}return n.length>0?n.join(""):""}function Pn(t){var n,s,i,r;if(!t)return;let e=[];if((s=(n=t.candidates)==null?void 0:n[0].content)!=null&&s.parts)for(let o of(r=(i=t.candidates)==null?void 0:i[0].content)==null?void 0:r.parts){let a=k(o);a.type==="functionCall"&&e.push(a.functionCall)}if(e.length>0)return e}function Er(t){var n,s,i,r;let e=[];if((s=(n=t.candidates)==null?void 0:n[0].content)!=null&&s.parts)for(let o of(r=(i=t.candidates)==null?void 0:i[0].content)==null?void 0:r.parts){let a=k(o);a.type==="inlineData"&&e.push(a)}if(e.length>0)return e}var _r=[A.RECITATION,A.SAFETY,A.BLOCKLIST,A.PROHIBITED_CONTENT,A.SPII,A.MALFORMED_FUNCTION_CALL,A.IMAGE_SAFETY,A.IMAGE_PROHIBITED_CONTENT,A.IMAGE_OTHER,A.NO_IMAGE,A.IMAGE_RECITATION,A.LANGUAGE,A.UNEXPECTED_TOOL_CALL,A.TOO_MANY_TOOL_CALLS,A.MISSING_THOUGHT_SIGNATURE,A.MALFORMED_RESPONSE];function Mn(t){return!!t.finishReason&&_r.some(e=>e===t.finishReason)}function j(t){var n,s,i;let e="";if((!t.candidates||t.candidates.length===0)&&t.promptFeedback)e+="Response was blocked",(n=t.promptFeedback)!=null&&n.blockReason&&(e+=` due to ${t.promptFeedback.blockReason}`),(s=t.promptFeedback)!=null&&s.blockReasonMessage&&(e+=`: ${t.promptFeedback.blockReasonMessage}`);else if((i=t.candidates)!=null&&i[0]){let r=t.candidates[0];Mn(r)&&(e+=`Candidate was blocked due to ${r.finishReason}`,r.finishMessage&&(e+=`: ${r.finishMessage}`))}return e}function _t(t){if(t!=null){if(typeof t=="string")return{role:"system",parts:[{type:"text",text:t}]};if(t.type==="text"||"text"in t&&typeof t.text=="string")return{role:"system",parts:[x(k(t))]};if(t.parts){let e=t.parts.map(n=>x(k(n)));return t.role?{...t,parts:e}:{role:"system",parts:e}}}}function ne(t){let e=[];if(typeof t=="string")e=[{type:"text",text:t}];else for(let n of t)typeof n=="string"?e.push({type:"text",text:n}):e.push(x(k(n)));return br(e)}function br(t){let e={role:"user",parts:[]},n=!1,s=!1;for(let i of t)i.type==="functionResponse"||"functionResponse"in i?s=!0:n=!0,e.parts.push(i);if(n&&s)throw new p(h.INVALID_CONTENT,"Within a single message, FunctionResponse cannot be mixed with other type of Part in the request for sending chat message.");if(!n&&!s)throw new p(h.INVALID_CONTENT,"No Content is provided for sending chat message.");return e}function at(t){let e;if(t.contents){let n=t;e={...n,contents:n.contents.map(s=>({...s,parts:s.parts?s.parts.map(k):[]}))}}else e={contents:[ne(t)]};return t.systemInstruction&&(e.systemInstruction=_t(t.systemInstruction)),e}function yr(t){return t.parts&&Array.isArray(t.parts)?{...t,parts:t.parts.map(bt)}:t}function bt(t){let e;if("type"in t){let{type:n,...s}=t;e=s}else e=t;return e.functionResponse&&(e={...e,functionResponse:yr(e.functionResponse)}),e}function yt(t){return t.parts?{...t,parts:t.parts.map(bt)}:t}function xn(t){return t==null||typeof t=="string"?t:"parts"in t&&Array.isArray(t.parts)?yt(t):bt(t)}function Fn(t){let e={...t};return e.contents&&(e.contents=e.contents.map(yt)),e.systemInstruction&&(e.systemInstruction=xn(e.systemInstruction)),e}function wr(t){let e={...t};return e.contents&&(e.contents=e.contents.map(yt)),e.systemInstruction&&(e.systemInstruction=xn(e.systemInstruction)),e}function Un(t){var e,n;if((e=t.safetySettings)==null||e.forEach(s=>{if(s.method)throw new p(h.UNSUPPORTED,"SafetySetting.method is not supported in the the Gemini Developer API. Please remove this property.")}),(n=t.generationConfig)!=null&&n.topK){let s=Math.round(t.generationConfig.topK);s!==t.generationConfig.topK&&(w.warn("topK in GenerationConfig has been rounded to the nearest integer to match the format for requests to the Gemini Developer API."),t.generationConfig.topK=s)}return t}function wt(t){return{candidates:t.candidates?Tr(t.candidates):void 0,promptFeedback:t.promptFeedback?Sr(t.promptFeedback):void 0,usageMetadata:t.usageMetadata}}function Ar(t,e){return{generateContentRequest:{model:e,...t}}}function Tr(t){let e=[],n;return e&&t.forEach(s=>{var o,a;let i;if(s.citationMetadata&&(i={citations:s.citationMetadata.citationSources}),s.safetyRatings&&(n=s.safetyRatings.map(c=>{var l,f,u;return{...c,severity:(l=c.severity)!=null?l:Nn.HARM_SEVERITY_UNSUPPORTED,probabilityScore:(f=c.probabilityScore)!=null?f:0,severityScore:(u=c.severityScore)!=null?u:0}})),(a=(o=s.content)==null?void 0:o.parts)!=null&&a.some(c=>"videoMetadata"in c&&c.videoMetadata))throw new p(h.UNSUPPORTED,"Part.videoMetadata is not supported in the Gemini Developer API. Please remove this property.");let r={index:s.index,content:s.content,finishReason:s.finishReason,finishMessage:s.finishMessage,safetyRatings:n,citationMetadata:i,groundingMetadata:s.groundingMetadata,urlContextMetadata:s.urlContextMetadata};e.push(r)}),e}function Sr(t){var s;let e=[];return((s=t.safetyRatings)!=null?s:[]).forEach(i=>{var r,o,a;e.push({category:i.category,probability:i.probability,severity:(r=i.severity)!=null?r:Nn.HARM_SEVERITY_UNSUPPORTED,probabilityScore:(o=i.probabilityScore)!=null?o:0,severityScore:(a=i.severityScore)!=null?a:0,blocked:i.blocked})}),{blockReason:t.blockReason,safetyRatings:e,blockReasonMessage:t.blockReasonMessage}}var In=/^data\: (.*)(?:\n\n|\r\r|\r\n\r\n)/;async function Rr(t,e,n){let s=t.body.pipeThrough(new TextDecoderStream("utf8",{fatal:!0})),i=vr(s),[r,o]=i.tee(),{response:a,firstValue:c}=await Cr(o,e,n);return{stream:Ir(r,e,n),response:a,firstValue:c}}async function Cr(t,e,n){let[s,i]=t.tee(),r=s.getReader(),{value:o}=await r.read();return{firstValue:o,response:Or(i,e,n)}}async function Or(t,e,n){let s=[],i=t.getReader();for(;;){let{done:r,value:o}=await i.read();if(r){let a=kr(s);return e.backend.backendType===P.GOOGLE_AI&&(a=wt(a)),Se(a,n)}s.push(o)}}async function*Ir(t,e,n){var i,r;let s=t.getReader();for(;;){let{value:o,done:a}=await s.read();if(a)break;let c;e.backend.backendType===P.GOOGLE_AI?c=Se(wt(o),n):c=Se(o,n);let l=(i=c.candidates)==null?void 0:i[0];!((r=l==null?void 0:l.content)!=null&&r.parts)&&!(l!=null&&l.finishReason)&&!(l!=null&&l.citationMetadata)&&!(l!=null&&l.urlContextMetadata)||(yield c)}}function vr(t){let e=t.getReader();return new ReadableStream({start(s){let i="";return r();function r(){return e.read().then(({value:o,done:a})=>{if(a){if(i.trim()){s.error(new p(h.PARSE_FAILED,"Failed to parse stream"));return}s.close();return}i+=o;let c=i.match(In),l;for(;c;){try{l=JSON.parse(c[1])}catch{s.error(new p(h.PARSE_FAILED,`Error parsing JSON response: "${c[1]}`));return}s.enqueue(l),i=i.substring(c[0].length),c=i.match(In)}return r()})}}})}function kr(t){let e=t[t.length-1],n={promptFeedback:e==null?void 0:e.promptFeedback};for(let s of t)if(s.usageMetadata&&(n.usageMetadata={...n.usageMetadata,...s.usageMetadata}),s.candidates)for(let i of s.candidates){let r=i.index||0;n.candidates||(n.candidates=[]),n.candidates[r]||(n.candidates[r]={index:i.index}),n.candidates[r].citationMetadata=i.citationMetadata,n.candidates[r].finishReason=i.finishReason,n.candidates[r].finishMessage=i.finishMessage,n.candidates[r].safetyRatings=i.safetyRatings,n.candidates[r].groundingMetadata=i.groundingMetadata;let o=i.urlContextMetadata;if(typeof o=="object"&&o!==null&&Object.keys(o).length>0&&(n.candidates[r].urlContextMetadata=o),i.content){if(!i.content.parts)continue;n.candidates[r].content||(n.candidates[r].content={role:i.content.role||"user",parts:[]});for(let a of i.content.parts){if("text"in a&&a.text==="")continue;if(Object.keys(a).length===0)throw new p(h.INVALID_CONTENT,"Part should have at least one property, but there are none. This is likely caused by a malformed response from the backend.");let c=k({...a});Object.keys(c).length>0&&n.candidates[r].content.parts.push(c)}}}return n}var Dr=[h.FETCH_ERROR,h.ERROR,h.API_NOT_ENABLED];function ht(){return new p(h.API_NOT_ENABLED,"Local LanguageModel API not available in this environment.")}async function Bn(t,e,n,s,i){let r=async()=>({response:await s(),inferenceSource:lt.ON_DEVICE}),o=async()=>({response:await i(),inferenceSource:lt.IN_CLOUD}),a=async()=>n?n.isAvailable(t):!1;switch(e){case void 0:case v.ONLY_IN_CLOUD:return o();case v.ONLY_ON_DEVICE:{let c=n?await n.getOnDeviceStatus(t,{waitForDownload:!0}):"unavailable";switch(c){case"available":case"request-not-supported":return r();case"not-initialized":throw new p(h.DEVICE_MODEL_NOT_INITIALIZED,"The on-device model has not been downloaded. Call initializeDeviceModel() after a user interaction to start the download before making on-device requests.");case"unavailable":throw ht();case"download-in-progress":throw new p(h.ERROR,"On-device model download is still in progress.");default:{let l=c;throw new p(h.ERROR,`Unexpected on-device status: ${l}`)}}}case v.PREFER_ON_DEVICE:return await a()?r():o();case v.PREFER_IN_CLOUD:try{return await o()}catch(c){if(c instanceof p&&Dr.includes(c.code)&&await a())return r();throw c}default:throw new p(h.ERROR,`Unexpected inference mode: ${e}`)}}async function Nr(t,e,n,s){return n=Fn(n),t.backend.backendType===P.GOOGLE_AI&&(n=Un(n)),Et({task:"streamGenerateContent",model:e,apiSettings:t,stream:!0,singleRequestOptions:s},JSON.stringify(n))}async function Hn(t,e,n,s,i){let r=await Bn(n,t.inferenceMode,s,()=>s.generateContentStream(n),()=>Nr(t,e,n,i));return Rr(r.response,t,r.inferenceSource)}async function Lr(t,e,n,s){return n=Fn(n),t.backend.backendType===P.GOOGLE_AI&&(n=Un(n)),Et({model:e,task:"generateContent",apiSettings:t,stream:!1,singleRequestOptions:s},JSON.stringify(n))}async function $n(t,e,n,s,i){let r=await Bn(n,t.inferenceMode,s,()=>s.generateContent(n),()=>Lr(t,e,n,i)),o=await Pr(r.response,t);return{response:Se(o,r.inferenceSource)}}async function Pr(t,e){let n=await t.json();return e.backend.backendType===P.GOOGLE_AI?wt(n):n}var vn="SILENT_ERROR",kn=10,pt=class{constructor(e,n,s){this.params=n,this.requestOptions=s,this._history=[],this._sendPromise=Promise.resolve(),this._apiSettings=e}async getHistory(){return await this._sendPromise,x(this._history).map(e=>({...e,parts:e.parts?e.parts.map(k):[]}))}async _sendMessage(e,n){let s={};await this._sendPromise;let i=[];return this._sendPromise=this._sendPromise.then(async()=>{var c,l,f,u;let r,o=0,a=(l=(c=this.requestOptions)==null?void 0:c.maxSequentialFunctionCalls)!=null?l:kn;do{let d;if(r){o++;let _=await this._callFunctionsAsNeeded(r);d=ne(_)}else d=ne(e);let E=this._formatRequest(d,[...i]);i.push(d);let m=await this._callGenerateContent(E,n);if(m)if(s=m,r=this._getCallableFunctionCalls(m.response),m.response.candidates&&m.response.candidates.length>0){let _={parts:((f=m.response.candidates)==null?void 0:f[0].content.parts)||[],role:((u=m.response.candidates)==null?void 0:u[0].content.role)||"model"};i.push(x(_))}else{let _=j(m.response);_&&w.warn(`sendMessage() was unsuccessful. ${_}. Inspect response object for details.`)}else r=void 0}while(r&&o<a);r&&o>=a&&w.warn(`Automatic function calling exceeded the limit of ${a} function calls. Returning last model response.`)}),await this._sendPromise,this._history=this._history.concat(i),s}async _sendMessageStream(e,n){await this._sendPromise;let s=[],r=(async()=>{var f,u;let o,a=0,c=(u=(f=this.requestOptions)==null?void 0:f.maxSequentialFunctionCalls)!=null?u:kn,l;do{let d;if(o){a++;let m=await this._callFunctionsAsNeeded(o);d=ne(m)}else d=ne(e);let E=this._formatRequest(d,[...s]);if(s.push(d),l=await this._callGenerateContentStream(E,n),o=this._getCallableFunctionCalls(l.firstValue),o&&l.firstValue&&l.firstValue.candidates&&l.firstValue.candidates.length>0){let m={...l.firstValue.candidates[0].content};m.role||(m.role="model"),s.push(m)}}while(o&&a<c);return o&&a>=c&&w.warn(`Automatic function calling exceeded the limit of ${c} function calls. Returning last model response.`),{stream:l.stream,response:l.response}})();return this._sendPromise=this._sendPromise.then(async()=>r).catch(o=>{throw new Error(vn)}).then(o=>o.response).then(o=>{if(o.candidates&&o.candidates.length>0){this._history=this._history.concat(s);let a={...o.candidates[0].content};a.role||(a.role="model"),this._history.push(x(a))}else{let a=j(o);a&&w.warn(`sendMessageStream() was unsuccessful. ${a}. Inspect response object for details.`)}}).catch(o=>{o.message!==vn&&o.name!=="AbortError"&&w.error(o)}),r}_getCallableFunctionCalls(e){var i,r,o;let n=(r=(i=this.params)==null?void 0:i.tools)==null?void 0:r.find(a=>a.functionDeclarations);if(!(n!=null&&n.functionDeclarations))return;let s=Pn(e);if(s){for(let a of s)if(!((o=n.functionDeclarations)==null?void 0:o.some(l=>l.name===a.name&&typeof l.functionReference=="function")))return;return s}}async _callFunctionsAsNeeded(e){var r,o;let n=[],s=[],i=(o=(r=this.params)==null?void 0:r.tools)==null?void 0:o.find(a=>a.functionDeclarations);if(i&&i.functionDeclarations){for(let c of e){let l=i.functionDeclarations.find(f=>f.name===c.name);if(l!=null&&l.functionReference){let f=Promise.resolve(l.functionReference(c.args)).catch(u=>{let d=new p(h.ERROR,`Error in user-defined function "${l.name}": ${u.message}`);throw d.stack=u.stack,d});n.push({name:c.name,id:c.id,results:f}),s.push(f)}}await Promise.all(s);let a=[];for(let{name:c,id:l,results:f}of n){let u={name:c,response:await f};l&&(u.id=l),a.push({type:"functionResponse",functionResponse:u})}return a}else throw new p(h.REQUEST_ERROR,'No function declarations were provided in "tools".')}};var Mr=["text","inlineData","functionCall","functionResponse","thought","thoughtSignature"],xr={user:["text","inlineData","functionResponse"],function:["functionResponse"],model:["text","functionCall","thought","thoughtSignature"],system:["text"]},Dn={user:["model"],function:["model"],model:["user","function"],system:[]};function Fr(t){let e=null;for(let n of t){let{role:s,parts:i}=n;if(!e&&s!=="user")throw new p(h.INVALID_CONTENT,`First Content should be with role 'user', got ${s}`);if(!Cn.includes(s))throw new p(h.INVALID_CONTENT,`Each item should include role field. Got ${s} but valid roles are: ${JSON.stringify(Cn)}`);if(!Array.isArray(i))throw new p(h.INVALID_CONTENT,"Content should have 'parts' property with an array of Parts");if(i.length===0)throw new p(h.INVALID_CONTENT,"Each Content should have at least one part");let r={text:0,inlineData:0,functionCall:0,functionResponse:0,thought:0,thoughtSignature:0,fileData:0,executableCode:0,codeExecutionResult:0};for(let a of i){if(a.type)r[a.type]+=1;else for(let c of["text","inlineData","functionCall","functionResponse","fileData","executableCode","codeExecutionResult"])c in a&&(r[c]+=1);"thought"in a&&a.thought&&(r.thought+=1),"thoughtSignature"in a&&a.thoughtSignature&&(r.thoughtSignature+=1)}let o=xr[s];for(let a of Mr)if(!o.includes(a)&&r[a]>0)throw new p(h.INVALID_CONTENT,`Content with role '${s}' can't contain '${a}' part`);if(e&&!Dn[s].includes(e.role))throw new p(h.INVALID_CONTENT,`Content with role '${s}' can't follow '${e.role}'. Valid previous roles: ${JSON.stringify(Dn)}`);e=n}}var mt=class extends pt{constructor(e,n,s,i,r){var o;super(e,i,r),this.model=n,this.chromeAdapter=s,this.params=i,this.requestOptions=r,i!=null&&i.history&&(Fr(i.history),this._history=x(i.history)),((o=this.params)==null?void 0:o.systemInstruction)!=null&&(this.params={...this.params,systemInstruction:_t(this.params.systemInstruction)})}_formatRequest(e,n){var s,i,r,o,a;return{safetySettings:(s=this.params)==null?void 0:s.safetySettings,generationConfig:(i=this.params)==null?void 0:i.generationConfig,tools:(r=this.params)==null?void 0:r.tools,toolConfig:(o=this.params)==null?void 0:o.toolConfig,systemInstruction:(a=this.params)==null?void 0:a.systemInstruction,contents:[...this._history,...n,e]}}_callGenerateContent(e,n){return $n(this._apiSettings,this.model,e,this.chromeAdapter,{...this.requestOptions,...n})}_callGenerateContentStream(e,n){return Hn(this._apiSettings,this.model,e,this.chromeAdapter,{...this.requestOptions,...n})}async sendMessage(e,n){return this._sendMessage(e,n)}async sendMessageStream(e,n){return this._sendMessageStream(e,n)}};async function Ur(t,e,n,s){n=wr(n);let i="";if(t.backend.backendType===P.GOOGLE_AI){let o=Ar(n,e);i=JSON.stringify(o)}else i=JSON.stringify(n);return(await Et({model:e,task:"countTokens",apiSettings:t,stream:!1,singleRequestOptions:s},i)).json()}async function Br(t,e,n,s){if(t.inferenceMode===v.ONLY_ON_DEVICE)throw new p(h.UNSUPPORTED,"countTokens() is not supported for on-device models.");return Ur(t,e,n,s)}var gt=class extends dt{constructor(e,n,s,i){super(e,n.model),this.chromeAdapter=i,this.generationConfig=n.generationConfig||{},Hr(this.generationConfig),this.safetySettings=n.safetySettings||[],this.tools=n.tools,this.toolConfig=n.toolConfig,this.systemInstruction=_t(n.systemInstruction),this.requestOptions=s||{},i&&(this._apiSettings.inferenceMode=i.mode)}async initializeDeviceModel(e){let n=this._apiSettings.inferenceMode;if(!n||n===v.ONLY_IN_CLOUD)return;if(!this.chromeAdapter){if(n===v.ONLY_ON_DEVICE)throw ht();return}if(await this.chromeAdapter.downloadIfAvailable(e)===H.UNAVAILABLE){let i=ht();if(n===v.ONLY_ON_DEVICE)throw i;w.debug(i.message)}await this.chromeAdapter.downloadPromise}async generateContent(e,n){let s=at(e);return $n(this._apiSettings,this.model,{generationConfig:this.generationConfig,safetySettings:this.safetySettings,tools:this.tools,toolConfig:this.toolConfig,systemInstruction:this.systemInstruction,...s},this.chromeAdapter,{...this.requestOptions,...n})}async generateContentStream(e,n){let s=at(e),{stream:i,response:r}=await Hn(this._apiSettings,this.model,{generationConfig:this.generationConfig,safetySettings:this.safetySettings,tools:this.tools,toolConfig:this.toolConfig,systemInstruction:this.systemInstruction,...s},this.chromeAdapter,{...this.requestOptions,...n});return{stream:i,response:r}}startChat(e){return new mt(this._apiSettings,this.model,this.chromeAdapter,{tools:this.tools,toolConfig:this.toolConfig,systemInstruction:this.systemInstruction,generationConfig:this.generationConfig,safetySettings:this.safetySettings,...e},this.requestOptions)}async countTokens(e,n){let s=at(e);return Br(this._apiSettings,this.model,s,{...this.requestOptions,...n})}};function Hr(t){var e,n;if(((e=t.thinkingConfig)==null?void 0:e.thinkingBudget)!=null&&((n=t.thinkingConfig)!=null&&n.thinkingLevel))throw new p(h.UNSUPPORTED,"Cannot set both thinkingBudget and thinkingLevel in a config.");if(t.responseSchema!=null&&t.responseJsonSchema!=null)throw new p(h.UNSUPPORTED,"Cannot set both responseSchema and responseJsonSchema in a config.");if((t.responseSchema!=null||t.responseJsonSchema!=null)&&t.responseMimeType!=="application/json"&&t.responseMimeType!=="text/x.enum")throw new p(h.UNSUPPORTED,'responseMimeType must be set to "application/json" or "text/x.enum" if responseSchema or responseJsonSchema are set.')}var $r="audio-processor",Co=`
  class AudioProcessor extends AudioWorkletProcessor {
    constructor(options) {
      super();
      this.targetSampleRate = options.processorOptions.targetSampleRate;
      // 'sampleRate' is a global variable available inside the AudioWorkletGlobalScope,
      // representing the native sample rate of the AudioContext.
      this.inputSampleRate = sampleRate;
    }

    /**
     * This method is called by the browser's audio engine for each block of audio data.
     * Input is a single input, with a single channel (input[0][0]).
     */
    process(inputs) {
      const input = inputs[0];
      if (input && input.length > 0 && input[0].length > 0) {
        const pcmData = input[0]; // Float32Array of raw audio samples.
        
        // Simple linear interpolation for resampling.
        const resampled = new Float32Array(Math.round(pcmData.length * this.targetSampleRate / this.inputSampleRate));
        const ratio = pcmData.length / resampled.length;
        for (let i = 0; i < resampled.length; i++) {
          resampled[i] = pcmData[Math.floor(i * ratio)];
        }

        // Convert Float32 (-1, 1) samples to Int16 (-32768, 32767)
        const resampledInt16 = new Int16Array(resampled.length);
        for (let i = 0; i < resampled.length; i++) {
          const sample = Math.max(-1, Math.min(1, resampled[i]));
          if (sample < 0) {
            resampledInt16[i] = sample * 32768;
          } else {
            resampledInt16[i] = sample * 32767;
          }
        }
        
        this.port.postMessage(resampledInt16);
      }
      // Return true to keep the processor alive and processing the next audio block.
      return true;
    }
  }

  // Register the processor with a name that can be used to instantiate it from the main thread.
  registerProcessor('${$r}', AudioProcessor);
`;function Gn(t=ue(),e){var a,c;t=re(t);let n=X(t,q),s=(a=e==null?void 0:e.backend)!=null?a:new z,i=cr(s),r=n.getImmediate({identifier:i}),o=r.options;if(o){let l=e==null?void 0:e.useLimitedUseAppCheckTokens,f=!!o.useLimitedUseAppCheckTokens;if(l!=null&&!!l!==f)throw new p(h.ALREADY_INITIALIZED,`getAI() has already been called for app "${t.name}" and this backend with useLimitedUseAppCheckTokens: ${f}. This option cannot be changed after the AI instance has been initialized. Pass the desired options to the first getAI() call for this app and backend, or omit useLimitedUseAppCheckTokens to reuse the existing instance.`);return r}return r.options={useLimitedUseAppCheckTokens:(c=e==null?void 0:e.useLimitedUseAppCheckTokens)!=null?c:!1},r}var Gr=["mode","onDeviceParams","inCloudParams"];function Vn(t,e,n){var a;let s=e,i;if(s.mode){for(let c of Object.keys(e))Gr.includes(c)||w.warn(`When a hybrid inference mode is specified (mode is currently set to ${s.mode}), "${c}" cannot be configured at the top level. Configuration for in-cloud and on-device must be done separately in inCloudParams and onDeviceParams. Configuration values set outside of inCloudParams and onDeviceParams will be ignored.`);i=s.inCloudParams||{model:ar}}else i=e;if(!i.model)throw new p(h.NO_MODEL,"Must provide a model name. Example: getGenerativeModel({ model: 'my-model-name' })");let r=(a=t.chromeAdapterFactory)==null?void 0:a.call(t,s.mode,typeof window=="undefined"?void 0:window,s.onDeviceParams),o=new gt(t,i,n,r);return o._apiSettings.inferenceMode=s.mode,o}function Vr(){U(new S(q,dr,"PUBLIC").setMultipleInstances(!0)),O(Sn,ct),O(Sn,ct,"esm2020")}Vr();typeof AbortSignal!="undefined"&&typeof AbortSignal.any!="function"&&(AbortSignal.any=function(t){let e=new AbortController;for(let n of t)if(n){if(n.aborted){e.abort(n.reason);break}n.addEventListener("abort",()=>e.abort(n.reason),{once:!0})}return e.signal});var At=class extends me{getToken(){return Promise.race([super.getToken(),new Promise((e,n)=>setTimeout(()=>n(new Error("App Check demorou")),1e4))]).then(e=>(window.__ecoAC={ok:!0},e),e=>{throw window.__ecoAC={ok:!1,m:String(e&&(e.code||e.message)||"erro").slice(0,120),d:String(e&&e.message||"").slice(0,300)},e})}};window.EcoIA={criar(t,e){let n=je(t,e?"economo-ia-p":"economo-ia");if(e)try{Tn(n,{provider:new At(e),isTokenAutoRefreshEnabled:!0})}catch(i){console.warn("App Check n\xE3o iniciou:",i&&i.message)}let s=Gn(n,{backend:new z});return(i,r)=>Vn(s,{model:i,generationConfig:r?Object.assign({responseMimeType:"application/json"},r===!0?{}:r):{}})}};})();
/*! Bundled license information:

@firebase/util/dist/index.esm.js:
@firebase/util/dist/index.esm.js:
@firebase/util/dist/index.esm.js:
@firebase/util/dist/index.esm.js:
@firebase/util/dist/index.esm.js:
@firebase/util/dist/index.esm.js:
@firebase/util/dist/index.esm.js:
@firebase/util/dist/index.esm.js:
@firebase/util/dist/index.esm.js:
@firebase/util/dist/index.esm.js:
@firebase/logger/dist/esm/index.esm.js:
  (**
   * @license
   * Copyright 2017 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/util/dist/index.esm.js:
  (**
   * @license
   * Copyright 2017 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)
  (**
   * @license
   * Copyright 2022 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/util/dist/index.esm.js:
  (**
   * @license
   * Copyright 2017 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)
  (**
   * @license
   * Copyright 2021 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/util/dist/index.esm.js:
  (**
   * @license
   * Copyright 2022 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/util/dist/index.esm.js:
  (**
   * @license
   * Copyright 2019 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)
  (**
   * @license
   * Copyright 2020 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/util/dist/index.esm.js:
  (**
   * @license
   * Copyright 2021 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)
  (**
   * @license
   * Copyright 2025 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/util/dist/index.esm.js:
@firebase/ai/dist/esm/index.esm.js:
@firebase/ai/dist/esm/index.esm.js:
@firebase/ai/dist/esm/index.esm.js:
@firebase/ai/dist/esm/index.esm.js:
@firebase/ai/dist/esm/index.esm.js:
  (**
   * @license
   * Copyright 2025 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/component/dist/esm/index.esm.js:
@firebase/app/dist/esm/index.esm.js:
@firebase/app/dist/esm/index.esm.js:
@firebase/app/dist/esm/index.esm.js:
  (**
   * @license
   * Copyright 2019 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/app/dist/esm/index.esm.js:
  (**
   * @license
   * Copyright 2019 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)
  (**
   * @license
   * Copyright 2023 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/app/dist/esm/index.esm.js:
  (**
   * @license
   * Copyright 2021 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)
  (**
   * @license
   * Copyright 2019 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)
  (**
   * @license
   * Copyright 2026 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

firebase/app/dist/esm/index.esm.js:
@firebase/app-check/dist/esm/index.esm.js:
@firebase/app-check/dist/esm/index.esm.js:
@firebase/app-check/dist/esm/index.esm.js:
@firebase/app-check/dist/esm/index.esm.js:
  (**
   * @license
   * Copyright 2020 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/app-check/dist/esm/index.esm.js:
@firebase/app-check/dist/esm/index.esm.js:
  (**
   * @license
   * Copyright 2021 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/ai/dist/esm/index.esm.js:
@firebase/ai/dist/esm/index.esm.js:
@firebase/ai/dist/esm/index.esm.js:
@firebase/ai/dist/esm/index.esm.js:
@firebase/ai/dist/esm/index.esm.js:
@firebase/ai/dist/esm/index.esm.js:
  (**
   * @license
   * Copyright 2024 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/ai/dist/esm/index.esm.js:
  (**
   * @license
   * Copyright 2024 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)
  (**
   * @license
   * Copyright 2025 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/ai/dist/esm/index.esm.js:
  (**
   * @license
   * Copyright 2025 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)
  (**
   * @license
   * Copyright 2024 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/ai/dist/esm/index.esm.js:
  (**
   * @license
   * Copyright 2026 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)
  (**
   * @license
   * Copyright 2024 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)
  (**
   * @license
   * Copyright 2025 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/ai/dist/esm/index.esm.js:
  (**
   * @license
   * Copyright 2026 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)
*/
