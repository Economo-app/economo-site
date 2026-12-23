(()=>{var Tt=()=>{};var Ct=function(e){let t=[],n=0;for(let s=0;s<e.length;s++){let i=e.charCodeAt(s);i<128?t[n++]=i:i<2048?(t[n++]=i>>6|192,t[n++]=i&63|128):(i&64512)===55296&&s+1<e.length&&(e.charCodeAt(s+1)&64512)===56320?(i=65536+((i&1023)<<10)+(e.charCodeAt(++s)&1023),t[n++]=i>>18|240,t[n++]=i>>12&63|128,t[n++]=i>>6&63|128,t[n++]=i&63|128):(t[n++]=i>>12|224,t[n++]=i>>6&63|128,t[n++]=i&63|128)}return t},Vn=function(e){let t=[],n=0,s=0;for(;n<e.length;){let i=e[n++];if(i<128)t[s++]=String.fromCharCode(i);else if(i>191&&i<224){let r=e[n++];t[s++]=String.fromCharCode((i&31)<<6|r&63)}else if(i>239&&i<365){let r=e[n++],o=e[n++],a=e[n++],c=((i&7)<<18|(r&63)<<12|(o&63)<<6|a&63)-65536;t[s++]=String.fromCharCode(55296+(c>>10)),t[s++]=String.fromCharCode(56320+(c&1023))}else{let r=e[n++],o=e[n++];t[s++]=String.fromCharCode((i&15)<<12|(r&63)<<6|o&63)}}return t.join("")},se={byteToCharMap_:null,charToByteMap_:null,byteToCharMapWebSafe_:null,charToByteMapWebSafe_:null,ENCODED_VALS_BASE:"ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789",get ENCODED_VALS(){return this.ENCODED_VALS_BASE+"+/="},get ENCODED_VALS_WEBSAFE(){return this.ENCODED_VALS_BASE+"-_."},HAS_NATIVE_SUPPORT:typeof atob=="function",encodeByteArray(e,t){if(!Array.isArray(e))throw Error("encodeByteArray takes an array as a parameter");this.init_();let n=t?this.byteToCharMapWebSafe_:this.byteToCharMap_,s=[];for(let i=0;i<e.length;i+=3){let r=e[i],o=i+1<e.length,a=o?e[i+1]:0,c=i+2<e.length,l=c?e[i+2]:0,f=r>>2,u=(r&3)<<4|a>>4,d=(a&15)<<2|l>>6,E=l&63;c||(E=64,o||(d=64)),s.push(n[f],n[u],n[d],n[E])}return s.join("")},encodeString(e,t){return this.HAS_NATIVE_SUPPORT&&!t?btoa(e):this.encodeByteArray(Ct(e),t)},decodeString(e,t){return this.HAS_NATIVE_SUPPORT&&!t?atob(e):Vn(this.decodeStringToByteArray(e,t))},decodeStringToByteArray(e,t){this.init_();let n=t?this.charToByteMapWebSafe_:this.charToByteMap_,s=[];for(let i=0;i<e.length;){let r=n[e.charAt(i++)],a=i<e.length?n[e.charAt(i)]:0;++i;let l=i<e.length?n[e.charAt(i)]:64;++i;let u=i<e.length?n[e.charAt(i)]:64;if(++i,r==null||a==null||l==null||u==null)throw new Oe;let d=r<<2|a>>4;if(s.push(d),l!==64){let E=a<<4&240|l>>2;if(s.push(E),u!==64){let m=l<<6&192|u;s.push(m)}}}return s},init_(){if(!this.byteToCharMap_){this.byteToCharMap_={},this.charToByteMap_={},this.byteToCharMapWebSafe_={},this.charToByteMapWebSafe_={};for(let e=0;e<this.ENCODED_VALS.length;e++)this.byteToCharMap_[e]=this.ENCODED_VALS.charAt(e),this.charToByteMap_[this.byteToCharMap_[e]]=e,this.byteToCharMapWebSafe_[e]=this.ENCODED_VALS_WEBSAFE.charAt(e),this.charToByteMapWebSafe_[this.byteToCharMapWebSafe_[e]]=e,e>=this.ENCODED_VALS_BASE.length&&(this.charToByteMap_[this.ENCODED_VALS_WEBSAFE.charAt(e)]=e,this.charToByteMapWebSafe_[this.ENCODED_VALS.charAt(e)]=e)}}},Oe=class extends Error{constructor(){super(...arguments),this.name="DecodeBase64StringError"}},Wn=function(e){let t=Ct(e);return se.encodeByteArray(t,!0)},Ie=function(e){return Wn(e).replace(/\./g,"")},Ot=function(e){try{return se.decodeString(e,!0)}catch(t){console.error("base64Decode failed: ",t)}return null};function x(e){return It(void 0,e)}function It(e,t){if(!(t instanceof Object))return t;switch(t.constructor){case Date:let n=t;return new Date(n.getTime());case Object:e===void 0&&(e={});break;case Array:e=[];break;default:return t}for(let n in t)!t.hasOwnProperty(n)||!jn(n)||(e[n]=It(e[n],t[n]));return e}function jn(e){return e!=="__proto__"}function K(){if(typeof self!="undefined")return self;if(typeof window!="undefined")return window;if(typeof global!="undefined")return global;throw new Error("Unable to locate global object.")}var zn=()=>K().__FIREBASE_DEFAULTS__,qn=()=>{if(typeof process=="undefined"||typeof process.env=="undefined")return;let e=process.env.__FIREBASE_DEFAULTS__;if(e)return JSON.parse(e)},Kn=/^(?:(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)*localhost|127\.0\.0\.1|\[::1\]|::1)$/i,Yn=/^(?:(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)*localhost|127\.0\.0\.1|\[::1\]):(\d{1,5})$/i,St=new Set;function Ce(e){St.has(e)||(St.add(e),console.warn(`[@firebase/util] ${e}`))}function Jn(e){if(typeof e!="string")return!1;let t=Yn.exec(e);if(!t)return!1;let n=Number(t[1]);return n>=1&&n<=65535}function Xn(e){var n;if(!e||typeof e!="object"||Array.isArray(e))return;let t=e;if("forceEnvironment"in t&&(Ce("Ignoring `forceEnvironment` in the __FIREBASE_DEFAULTS__ cookie."),delete t.forceEnvironment),"emulatorHosts"in t){let s=typeof location!="undefined"&&location?location.hostname:(n=document.location)==null?void 0:n.hostname;if(!s||!Kn.test(s))Ce(`Ignoring \`emulatorHosts\` in the __FIREBASE_DEFAULTS__ cookie because '${s||"unknown"}' is not a loopback address, so the SDK will connect to production services. Call connect*Emulator() to use the emulators here.`),delete t.emulatorHosts;else if(!t.emulatorHosts||typeof t.emulatorHosts!="object"||Array.isArray(t.emulatorHosts))delete t.emulatorHosts;else{for(let i of Object.keys(t.emulatorHosts)){let r=t.emulatorHosts[i];Jn(r)||(Ce(`Ignoring \`emulatorHosts.${i}\` in the __FIREBASE_DEFAULTS__ cookie because '${String(r)}' is not a loopback host, so '${i}' will connect to production. Call connect*Emulator() to use an emulator on another host.`),delete t.emulatorHosts[i])}Object.keys(t.emulatorHosts).length===0&&delete t.emulatorHosts}}return Object.keys(t).length>0?t:void 0}var Qn=()=>{if(typeof document=="undefined")return;let e;try{e=document.cookie.match(/__FIREBASE_DEFAULTS__=([^;]+)/)}catch{return}let t=e&&Ot(e[1]);return t?Xn(JSON.parse(t)):void 0},Zn=()=>{try{return Tt()||zn()||qn()||Qn()}catch(e){console.info(`Unable to get __FIREBASE_DEFAULTS__ due to: ${e}`);return}};var ve=()=>{var e;return(e=Zn())==null?void 0:e.config};var D=class{constructor(){this.reject=()=>{},this.resolve=()=>{},this.promise=new Promise((t,n)=>{this.resolve=t,this.reject=n})}wrapCallback(t){return(n,s)=>{n?this.reject(n):this.resolve(s),typeof t=="function"&&(this.promise.catch(()=>{}),t.length===1?t(n):t(n,s))}}};function vt(){let e=typeof chrome=="object"?chrome.runtime:typeof browser=="object"?browser.runtime:void 0;return typeof e=="object"&&e.id!==void 0}function Y(){try{return typeof indexedDB=="object"}catch{return!1}}function kt(){return new Promise((e,t)=>{try{let n=!0,s="validate-browser-context-for-indexeddb-analytics-module",i=self.indexedDB.open(s);i.onsuccess=()=>{i.result.close(),n||self.indexedDB.deleteDatabase(s),e(!0)},i.onupgradeneeded=()=>{n=!1},i.onerror=()=>{var r;t(((r=i.error)==null?void 0:r.message)||"")}}catch(n){t(n)}})}var es="FirebaseError",R=class e extends Error{constructor(t,n,s){super(n),this.code=t,this.customData=s,this.name=es,Object.setPrototypeOf(this,e.prototype),Error.captureStackTrace&&Error.captureStackTrace(this,G.prototype.create)}},G=class{constructor(t,n,s){this.service=t,this.serviceName=n,this.errors=s}create(t,...n){let s=n[0]||{},i=`${this.service}/${t}`,r=this.errors[t],o=r?ts(r,s):"Error",a=`${this.serviceName}: ${o} (${i}).`;return new R(i,a,s)}};function ts(e,t){try{let n=0,s="";for(;n<e.length;){let i=e.indexOf("{$",n);if(i===-1){s+=e.substring(n);break}let r=e.indexOf("}",i+2);if(r===-1){s+=e.substring(n);break}let o=e.substring(i+2,r),a=t[o];s+=e.substring(n,i)+(a!=null?String(a):`<${o}?>`),n=r+1}return s}catch{return e}}function ie(e,t){if(e===t)return!0;let n=Object.keys(e),s=Object.keys(t);for(let i of n){if(!s.includes(i))return!1;let r=e[i],o=t[i];if(Rt(r)&&Rt(o)){if(!ie(r,o))return!1}else if(r!==o)return!1}for(let i of s)if(!n.includes(i))return!1;return!0}function Rt(e){return e!==null&&typeof e=="object"}var ns=1e3,ss=2,is=14400*1e3,rs=.5;function Dt(e,t=ns,n=ss){let s=t*Math.pow(n,e),i=Math.round(rs*s*(Math.random()-.5)*2);return Math.min(is,s+i)}function re(e){return e&&e._delegate?e._delegate:e}var S=class{constructor(t,n,s){this.name=t,this.instanceFactory=n,this.type=s,this.multipleInstances=!1,this.serviceProps={},this.instantiationMode="LAZY",this.onInstanceCreated=null}setInstantiationMode(t){return this.instantiationMode=t,this}setMultipleInstances(t){return this.multipleInstances=t,this}setServiceProps(t){return this.serviceProps=t,this}setInstanceCreatedCallback(t){return this.onInstanceCreated=t,this}};var V="[DEFAULT]";var ke=class{constructor(t,n){this.name=t,this.container=n,this.component=null,this.instances=new Map,this.instancesDeferred=new Map,this.instancesOptions=new Map,this.onInitCallbacks=new Map}get(t){let n=this.normalizeInstanceIdentifier(t);if(!this.instancesDeferred.has(n)){let s=new D;if(this.instancesDeferred.set(n,s),this.isInitialized(n)||this.shouldAutoInitialize())try{let i=this.getOrInitializeService({instanceIdentifier:n});i&&s.resolve(i)}catch{}}return this.instancesDeferred.get(n).promise}getImmediate(t){var i;let n=this.normalizeInstanceIdentifier(t==null?void 0:t.identifier),s=(i=t==null?void 0:t.optional)!=null?i:!1;if(this.isInitialized(n)||this.shouldAutoInitialize())try{return this.getOrInitializeService({instanceIdentifier:n})}catch(r){if(s)return null;throw r}else{if(s)return null;throw Error(`Service ${this.name} is not available`)}}getComponent(){return this.component}setComponent(t){if(t.name!==this.name)throw Error(`Mismatching Component ${t.name} for Provider ${this.name}.`);if(this.component)throw Error(`Component for ${this.name} has already been provided`);if(this.component=t,!!this.shouldAutoInitialize()){if(as(t))try{this.getOrInitializeService({instanceIdentifier:V})}catch{}for(let[n,s]of this.instancesDeferred.entries()){let i=this.normalizeInstanceIdentifier(n);try{let r=this.getOrInitializeService({instanceIdentifier:i});s.resolve(r)}catch{}}}}clearInstance(t=V){this.instancesDeferred.delete(t),this.instancesOptions.delete(t),this.instances.delete(t)}async delete(){let t=Array.from(this.instances.values());await Promise.all([...t.filter(n=>"INTERNAL"in n).map(n=>n.INTERNAL.delete()),...t.filter(n=>"_delete"in n).map(n=>n._delete())])}isComponentSet(){return this.component!=null}isInitialized(t=V){return this.instances.has(t)}getOptions(t=V){return this.instancesOptions.get(t)||{}}initialize(t={}){let{options:n={}}=t,s=this.normalizeInstanceIdentifier(t.instanceIdentifier);if(this.isInitialized(s))throw Error(`${this.name}(${s}) has already been initialized`);if(!this.isComponentSet())throw Error(`Component ${this.name} has not been registered yet`);let i=this.getOrInitializeService({instanceIdentifier:s,options:n});for(let[r,o]of this.instancesDeferred.entries()){let a=this.normalizeInstanceIdentifier(r);s===a&&o.resolve(i)}return i}onInit(t,n){var o;let s=this.normalizeInstanceIdentifier(n),i=(o=this.onInitCallbacks.get(s))!=null?o:new Set;i.add(t),this.onInitCallbacks.set(s,i);let r=this.instances.get(s);return r&&t(r,s),()=>{i.delete(t)}}invokeOnInitCallbacks(t,n){let s=this.onInitCallbacks.get(n);if(s)for(let i of s)try{i(t,n)}catch{}}getOrInitializeService({instanceIdentifier:t,options:n={}}){let s=this.instances.get(t);if(!s&&this.component&&(s=this.component.instanceFactory(this.container,{instanceIdentifier:os(t),options:n}),this.instances.set(t,s),this.instancesOptions.set(t,n),this.invokeOnInitCallbacks(s,t),this.component.onInstanceCreated))try{this.component.onInstanceCreated(this.container,t,s)}catch{}return s||null}normalizeInstanceIdentifier(t=V){return this.component?this.component.multipleInstances?t:V:t}shouldAutoInitialize(){return!!this.component&&this.component.instantiationMode!=="EXPLICIT"}};function os(e){return e===V?void 0:e}function as(e){return e.instantiationMode==="EAGER"}var oe=class{constructor(t){this.name=t,this.providers=new Map}addComponent(t){let n=this.getProvider(t.name);if(n.isComponentSet())throw new Error(`Component ${t.name} has already been registered with ${this.name}`);n.setComponent(t)}addOrOverwriteComponent(t){this.getProvider(t.name).isComponentSet()&&this.providers.delete(t.name),this.addComponent(t)}getProvider(t){if(this.providers.has(t))return this.providers.get(t);let n=new ke(t,this);return this.providers.set(t,n),n}getProviders(){return Array.from(this.providers.values())}};var Nt;(function(e){e.LAZY="LAZY",e.EAGER="EAGER",e.EXPLICIT="EXPLICIT"})(Nt||(Nt={}));var Lt;(function(e){e.PUBLIC="PUBLIC",e.PRIVATE="PRIVATE",e.VERSION="VERSION"})(Lt||(Lt={}));var cs=[],b;(function(e){e[e.DEBUG=0]="DEBUG",e[e.VERBOSE=1]="VERBOSE",e[e.INFO=2]="INFO",e[e.WARN=3]="WARN",e[e.ERROR=4]="ERROR",e[e.SILENT=5]="SILENT"})(b||(b={}));var ls={debug:b.DEBUG,verbose:b.VERBOSE,info:b.INFO,warn:b.WARN,error:b.ERROR,silent:b.SILENT},us=b.INFO,ds={[b.DEBUG]:"log",[b.VERBOSE]:"log",[b.INFO]:"info",[b.WARN]:"warn",[b.ERROR]:"error"},fs=(e,t,...n)=>{if(t<e.logLevel)return;let s=new Date().toISOString(),i=ds[t];if(i)console[i](`[${s}]  ${e.name}:`,...n);else throw new Error(`Attempted to log a message with an invalid logType (value: ${t})`)},F=class{constructor(t){this.name=t,this._logLevel=us,this._logHandler=fs,this._userLogHandler=null,cs.push(this)}get logLevel(){return this._logLevel}set logLevel(t){if(!(t in b))throw new TypeError(`Invalid value "${t}" assigned to \`logLevel\``);this._logLevel=t}setLogLevel(t){this._logLevel=typeof t=="string"?ls[t]:t}get logHandler(){return this._logHandler}set logHandler(t){if(typeof t!="function")throw new TypeError("Value assigned to `logHandler` must be a function");this._logHandler=t}get userLogHandler(){return this._userLogHandler}set userLogHandler(t){this._userLogHandler=t}debug(...t){this._userLogHandler&&this._userLogHandler(this,b.DEBUG,...t),this._logHandler(this,b.DEBUG,...t)}log(...t){this._userLogHandler&&this._userLogHandler(this,b.VERBOSE,...t),this._logHandler(this,b.VERBOSE,...t)}info(...t){this._userLogHandler&&this._userLogHandler(this,b.INFO,...t),this._logHandler(this,b.INFO,...t)}warn(...t){this._userLogHandler&&this._userLogHandler(this,b.WARN,...t),this._logHandler(this,b.WARN,...t)}error(...t){this._userLogHandler&&this._userLogHandler(this,b.ERROR,...t),this._logHandler(this,b.ERROR,...t)}};var hs=(e,t)=>t.some(n=>e instanceof n),Pt,Mt;function ps(){return Pt||(Pt=[IDBDatabase,IDBObjectStore,IDBIndex,IDBCursor,IDBTransaction])}function ms(){return Mt||(Mt=[IDBCursor.prototype.advance,IDBCursor.prototype.continue,IDBCursor.prototype.continuePrimaryKey])}var xt=new WeakMap,Ne=new WeakMap,Ft=new WeakMap,De=new WeakMap,Pe=new WeakMap;function gs(e){let t=new Promise((n,s)=>{let i=()=>{e.removeEventListener("success",r),e.removeEventListener("error",o)},r=()=>{n(C(e.result)),i()},o=()=>{s(e.error),i()};e.addEventListener("success",r),e.addEventListener("error",o)});return t.then(n=>{n instanceof IDBCursor&&xt.set(n,e)}).catch(()=>{}),Pe.set(t,e),t}function Es(e){if(Ne.has(e))return;let t=new Promise((n,s)=>{let i=()=>{e.removeEventListener("complete",r),e.removeEventListener("error",o),e.removeEventListener("abort",o)},r=()=>{n(),i()},o=()=>{s(e.error||new DOMException("AbortError","AbortError")),i()};e.addEventListener("complete",r),e.addEventListener("error",o),e.addEventListener("abort",o)});Ne.set(e,t)}var Le={get(e,t,n){if(e instanceof IDBTransaction){if(t==="done")return Ne.get(e);if(t==="objectStoreNames")return e.objectStoreNames||Ft.get(e);if(t==="store")return n.objectStoreNames[1]?void 0:n.objectStore(n.objectStoreNames[0])}return C(e[t])},set(e,t,n){return e[t]=n,!0},has(e,t){return e instanceof IDBTransaction&&(t==="done"||t==="store")?!0:t in e}};function Ut(e){Le=e(Le)}function _s(e){return e===IDBDatabase.prototype.transaction&&!("objectStoreNames"in IDBTransaction.prototype)?function(t,...n){let s=e.call(ae(this),t,...n);return Ft.set(s,t.sort?t.sort():[t]),C(s)}:ms().includes(e)?function(...t){return e.apply(ae(this),t),C(xt.get(this))}:function(...t){return C(e.apply(ae(this),t))}}function bs(e){return typeof e=="function"?_s(e):(e instanceof IDBTransaction&&Es(e),hs(e,ps())?new Proxy(e,Le):e)}function C(e){if(e instanceof IDBRequest)return gs(e);if(De.has(e))return De.get(e);let t=bs(e);return t!==e&&(De.set(e,t),Pe.set(t,e)),t}var ae=e=>Pe.get(e);function Ht(e,t,{blocked:n,upgrade:s,blocking:i,terminated:r}={}){let o=indexedDB.open(e,t),a=C(o);return s&&o.addEventListener("upgradeneeded",c=>{s(C(o.result),c.oldVersion,c.newVersion,C(o.transaction),c)}),n&&o.addEventListener("blocked",c=>n(c.oldVersion,c.newVersion,c)),a.then(c=>{r&&c.addEventListener("close",()=>r()),i&&c.addEventListener("versionchange",l=>i(l.oldVersion,l.newVersion,l))}).catch(()=>{}),a}var ys=["get","getKey","getAll","getAllKeys","count"],ws=["put","add","delete","clear"],Me=new Map;function Bt(e,t){if(!(e instanceof IDBDatabase&&!(t in e)&&typeof t=="string"))return;if(Me.get(t))return Me.get(t);let n=t.replace(/FromIndex$/,""),s=t!==n,i=ws.includes(n);if(!(n in(s?IDBIndex:IDBObjectStore).prototype)||!(i||ys.includes(n)))return;let r=async function(o,...a){let c=this.transaction(o,i?"readwrite":"readonly"),l=c.store;return s&&(l=l.index(a.shift())),(await Promise.all([l[n](...a),i&&c.done]))[0]};return Me.set(t,r),r}Ut(e=>({...e,get:(t,n,s)=>Bt(t,n)||e.get(t,n,s),has:(t,n)=>!!Bt(t,n)||e.has(t,n)}));var Fe=class{constructor(t){this.container=t}getPlatformInfoString(){return this.container.getProviders().map(n=>{if(As(n)){let s=n.getImmediate();return`${s.library}/${s.version}`}else return null}).filter(n=>n).join(" ")}};function As(e){let t=e.getComponent();return(t==null?void 0:t.type)==="VERSION"}var Ue="@firebase/app",$t="0.16.8";var I=new F("@firebase/app"),Ts="@firebase/app-compat",Ss="@firebase/analytics-compat",Rs="@firebase/analytics",Cs="@firebase/app-check-compat",Os="@firebase/app-check",Is="@firebase/auth",vs="@firebase/auth-compat",ks="@firebase/crashlytics",Ds="@firebase/database",Ns="@firebase/data-connect",Ls="@firebase/database-compat",Ps="@firebase/functions",Ms="@firebase/functions-compat",xs="@firebase/installations",Fs="@firebase/installations-compat",Us="@firebase/messaging",Bs="@firebase/messaging-compat",Hs="@firebase/performance",$s="@firebase/performance-compat",Gs="@firebase/remote-config",Vs="@firebase/remote-config-compat",Ws="@firebase/storage",js="@firebase/storage-compat",zs="@firebase/firestore",qs="@firebase/ai",Ks="@firebase/firestore-compat",Ys="firebase";var Be="[DEFAULT]",Js={[Ue]:"fire-core",[Ts]:"fire-core-compat",[Rs]:"fire-analytics",[Ss]:"fire-analytics-compat",[Os]:"fire-app-check",[Cs]:"fire-app-check-compat",[Is]:"fire-auth",[vs]:"fire-auth-compat",[ks]:"fire-cls",[Ds]:"fire-rtdb",[Ns]:"fire-data-connect",[Ls]:"fire-rtdb-compat",[Ps]:"fire-fn",[Ms]:"fire-fn-compat",[xs]:"fire-iid",[Fs]:"fire-iid-compat",[Us]:"fire-fcm",[Bs]:"fire-fcm-compat",[Hs]:"fire-perf",[$s]:"fire-perf-compat",[Gs]:"fire-rc",[Vs]:"fire-rc-compat",[Ws]:"fire-gcs",[js]:"fire-gcs-compat",[zs]:"fire-fst",[Ks]:"fire-fst-compat",[qs]:"fire-vertex","fire-js":"fire-js",[Ys]:"fire-js-all"};var le=new Map,Xs=new Map,He=new Map;function Gt(e,t){try{e.container.addComponent(t)}catch(n){I.debug(`Component ${t.name} failed to register with FirebaseApp ${e.name}`,n)}}function U(e){let t=e.name;if(He.has(t))return I.debug(`There were multiple attempts to register component ${t}.`),!1;He.set(t,e);for(let n of le.values())Gt(n,e);for(let n of Xs.values())Gt(n,e);return!0}function X(e,t){let n=e.container.getProvider("heartbeat").getImmediate({optional:!0});return n&&n.triggerHeartbeat(),e.container.getProvider(t)}function zt(e){return e==null?!1:e.settings!==void 0}var Qs={"no-app":"No Firebase App '{$appName}' has been created - call initializeApp() first","bad-app-name":"Illegal App name: '{$appName}'","duplicate-app":"Firebase App named '{$appName}' already exists with different {$mismatchedParam}. Existing: '{$oldValue}'. New: '{$newValue}'.","app-deleted":"Firebase App named '{$appName}' already deleted","server-app-deleted":"Firebase Server App has been deleted","no-options":"Need to provide options, when not being deployed to hosting via source.","invalid-app-argument":"firebase.{$appName}() takes either no argument or a Firebase App instance.","invalid-log-argument":"First argument to `onLog` must be null or a function.","idb-open":"Error thrown when opening IndexedDB. Original error: {$originalErrorMessage}.","idb-get":"Error thrown when reading from IndexedDB. Original error: {$originalErrorMessage}.","idb-set":"Error thrown when writing to IndexedDB. Original error: {$originalErrorMessage}.","idb-delete":"Error thrown when deleting from IndexedDB. Original error: {$originalErrorMessage}.","finalization-registry-not-supported":"FirebaseServerApp deleteOnDeref field defined but the JS runtime does not support FinalizationRegistry.","invalid-server-app-environment":"FirebaseServerApp is not for use in browser environments."},N=new G("app","Firebase",Qs);var $e=class{constructor(t,n,s){this._isDeleted=!1,this._options={...t},this._config={...n},this._name=n.name,this._automaticDataCollectionEnabled=n.automaticDataCollectionEnabled,this._container=s,this.container.addComponent(new S("app",()=>this,"PUBLIC"))}get automaticDataCollectionEnabled(){return this.checkDestroyed(),this._automaticDataCollectionEnabled}set automaticDataCollectionEnabled(t){this.checkDestroyed(),this._automaticDataCollectionEnabled=t}get name(){return this.checkDestroyed(),this._name}get options(){return this.checkDestroyed(),this._options}get config(){return this.checkDestroyed(),this._config}get container(){return this._container}get isDeleted(){return this._isDeleted}set isDeleted(t){this._isDeleted=t}checkDestroyed(){if(this.isDeleted)throw N.create("app-deleted",{appName:this._name})}};function je(e,t={}){let n=e;typeof t!="object"&&(t={name:t});let s={name:Be,automaticDataCollectionEnabled:!0,...t},i=s.name;if(typeof i!="string"||!i)throw N.create("bad-app-name",{appName:String(i)});if(n||(n=ve()),!n)throw N.create("no-options");let r=le.get(i);if(r)if(ie(n,r.options)){if(ie(s,r.config))return r;throw N.create("duplicate-app",{appName:i,mismatchedParam:"config",oldValue:JSON.stringify(r.config),newValue:JSON.stringify(s)})}else throw N.create("duplicate-app",{appName:i,mismatchedParam:"options",oldValue:JSON.stringify(r.options),newValue:JSON.stringify(n)});let o=new oe(i);for(let c of He.values())o.addComponent(c);let a=new $e(n,s,o);return le.set(i,a),a}function ue(e=Be){let t=le.get(e);if(!t&&e===Be&&ve())return je();if(!t)throw N.create("no-app",{appName:e});return t}function O(e,t,n){var o;let s=(o=Js[e])!=null?o:e;n&&(s+=`-${n}`);let i=s.match(/\s|\//),r=t.match(/\s|\//);if(i||r){let a=[`Unable to register library "${s}" with version "${t}":`];i&&a.push(`library name "${s}" contains illegal characters (whitespace or "/")`),i&&r&&a.push("and"),r&&a.push(`version name "${t}" contains illegal characters (whitespace or "/")`),I.warn(a.join(" "));return}U(new S(`${s}-version`,()=>({library:s,version:t}),"VERSION"))}var Zs="firebase-heartbeat-database",ei=1,J="firebase-heartbeat-store",xe=null;function qt(){return xe||(xe=Ht(Zs,ei,{upgrade:(e,t)=>{switch(t){case 0:try{e.createObjectStore(J)}catch(n){console.warn(n)}}}}).catch(e=>{throw N.create("idb-open",{originalErrorMessage:e.message})})),xe}async function ti(e){try{let n=(await qt()).transaction(J),s=await n.objectStore(J).get(Kt(e));return await n.done,s}catch(t){if(t instanceof R)I.warn(t.message);else{let n=N.create("idb-get",{originalErrorMessage:t==null?void 0:t.message});I.warn(n.message)}}}async function Vt(e,t){try{let s=(await qt()).transaction(J,"readwrite");await s.objectStore(J).put(t,Kt(e)),await s.done}catch(n){if(n instanceof R)I.warn(n.message);else{let s=N.create("idb-set",{originalErrorMessage:n==null?void 0:n.message});I.warn(s.message)}}}function Kt(e){return`${e.name}!${e.options.appId}`}var ni=1024,si=30,Ge=class{constructor(t){this.container=t,this._heartbeatsCache=null;let n=this.container.getProvider("app").getImmediate();this._storage=new Ve(n),this._heartbeatsCachePromise=this._storage.read().then(s=>(this._heartbeatsCache=s,s))}async triggerHeartbeat(){var t,n;try{let i=this.container.getProvider("platform-logger").getImmediate().getPlatformInfoString(),r=Wt();if(((t=this._heartbeatsCache)==null?void 0:t.heartbeats)==null&&(this._heartbeatsCache=await this._heartbeatsCachePromise,((n=this._heartbeatsCache)==null?void 0:n.heartbeats)==null)||this._heartbeatsCache.lastSentHeartbeatDate===r||this._heartbeatsCache.heartbeats.some(o=>o.date===r))return;if(this._heartbeatsCache.heartbeats.push({date:r,agent:i}),this._heartbeatsCache.heartbeats.length>si){let o=ri(this._heartbeatsCache.heartbeats);this._heartbeatsCache.heartbeats.splice(o,1)}return this._storage.overwrite(this._heartbeatsCache)}catch(s){I.warn(s)}}async getHeartbeatsHeader(){var t;try{if(this._heartbeatsCache===null&&await this._heartbeatsCachePromise,((t=this._heartbeatsCache)==null?void 0:t.heartbeats)==null||this._heartbeatsCache.heartbeats.length===0)return"";let n=Wt(),{heartbeatsToSend:s,unsentEntries:i}=ii(this._heartbeatsCache.heartbeats),r=Ie(JSON.stringify({version:2,heartbeats:s}));return this._heartbeatsCache.lastSentHeartbeatDate=n,i.length>0?(this._heartbeatsCache.heartbeats=i,await this._storage.overwrite(this._heartbeatsCache)):(this._heartbeatsCache.heartbeats=[],this._storage.overwrite(this._heartbeatsCache)),r}catch(n){return I.warn(n),""}}};function Wt(){return new Date().toISOString().substring(0,10)}function ii(e,t=ni){let n=[],s=e.slice();for(let i of e){let r=n.find(o=>o.agent===i.agent);if(r){if(r.dates.push(i.date),jt(n)>t){r.dates.pop();break}}else if(n.push({agent:i.agent,dates:[i.date]}),jt(n)>t){n.pop();break}s=s.slice(1)}return{heartbeatsToSend:n,unsentEntries:s}}var Ve=class{constructor(t){this.app=t,this._canUseIndexedDBPromise=this.runIndexedDBEnvironmentCheck()}async runIndexedDBEnvironmentCheck(){return Y()?kt().then(()=>!0).catch(()=>!1):!1}async read(){if(await this._canUseIndexedDBPromise){let n=await ti(this.app);return n!=null&&n.heartbeats?n:{heartbeats:[]}}else return{heartbeats:[]}}async overwrite(t){var s;if(await this._canUseIndexedDBPromise){let i=await this.read();return Vt(this.app,{lastSentHeartbeatDate:(s=t.lastSentHeartbeatDate)!=null?s:i.lastSentHeartbeatDate,heartbeats:t.heartbeats})}else return}async add(t){var s;if(await this._canUseIndexedDBPromise){let i=await this.read();return Vt(this.app,{lastSentHeartbeatDate:(s=t.lastSentHeartbeatDate)!=null?s:i.lastSentHeartbeatDate,heartbeats:[...i.heartbeats,...t.heartbeats]})}else return}};function jt(e){return Ie(JSON.stringify({version:2,heartbeats:e})).length}function ri(e){if(e.length===0)return-1;let t=0,n=e[0].date;for(let s=1;s<e.length;s++)e[s].date<n&&(n=e[s].date,t=s);return t}function oi(e){U(new S("platform-logger",t=>new Fe(t),"PRIVATE")),U(new S("heartbeat",t=>new Ge(t),"PRIVATE")),O(Ue,$t,e),O(Ue,$t,"esm2020"),O("fire-js","")}var We="firebase-js-sdk-policy",ai=["https://www.googletagmanager.com/gtag/js","https://apis.google.com/js/api.js","https://www.google.com/recaptcha/api.js","https://www.google.com/recaptcha/enterprise.js"],ce,Yt=!1;function Jt(e){if(!ai.some(n=>e.startsWith(n)&&(e.length===n.length||e.charAt(n.length)==="?")))throw new TypeError(`Firebase: Refusing to load untrusted script URL: ${e}`);return e}function ci(){if(ce===void 0){ce=null;let e=typeof window!="undefined"?window.trustedTypes:void 0;if(e!=null&&e.createPolicy)try{ce=e.createPolicy(We,{createScriptURL:Jt})}catch{Yt=!0}}return ce}function Xt(e,t){Jt(t);let n=ci();if(n){e.src=n.createScriptURL(t);return}try{e.src=t}catch(s){throw Yt&&I.error(`Unable to load ${t} because this page requires Trusted Types for scripts but does not allow the "${We}" Trusted Types policy. To fix this, add "${We}" to the trusted-types directive of the page's Content-Security-Policy.`),s}}oi("");var li="firebase",ui="13.5.1";O(li,ui,"app");var Qt="@firebase/ai",Je="3.2.0";var q="AI",di="global",fi="firebasevertexai.googleapis.com",fe="v1beta",Zt=Je,hi="gl-js",pi="hybrid",mi=180*1e3,gi="gemini-3.5-flash-lite";var p=class e extends R{constructor(t,n,s){let i=q,r=`${i}/${t}`,o=`${i}: ${n} (${r})`;super(t,o),this.code=t,this.customErrorData=s,Error.captureStackTrace&&Error.captureStackTrace(this,e),Object.setPrototypeOf(this,e.prototype),this.toString=()=>o}};var en=["user","model","function","system"];var an={HARM_SEVERITY_NEGLIGIBLE:"HARM_SEVERITY_NEGLIGIBLE",HARM_SEVERITY_LOW:"HARM_SEVERITY_LOW",HARM_SEVERITY_MEDIUM:"HARM_SEVERITY_MEDIUM",HARM_SEVERITY_HIGH:"HARM_SEVERITY_HIGH",HARM_SEVERITY_UNSUPPORTED:"HARM_SEVERITY_UNSUPPORTED"};var A={STOP:"STOP",MAX_TOKENS:"MAX_TOKENS",SAFETY:"SAFETY",RECITATION:"RECITATION",OTHER:"OTHER",BLOCKLIST:"BLOCKLIST",PROHIBITED_CONTENT:"PROHIBITED_CONTENT",SPII:"SPII",MALFORMED_FUNCTION_CALL:"MALFORMED_FUNCTION_CALL",IMAGE_SAFETY:"IMAGE_SAFETY",IMAGE_PROHIBITED_CONTENT:"IMAGE_PROHIBITED_CONTENT",IMAGE_OTHER:"IMAGE_OTHER",NO_IMAGE:"NO_IMAGE",IMAGE_RECITATION:"IMAGE_RECITATION",LANGUAGE:"LANGUAGE",UNEXPECTED_TOOL_CALL:"UNEXPECTED_TOOL_CALL",TOO_MANY_TOOL_CALLS:"TOO_MANY_TOOL_CALLS",MISSING_THOUGHT_SIGNATURE:"MISSING_THOUGHT_SIGNATURE",MALFORMED_RESPONSE:"MALFORMED_RESPONSE"};var v={PREFER_ON_DEVICE:"prefer_on_device",ONLY_ON_DEVICE:"only_on_device",ONLY_IN_CLOUD:"only_in_cloud",PREFER_IN_CLOUD:"prefer_in_cloud"},Xe={ON_DEVICE:"on_device",IN_CLOUD:"in_cloud"};var h={ERROR:"error",REQUEST_ERROR:"request-error",RESPONSE_ERROR:"response-error",FETCH_ERROR:"fetch-error",SESSION_CLOSED:"session-closed",INVALID_CONTENT:"invalid-content",API_NOT_ENABLED:"api-not-enabled",ALREADY_INITIALIZED:"already-initialized",INVALID_SCHEMA:"invalid-schema",NO_API_KEY:"no-api-key",NO_APP_ID:"no-app-id",NO_MODEL:"no-model",NO_PROJECT_ID:"no-project-id",PARSE_FAILED:"parse-failed",UNSUPPORTED:"unsupported",DEVICE_MODEL_NOT_INITIALIZED:"device-model-not-initialized"};var L={AGENT_PLATFORM:"AGENT_PLATFORM",GOOGLE_AI:"GOOGLE_AI"};var he=class{constructor(t){this.backendType=t}},j=class extends he{constructor(){super(L.GOOGLE_AI)}_getModelPath(t,n){return`/${fe}/projects/${t}/${n}`}_getTemplatePath(t,n){return`/${fe}/projects/${t}/templates/${n}`}},pe=class extends he{constructor(t){super(L.AGENT_PLATFORM),this.location=di,t&&(this.location=t)}_getModelPath(t,n){return`/${fe}/projects/${t}/locations/${this.location}/${n}`}_getTemplatePath(t,n){return`/${fe}/projects/${t}/locations/${this.location}/templates/${n}`}};function Ei(e){if(e instanceof j)return`${q}/googleai`;if(e instanceof pe)return`${q}/agentplatform/${e.location}`;throw new p(h.ERROR,`Invalid backend: ${JSON.stringify(e.backendType)}`)}function _i(e){let t=e.split("/");if(t[0]!==q)throw new p(h.ERROR,`Invalid instance identifier, unknown prefix '${t[0]}'`);switch(t[1]){case"agentplatform":let s=t[2];if(!s)throw new p(h.ERROR,`Invalid instance identifier, unknown location '${e}'`);return new pe(s);case"googleai":return new j;default:throw new p(h.ERROR,`Invalid instance identifier string: '${e}'`)}}var y=new F("@firebase/ai"),B;(function(e){e.UNAVAILABLE="unavailable",e.DOWNLOADABLE="downloadable",e.DOWNLOADING="downloading",e.AVAILABLE="available"})(B||(B={}));var cn={type:"text",languages:["en"]},ze=[cn,{type:"image"}],qe=[cn],me=class e{constructor(t,n,s){this.languageModelProvider=t,this.mode=n,this.downloadPromise=null,this.downloadRequested=!1,this.onDeviceParams={createOptions:{expectedInputs:ze,expectedOutputs:qe}},s&&(this.onDeviceParams=s,this.onDeviceParams.createOptions?(this.onDeviceParams.createOptions.expectedInputs||(this.onDeviceParams.createOptions.expectedInputs=ze),this.onDeviceParams.createOptions.expectedOutputs||(this.onDeviceParams.createOptions.expectedOutputs=qe)):this.onDeviceParams.createOptions={expectedInputs:ze,expectedOutputs:qe})}async isAvailable(t){return await this.getOnDeviceStatus(t)==="available"}async getOnDeviceStatus(t,n={}){var i;let s=await((i=this.languageModelProvider)==null?void 0:i.availability(this.onDeviceParams.createOptions));if(s===B.DOWNLOADABLE||s===B.DOWNLOADING){if(!this.downloadRequested)return y.debug("On-device model needs to be downloaded, but initializeDeviceModel() has not been called."),"not-initialized";if(this.downloadPromise){if(!n.waitForDownload)return"download-in-progress";y.debug("Waiting for download of LanguageModel to complete.");try{await this.downloadPromise}catch(r){throw new p(h.ERROR,r.message)}}}else if(s!==B.AVAILABLE)return y.debug(`On-device inference unavailable because availability is "${s}".`),"unavailable";return e.isOnDeviceRequest(t)?"available":(y.debug("On-device inference unavailable because request is incompatible."),"request-not-supported")}async generateContent(t){let n=await this.createSession(),s=await Promise.all(t.contents.map(e.toLanguageModelMessage)),i=await n.prompt(s,this.onDeviceParams.promptOptions);return e.toResponse(i)}async generateContentStream(t){let n=await this.createSession(),s=await Promise.all(t.contents.map(e.toLanguageModelMessage)),i=n.promptStreaming(s,this.onDeviceParams.promptOptions);return e.toStreamResponse(i)}async countTokens(t){throw new p(h.REQUEST_ERROR,"Count Tokens is not yet available for on-device model.")}static isOnDeviceRequest(t){if(t.contents.length===0)return y.debug("Empty prompt rejected for on-device inference."),!1;for(let n of t.contents){if(n.parts.some(s=>"functionResponse"in s))return y.debug("Content with a function response part rejected for on-device inference."),!1;for(let s of n.parts)if("inlineData"in s&&s.inlineData&&e.SUPPORTED_MIME_TYPES.indexOf(s.inlineData.mimeType)===-1)return y.debug(`Unsupported mime type "${s.inlineData.mimeType}" rejected for on-device inference.`),!1}return!0}async downloadIfAvailable(t){var s;let n=await((s=this.languageModelProvider)==null?void 0:s.availability(this.onDeviceParams.createOptions));return(n===B.DOWNLOADABLE||n===B.DOWNLOADING)&&this.download(t),n}download(t){var i,r;if(this.downloadPromise)return;let n={...this.onDeviceParams.createOptions};n&&!n.monitor&&t&&(n.monitor=o=>{o.addEventListener("downloadprogress",a=>{t(a.loaded)})}),this.downloadRequested=!0;let s=(i=this.languageModelProvider)==null?void 0:i.create(n);s==null||s.catch(()=>{this.downloadRequested=!1}),this.downloadPromise=(r=s==null?void 0:s.finally(()=>{this.downloadPromise=null}))!=null?r:null}static async toLanguageModelMessage(t){let n=await Promise.all(t.parts.map(e.toLanguageModelMessageContent));return{role:e.toLanguageModelMessageRole(t.role),content:n}}static async toLanguageModelMessageContent(t){if("text"in t&&typeof t.text=="string")return{type:"text",value:t.text};if("inlineData"in t&&t.inlineData){let s=await(await fetch(`data:${t.inlineData.mimeType};base64,${t.inlineData.data}`)).blob();return{type:"image",value:await createImageBitmap(s)}}throw new p(h.REQUEST_ERROR,"Processing of this Part type is not currently supported.")}static toLanguageModelMessageRole(t){return t==="model"?"assistant":"user"}async createSession(){if(!this.languageModelProvider)throw new p(h.UNSUPPORTED,"Chrome AI requested for unsupported browser version.");let t=await this.languageModelProvider.create(this.onDeviceParams.createOptions);return this.oldSession&&this.oldSession.destroy(),this.oldSession=t,t}static toResponse(t){return{json:async()=>({candidates:[{content:{parts:[{text:t}]}}]})}}static toStreamResponse(t){let n=new TextEncoder;return{body:t.pipeThrough(new TransformStream({transform(s,i){let r=JSON.stringify({candidates:[{content:{role:"model",parts:[{text:s}]}}]});i.enqueue(n.encode(`data: ${r}

`))}}))}}};me.SUPPORTED_MIME_TYPES=["image/jpeg","image/png"];function bi(e,t,n){let i=(t||K()).LanguageModel;if(i&&e)return new me(i,e,n)}var Qe=class{constructor(t,n,s,i,r){this.app=t,this.backend=n,this._authProvider=s,this._appCheckProvider=i,this.chromeAdapterFactory=r,this._auth=null,this._appCheck=null}get auth(){return!this._auth&&this._authProvider&&(this._auth=this._authProvider.getImmediate({optional:!0})),this._auth}get appCheck(){return!this._appCheck&&this._appCheckProvider&&(this._appCheck=this._appCheckProvider.getImmediate({optional:!0})),this._appCheck}_delete(){return Promise.resolve()}set options(t){this._options=t}get options(){return this._options}};function yi(e,{instanceIdentifier:t}){if(!t)throw new p(h.ERROR,"AIService instance identifier is undefined.");let n=_i(t),s=e.getProvider("app").getImmediate(),i=e.getProvider("auth-internal"),r=e.getProvider("app-check-internal");return new Qe(s,n,i,r,bi)}function wi(e){var n,s,i,r,o,a;if((s=(n=e.app)==null?void 0:n.options)!=null&&s.apiKey)if((r=(i=e.app)==null?void 0:i.options)!=null&&r.projectId){if(!((a=(o=e.app)==null?void 0:o.options)!=null&&a.appId))throw new p(h.NO_APP_ID,'The "appId" field is empty in the local Firebase config. Firebase AI requires this field to contain a valid app ID.')}else throw new p(h.NO_PROJECT_ID,'The "projectId" field is empty in the local Firebase config. Firebase AI requires this field to contain a valid project ID.');else throw new p(h.NO_API_KEY,'The "apiKey" field is empty in the local Firebase config. Firebase AI requires this field to contain a valid API key.');let t={apiKey:e.app.options.apiKey,project:e.app.options.projectId,appId:e.app.options.appId,automaticDataCollectionEnabled:e.app.automaticDataCollectionEnabled,backend:e.backend};if(zt(e.app)&&e.app.settings.appCheckToken){let c=e.app.settings.appCheckToken;t.getAppCheckToken=()=>Promise.resolve({token:c})}else t.getAppCheckToken=async()=>{var l;let c=e.appCheck;if(c)return(l=e.options)!=null&&l.useLimitedUseAppCheckTokens?c.getLimitedUseToken():c.getToken()};return t.getAuthToken=async()=>{let c=e.auth;return c?c.getToken():null},t}var Ze=class e{constructor(t,n){this._apiSettings=wi(t),this.model=e.normalizeModelName(n,this._apiSettings.backend.backendType)}static normalizeModelName(t,n){return n===L.GOOGLE_AI?e.normalizeGoogleAIModelName(t):e.normalizeVertexAIModelName(t)}static normalizeGoogleAIModelName(t){return`models/${t}`}static normalizeVertexAIModelName(t){let n;return t.includes("/")?t.startsWith("models/")?n=`publishers/google/${t}`:n=t:n=`publishers/google/models/${t}`,n}};var Ai="Timeout has expired.",Ke="AbortError",et=class{constructor(t){this.params=t}toString(){let t=new URL(this.baseUrl);return t.pathname=this.pathname,t.search=this.queryParams.toString(),t.toString()}get pathname(){return this.params.templateId?`${this.params.apiSettings.backend._getTemplatePath(this.params.apiSettings.project,this.params.templateId)}:${this.params.task}`:`${this.params.apiSettings.backend._getModelPath(this.params.apiSettings.project,this.params.model)}:${this.params.task}`}get baseUrl(){var t,n;return(n=(t=this.params.singleRequestOptions)==null?void 0:t.baseUrl)!=null?n:`https://${fi}`}get queryParams(){let t=new URLSearchParams;return this.params.stream&&t.set("alt","sse"),t}};function Ti(e){let t=[];return t.push(`${hi}/${Zt}`),t.push(`fire/${Zt}`),(e.params.apiSettings.inferenceMode===v.PREFER_ON_DEVICE||e.params.apiSettings.inferenceMode===v.PREFER_IN_CLOUD)&&t.push(pi),t.join(" ")}async function Si(e){let t=new Headers;if(t.append("Content-Type","application/json"),t.append("x-goog-api-client",Ti(e)),t.append("x-goog-api-key",e.params.apiSettings.apiKey),e.params.apiSettings.automaticDataCollectionEnabled&&t.append("X-Firebase-Appid",e.params.apiSettings.appId),e.params.apiSettings.getAppCheckToken){let n=await e.params.apiSettings.getAppCheckToken();n&&(t.append("X-Firebase-AppCheck",n.token),n.error&&y.warn(`Unable to obtain a valid App Check token: ${n.error.message}`))}if(e.params.apiSettings.getAuthToken){let n=await e.params.apiSettings.getAuthToken();n&&t.append("Authorization",`Firebase ${n.accessToken}`)}return t}async function rt(e,t){var l,f,u;let n=new et(e),s,i=(l=e.singleRequestOptions)==null?void 0:l.signal,r=((f=e.singleRequestOptions)==null?void 0:f.timeout)!=null&&e.singleRequestOptions.timeout>=0?e.singleRequestOptions.timeout:mi,o=new AbortController,a=setTimeout(()=>{o.abort(new DOMException(Ai,Ke)),y.debug(`Aborting request to ${n} due to timeout (${r}ms)`)},r),c=AbortSignal.any(i?[i,o.signal]:[o.signal]);if(i&&i.aborted)throw clearTimeout(a),new DOMException((u=i.reason)!=null?u:"Aborted externally before fetch",Ke);try{let d={method:"POST",headers:await Si(n),signal:c,body:t};if(s=await fetch(n.toString(),d),!s.ok){let E="",m;try{let _=await s.json();E=_.error.message,_.error.details&&(E+=` ${JSON.stringify(_.error.details)}`,m=_.error.details)}catch{}throw s.status===403&&m&&m.some(_=>_.reason==="SERVICE_DISABLED")&&m.some(_=>{var M,$;return($=(M=_.links)==null?void 0:M[0])==null?void 0:$.description.includes("Google developers console API activation")})?new p(h.API_NOT_ENABLED,`The Firebase AI SDK requires the Firebase AI API ('firebasevertexai.googleapis.com') to be enabled in your Firebase project. Enable this API by visiting the Firebase Console at https://console.firebase.google.com/project/${n.params.apiSettings.project}/ailogic/ and clicking "Get started". If you enabled this API recently, wait a few minutes for the action to propagate to our systems and then retry.`,{status:s.status,statusText:s.statusText,errorDetails:m}):new p(h.FETCH_ERROR,`Error fetching from ${n}: [${s.status} ${s.statusText}] ${E}`,{status:s.status,statusText:s.statusText,errorDetails:m})}}catch(d){let E=d;throw d.code!==h.FETCH_ERROR&&d.code!==h.API_NOT_ENABLED&&d instanceof Error&&d.name!==Ke&&(E=new p(h.ERROR,`Error fetching from ${n.toString()}: ${d.message}`),E.stack=d.stack),E}finally{clearTimeout(a)}return s}function de(e){if(e.candidates&&e.candidates.length>0){if(e.candidates.length>1&&y.warn(`This response had ${e.candidates.length} candidates. Returning text from the first candidate only. Access response.candidates directly to use the other candidates.`),un(e.candidates[0]))throw new p(h.RESPONSE_ERROR,`Response error: ${W(e)}. Response body stored in error.response`,{response:e});return!0}else return!1}function k(e){return"type"in e&&e.type?e:e.text!==void 0?{...e,type:"text"}:e.inlineData!==void 0?{...e,type:"inlineData"}:e.functionCall!==void 0?{...e,type:"functionCall"}:e.functionResponse!==void 0?{...e,type:"functionResponse"}:e.fileData!==void 0?{...e,type:"fileData"}:e.executableCode!==void 0?{...e,type:"executableCode"}:e.codeExecutionResult!==void 0?{...e,type:"codeExecutionResult"}:e}function ge(e,t=Xe.IN_CLOUD){var s,i;if((s=e.candidates)!=null&&s[0]&&!e.candidates[0].hasOwnProperty("index")&&(e.candidates[0].index=0),e.candidates)for(let r of e.candidates)(i=r.content)!=null&&i.parts&&(r.content.parts=r.content.parts.map(k));let n=Ri(e);return n.inferenceSource=t,n}function Ri(e){return e.text=()=>{if(de(e))return tn(e,t=>!("thought"in t&&t.thought));if(e.promptFeedback)throw new p(h.RESPONSE_ERROR,`Text not available. ${W(e)}`,{response:e});return""},e.thoughtSummary=()=>{if(de(e)){let t=tn(e,n=>!!("thought"in n&&n.thought));return t===""?void 0:t}else if(e.promptFeedback)throw new p(h.RESPONSE_ERROR,`Thought summary not available. ${W(e)}`,{response:e})},e.inlineDataParts=()=>{if(de(e))return Ci(e);if(e.promptFeedback)throw new p(h.RESPONSE_ERROR,`Data not available. ${W(e)}`,{response:e})},e.functionCalls=()=>{if(de(e))return ln(e);if(e.promptFeedback)throw new p(h.RESPONSE_ERROR,`Function call not available. ${W(e)}`,{response:e})},e}function tn(e,t){var s,i,r,o;let n=[];if((i=(s=e.candidates)==null?void 0:s[0].content)!=null&&i.parts)for(let a of(o=(r=e.candidates)==null?void 0:r[0].content)==null?void 0:o.parts){let c=k(a);c.type==="text"&&t(c)&&n.push(c.text)}return n.length>0?n.join(""):""}function ln(e){var n,s,i,r;if(!e)return;let t=[];if((s=(n=e.candidates)==null?void 0:n[0].content)!=null&&s.parts)for(let o of(r=(i=e.candidates)==null?void 0:i[0].content)==null?void 0:r.parts){let a=k(o);a.type==="functionCall"&&t.push(a.functionCall)}if(t.length>0)return t}function Ci(e){var n,s,i,r;let t=[];if((s=(n=e.candidates)==null?void 0:n[0].content)!=null&&s.parts)for(let o of(r=(i=e.candidates)==null?void 0:i[0].content)==null?void 0:r.parts){let a=k(o);a.type==="inlineData"&&t.push(a)}if(t.length>0)return t}var Oi=[A.RECITATION,A.SAFETY,A.BLOCKLIST,A.PROHIBITED_CONTENT,A.SPII,A.MALFORMED_FUNCTION_CALL,A.IMAGE_SAFETY,A.IMAGE_PROHIBITED_CONTENT,A.IMAGE_OTHER,A.NO_IMAGE,A.IMAGE_RECITATION,A.LANGUAGE,A.UNEXPECTED_TOOL_CALL,A.TOO_MANY_TOOL_CALLS,A.MISSING_THOUGHT_SIGNATURE,A.MALFORMED_RESPONSE];function un(e){return!!e.finishReason&&Oi.some(t=>t===e.finishReason)}function W(e){var n,s,i;let t="";if((!e.candidates||e.candidates.length===0)&&e.promptFeedback)t+="Response was blocked",(n=e.promptFeedback)!=null&&n.blockReason&&(t+=` due to ${e.promptFeedback.blockReason}`),(s=e.promptFeedback)!=null&&s.blockReasonMessage&&(t+=`: ${e.promptFeedback.blockReasonMessage}`);else if((i=e.candidates)!=null&&i[0]){let r=e.candidates[0];un(r)&&(t+=`Candidate was blocked due to ${r.finishReason}`,r.finishMessage&&(t+=`: ${r.finishMessage}`))}return t}function ot(e){if(e!=null){if(typeof e=="string")return{role:"system",parts:[{type:"text",text:e}]};if(e.type==="text"||"text"in e&&typeof e.text=="string")return{role:"system",parts:[x(k(e))]};if(e.parts){let t=e.parts.map(n=>x(k(n)));return e.role?{...e,parts:t}:{role:"system",parts:t}}}}function Q(e){let t=[];if(typeof e=="string")t=[{type:"text",text:e}];else for(let n of e)typeof n=="string"?t.push({type:"text",text:n}):t.push(x(k(n)));return Ii(t)}function Ii(e){let t={role:"user",parts:[]},n=!1,s=!1;for(let i of e)i.type==="functionResponse"||"functionResponse"in i?s=!0:n=!0,t.parts.push(i);if(n&&s)throw new p(h.INVALID_CONTENT,"Within a single message, FunctionResponse cannot be mixed with other type of Part in the request for sending chat message.");if(!n&&!s)throw new p(h.INVALID_CONTENT,"No Content is provided for sending chat message.");return t}function Ye(e){let t;if(e.contents){let n=e;t={...n,contents:n.contents.map(s=>({...s,parts:s.parts?s.parts.map(k):[]}))}}else t={contents:[Q(e)]};return e.systemInstruction&&(t.systemInstruction=ot(e.systemInstruction)),t}function vi(e){return e.parts&&Array.isArray(e.parts)?{...e,parts:e.parts.map(at)}:e}function at(e){let t;if("type"in e){let{type:n,...s}=e;t=s}else t=e;return t.functionResponse&&(t={...t,functionResponse:vi(t.functionResponse)}),t}function ct(e){return e.parts?{...e,parts:e.parts.map(at)}:e}function dn(e){return e==null||typeof e=="string"?e:"parts"in e&&Array.isArray(e.parts)?ct(e):at(e)}function fn(e){let t={...e};return t.contents&&(t.contents=t.contents.map(ct)),t.systemInstruction&&(t.systemInstruction=dn(t.systemInstruction)),t}function ki(e){let t={...e};return t.contents&&(t.contents=t.contents.map(ct)),t.systemInstruction&&(t.systemInstruction=dn(t.systemInstruction)),t}function hn(e){var t,n;if((t=e.safetySettings)==null||t.forEach(s=>{if(s.method)throw new p(h.UNSUPPORTED,"SafetySetting.method is not supported in the the Gemini Developer API. Please remove this property.")}),(n=e.generationConfig)!=null&&n.topK){let s=Math.round(e.generationConfig.topK);s!==e.generationConfig.topK&&(y.warn("topK in GenerationConfig has been rounded to the nearest integer to match the format for requests to the Gemini Developer API."),e.generationConfig.topK=s)}return e}function lt(e){return{candidates:e.candidates?Ni(e.candidates):void 0,promptFeedback:e.promptFeedback?Li(e.promptFeedback):void 0,usageMetadata:e.usageMetadata}}function Di(e,t){return{generateContentRequest:{model:t,...e}}}function Ni(e){let t=[],n;return t&&e.forEach(s=>{var o,a;let i;if(s.citationMetadata&&(i={citations:s.citationMetadata.citationSources}),s.safetyRatings&&(n=s.safetyRatings.map(c=>{var l,f,u;return{...c,severity:(l=c.severity)!=null?l:an.HARM_SEVERITY_UNSUPPORTED,probabilityScore:(f=c.probabilityScore)!=null?f:0,severityScore:(u=c.severityScore)!=null?u:0}})),(a=(o=s.content)==null?void 0:o.parts)!=null&&a.some(c=>"videoMetadata"in c&&c.videoMetadata))throw new p(h.UNSUPPORTED,"Part.videoMetadata is not supported in the Gemini Developer API. Please remove this property.");let r={index:s.index,content:s.content,finishReason:s.finishReason,finishMessage:s.finishMessage,safetyRatings:n,citationMetadata:i,groundingMetadata:s.groundingMetadata,urlContextMetadata:s.urlContextMetadata};t.push(r)}),t}function Li(e){var s;let t=[];return((s=e.safetyRatings)!=null?s:[]).forEach(i=>{var r,o,a;t.push({category:i.category,probability:i.probability,severity:(r=i.severity)!=null?r:an.HARM_SEVERITY_UNSUPPORTED,probabilityScore:(o=i.probabilityScore)!=null?o:0,severityScore:(a=i.severityScore)!=null?a:0,blocked:i.blocked})}),{blockReason:e.blockReason,safetyRatings:t,blockReasonMessage:e.blockReasonMessage}}var nn=/^data\: (.*)(?:\n\n|\r\r|\r\n\r\n)/;async function Pi(e,t,n){let s=e.body.pipeThrough(new TextDecoderStream("utf8",{fatal:!0})),i=Ui(s),[r,o]=i.tee(),{response:a,firstValue:c}=await Mi(o,t,n);return{stream:Fi(r,t,n),response:a,firstValue:c}}async function Mi(e,t,n){let[s,i]=e.tee(),r=s.getReader(),{value:o}=await r.read();return{firstValue:o,response:xi(i,t,n)}}async function xi(e,t,n){let s=[],i=e.getReader();for(;;){let{done:r,value:o}=await i.read();if(r){let a=Bi(s);return t.backend.backendType===L.GOOGLE_AI&&(a=lt(a)),ge(a,n)}s.push(o)}}async function*Fi(e,t,n){var i,r;let s=e.getReader();for(;;){let{value:o,done:a}=await s.read();if(a)break;let c;t.backend.backendType===L.GOOGLE_AI?c=ge(lt(o),n):c=ge(o,n);let l=(i=c.candidates)==null?void 0:i[0];!((r=l==null?void 0:l.content)!=null&&r.parts)&&!(l!=null&&l.finishReason)&&!(l!=null&&l.citationMetadata)&&!(l!=null&&l.urlContextMetadata)||(yield c)}}function Ui(e){let t=e.getReader();return new ReadableStream({start(s){let i="";return r();function r(){return t.read().then(({value:o,done:a})=>{if(a){if(i.trim()){s.error(new p(h.PARSE_FAILED,"Failed to parse stream"));return}s.close();return}i+=o;let c=i.match(nn),l;for(;c;){try{l=JSON.parse(c[1])}catch{s.error(new p(h.PARSE_FAILED,`Error parsing JSON response: "${c[1]}`));return}s.enqueue(l),i=i.substring(c[0].length),c=i.match(nn)}return r()})}}})}function Bi(e){let t=e[e.length-1],n={promptFeedback:t==null?void 0:t.promptFeedback};for(let s of e)if(s.usageMetadata&&(n.usageMetadata={...n.usageMetadata,...s.usageMetadata}),s.candidates)for(let i of s.candidates){let r=i.index||0;n.candidates||(n.candidates=[]),n.candidates[r]||(n.candidates[r]={index:i.index}),n.candidates[r].citationMetadata=i.citationMetadata,n.candidates[r].finishReason=i.finishReason,n.candidates[r].finishMessage=i.finishMessage,n.candidates[r].safetyRatings=i.safetyRatings,n.candidates[r].groundingMetadata=i.groundingMetadata;let o=i.urlContextMetadata;if(typeof o=="object"&&o!==null&&Object.keys(o).length>0&&(n.candidates[r].urlContextMetadata=o),i.content){if(!i.content.parts)continue;n.candidates[r].content||(n.candidates[r].content={role:i.content.role||"user",parts:[]});for(let a of i.content.parts){if("text"in a&&a.text==="")continue;if(Object.keys(a).length===0)throw new p(h.INVALID_CONTENT,"Part should have at least one property, but there are none. This is likely caused by a malformed response from the backend.");let c=k({...a});Object.keys(c).length>0&&n.candidates[r].content.parts.push(c)}}}return n}var Hi=[h.FETCH_ERROR,h.ERROR,h.API_NOT_ENABLED];function tt(){return new p(h.API_NOT_ENABLED,"Local LanguageModel API not available in this environment.")}async function pn(e,t,n,s,i){let r=async()=>({response:await s(),inferenceSource:Xe.ON_DEVICE}),o=async()=>({response:await i(),inferenceSource:Xe.IN_CLOUD}),a=async()=>n?n.isAvailable(e):!1;switch(t){case void 0:case v.ONLY_IN_CLOUD:return o();case v.ONLY_ON_DEVICE:{let c=n?await n.getOnDeviceStatus(e,{waitForDownload:!0}):"unavailable";switch(c){case"available":case"request-not-supported":return r();case"not-initialized":throw new p(h.DEVICE_MODEL_NOT_INITIALIZED,"The on-device model has not been downloaded. Call initializeDeviceModel() after a user interaction to start the download before making on-device requests.");case"unavailable":throw tt();case"download-in-progress":throw new p(h.ERROR,"On-device model download is still in progress.");default:{let l=c;throw new p(h.ERROR,`Unexpected on-device status: ${l}`)}}}case v.PREFER_ON_DEVICE:return await a()?r():o();case v.PREFER_IN_CLOUD:try{return await o()}catch(c){if(c instanceof p&&Hi.includes(c.code)&&await a())return r();throw c}default:throw new p(h.ERROR,`Unexpected inference mode: ${t}`)}}async function $i(e,t,n,s){return n=fn(n),e.backend.backendType===L.GOOGLE_AI&&(n=hn(n)),rt({task:"streamGenerateContent",model:t,apiSettings:e,stream:!0,singleRequestOptions:s},JSON.stringify(n))}async function mn(e,t,n,s,i){let r=await pn(n,e.inferenceMode,s,()=>s.generateContentStream(n),()=>$i(e,t,n,i));return Pi(r.response,e,r.inferenceSource)}async function Gi(e,t,n,s){return n=fn(n),e.backend.backendType===L.GOOGLE_AI&&(n=hn(n)),rt({model:t,task:"generateContent",apiSettings:e,stream:!1,singleRequestOptions:s},JSON.stringify(n))}async function gn(e,t,n,s,i){let r=await pn(n,e.inferenceMode,s,()=>s.generateContent(n),()=>Gi(e,t,n,i)),o=await Vi(r.response,e);return{response:ge(o,r.inferenceSource)}}async function Vi(e,t){let n=await e.json();return t.backend.backendType===L.GOOGLE_AI?lt(n):n}var sn="SILENT_ERROR",rn=10,nt=class{constructor(t,n,s){this.params=n,this.requestOptions=s,this._history=[],this._sendPromise=Promise.resolve(),this._apiSettings=t}async getHistory(){return await this._sendPromise,x(this._history).map(t=>({...t,parts:t.parts?t.parts.map(k):[]}))}async _sendMessage(t,n){let s={};await this._sendPromise;let i=[];return this._sendPromise=this._sendPromise.then(async()=>{var c,l,f,u;let r,o=0,a=(l=(c=this.requestOptions)==null?void 0:c.maxSequentialFunctionCalls)!=null?l:rn;do{let d;if(r){o++;let _=await this._callFunctionsAsNeeded(r);d=Q(_)}else d=Q(t);let E=this._formatRequest(d,[...i]);i.push(d);let m=await this._callGenerateContent(E,n);if(m)if(s=m,r=this._getCallableFunctionCalls(m.response),m.response.candidates&&m.response.candidates.length>0){let _={parts:((f=m.response.candidates)==null?void 0:f[0].content.parts)||[],role:((u=m.response.candidates)==null?void 0:u[0].content.role)||"model"};i.push(x(_))}else{let _=W(m.response);_&&y.warn(`sendMessage() was unsuccessful. ${_}. Inspect response object for details.`)}else r=void 0}while(r&&o<a);r&&o>=a&&y.warn(`Automatic function calling exceeded the limit of ${a} function calls. Returning last model response.`)}),await this._sendPromise,this._history=this._history.concat(i),s}async _sendMessageStream(t,n){await this._sendPromise;let s=[],r=(async()=>{var f,u;let o,a=0,c=(u=(f=this.requestOptions)==null?void 0:f.maxSequentialFunctionCalls)!=null?u:rn,l;do{let d;if(o){a++;let m=await this._callFunctionsAsNeeded(o);d=Q(m)}else d=Q(t);let E=this._formatRequest(d,[...s]);if(s.push(d),l=await this._callGenerateContentStream(E,n),o=this._getCallableFunctionCalls(l.firstValue),o&&l.firstValue&&l.firstValue.candidates&&l.firstValue.candidates.length>0){let m={...l.firstValue.candidates[0].content};m.role||(m.role="model"),s.push(m)}}while(o&&a<c);return o&&a>=c&&y.warn(`Automatic function calling exceeded the limit of ${c} function calls. Returning last model response.`),{stream:l.stream,response:l.response}})();return this._sendPromise=this._sendPromise.then(async()=>r).catch(o=>{throw new Error(sn)}).then(o=>o.response).then(o=>{if(o.candidates&&o.candidates.length>0){this._history=this._history.concat(s);let a={...o.candidates[0].content};a.role||(a.role="model"),this._history.push(x(a))}else{let a=W(o);a&&y.warn(`sendMessageStream() was unsuccessful. ${a}. Inspect response object for details.`)}}).catch(o=>{o.message!==sn&&o.name!=="AbortError"&&y.error(o)}),r}_getCallableFunctionCalls(t){var i,r,o;let n=(r=(i=this.params)==null?void 0:i.tools)==null?void 0:r.find(a=>a.functionDeclarations);if(!(n!=null&&n.functionDeclarations))return;let s=ln(t);if(s){for(let a of s)if(!((o=n.functionDeclarations)==null?void 0:o.some(l=>l.name===a.name&&typeof l.functionReference=="function")))return;return s}}async _callFunctionsAsNeeded(t){var r,o;let n=[],s=[],i=(o=(r=this.params)==null?void 0:r.tools)==null?void 0:o.find(a=>a.functionDeclarations);if(i&&i.functionDeclarations){for(let c of t){let l=i.functionDeclarations.find(f=>f.name===c.name);if(l!=null&&l.functionReference){let f=Promise.resolve(l.functionReference(c.args)).catch(u=>{let d=new p(h.ERROR,`Error in user-defined function "${l.name}": ${u.message}`);throw d.stack=u.stack,d});n.push({name:c.name,id:c.id,results:f}),s.push(f)}}await Promise.all(s);let a=[];for(let{name:c,id:l,results:f}of n){let u={name:c,response:await f};l&&(u.id=l),a.push({type:"functionResponse",functionResponse:u})}return a}else throw new p(h.REQUEST_ERROR,'No function declarations were provided in "tools".')}};var Wi=["text","inlineData","functionCall","functionResponse","thought","thoughtSignature"],ji={user:["text","inlineData","functionResponse"],function:["functionResponse"],model:["text","functionCall","thought","thoughtSignature"],system:["text"]},on={user:["model"],function:["model"],model:["user","function"],system:[]};function zi(e){let t=null;for(let n of e){let{role:s,parts:i}=n;if(!t&&s!=="user")throw new p(h.INVALID_CONTENT,`First Content should be with role 'user', got ${s}`);if(!en.includes(s))throw new p(h.INVALID_CONTENT,`Each item should include role field. Got ${s} but valid roles are: ${JSON.stringify(en)}`);if(!Array.isArray(i))throw new p(h.INVALID_CONTENT,"Content should have 'parts' property with an array of Parts");if(i.length===0)throw new p(h.INVALID_CONTENT,"Each Content should have at least one part");let r={text:0,inlineData:0,functionCall:0,functionResponse:0,thought:0,thoughtSignature:0,fileData:0,executableCode:0,codeExecutionResult:0};for(let a of i){if(a.type)r[a.type]+=1;else for(let c of["text","inlineData","functionCall","functionResponse","fileData","executableCode","codeExecutionResult"])c in a&&(r[c]+=1);"thought"in a&&a.thought&&(r.thought+=1),"thoughtSignature"in a&&a.thoughtSignature&&(r.thoughtSignature+=1)}let o=ji[s];for(let a of Wi)if(!o.includes(a)&&r[a]>0)throw new p(h.INVALID_CONTENT,`Content with role '${s}' can't contain '${a}' part`);if(t&&!on[s].includes(t.role))throw new p(h.INVALID_CONTENT,`Content with role '${s}' can't follow '${t.role}'. Valid previous roles: ${JSON.stringify(on)}`);t=n}}var st=class extends nt{constructor(t,n,s,i,r){var o;super(t,i,r),this.model=n,this.chromeAdapter=s,this.params=i,this.requestOptions=r,i!=null&&i.history&&(zi(i.history),this._history=x(i.history)),((o=this.params)==null?void 0:o.systemInstruction)!=null&&(this.params={...this.params,systemInstruction:ot(this.params.systemInstruction)})}_formatRequest(t,n){var s,i,r,o,a;return{safetySettings:(s=this.params)==null?void 0:s.safetySettings,generationConfig:(i=this.params)==null?void 0:i.generationConfig,tools:(r=this.params)==null?void 0:r.tools,toolConfig:(o=this.params)==null?void 0:o.toolConfig,systemInstruction:(a=this.params)==null?void 0:a.systemInstruction,contents:[...this._history,...n,t]}}_callGenerateContent(t,n){return gn(this._apiSettings,this.model,t,this.chromeAdapter,{...this.requestOptions,...n})}_callGenerateContentStream(t,n){return mn(this._apiSettings,this.model,t,this.chromeAdapter,{...this.requestOptions,...n})}async sendMessage(t,n){return this._sendMessage(t,n)}async sendMessageStream(t,n){return this._sendMessageStream(t,n)}};async function qi(e,t,n,s){n=ki(n);let i="";if(e.backend.backendType===L.GOOGLE_AI){let o=Di(n,t);i=JSON.stringify(o)}else i=JSON.stringify(n);return(await rt({model:t,task:"countTokens",apiSettings:e,stream:!1,singleRequestOptions:s},i)).json()}async function Ki(e,t,n,s){if(e.inferenceMode===v.ONLY_ON_DEVICE)throw new p(h.UNSUPPORTED,"countTokens() is not supported for on-device models.");return qi(e,t,n,s)}var it=class extends Ze{constructor(t,n,s,i){super(t,n.model),this.chromeAdapter=i,this.generationConfig=n.generationConfig||{},Yi(this.generationConfig),this.safetySettings=n.safetySettings||[],this.tools=n.tools,this.toolConfig=n.toolConfig,this.systemInstruction=ot(n.systemInstruction),this.requestOptions=s||{},i&&(this._apiSettings.inferenceMode=i.mode)}async initializeDeviceModel(t){let n=this._apiSettings.inferenceMode;if(!n||n===v.ONLY_IN_CLOUD)return;if(!this.chromeAdapter){if(n===v.ONLY_ON_DEVICE)throw tt();return}if(await this.chromeAdapter.downloadIfAvailable(t)===B.UNAVAILABLE){let i=tt();if(n===v.ONLY_ON_DEVICE)throw i;y.debug(i.message)}await this.chromeAdapter.downloadPromise}async generateContent(t,n){let s=Ye(t);return gn(this._apiSettings,this.model,{generationConfig:this.generationConfig,safetySettings:this.safetySettings,tools:this.tools,toolConfig:this.toolConfig,systemInstruction:this.systemInstruction,...s},this.chromeAdapter,{...this.requestOptions,...n})}async generateContentStream(t,n){let s=Ye(t),{stream:i,response:r}=await mn(this._apiSettings,this.model,{generationConfig:this.generationConfig,safetySettings:this.safetySettings,tools:this.tools,toolConfig:this.toolConfig,systemInstruction:this.systemInstruction,...s},this.chromeAdapter,{...this.requestOptions,...n});return{stream:i,response:r}}startChat(t){return new st(this._apiSettings,this.model,this.chromeAdapter,{tools:this.tools,toolConfig:this.toolConfig,systemInstruction:this.systemInstruction,generationConfig:this.generationConfig,safetySettings:this.safetySettings,...t},this.requestOptions)}async countTokens(t,n){let s=Ye(t);return Ki(this._apiSettings,this.model,s,{...this.requestOptions,...n})}};function Yi(e){var t,n;if(((t=e.thinkingConfig)==null?void 0:t.thinkingBudget)!=null&&((n=e.thinkingConfig)!=null&&n.thinkingLevel))throw new p(h.UNSUPPORTED,"Cannot set both thinkingBudget and thinkingLevel in a config.");if(e.responseSchema!=null&&e.responseJsonSchema!=null)throw new p(h.UNSUPPORTED,"Cannot set both responseSchema and responseJsonSchema in a config.");if((e.responseSchema!=null||e.responseJsonSchema!=null)&&e.responseMimeType!=="application/json"&&e.responseMimeType!=="text/x.enum")throw new p(h.UNSUPPORTED,'responseMimeType must be set to "application/json" or "text/x.enum" if responseSchema or responseJsonSchema are set.')}var Ji="audio-processor",Eo=`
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
  registerProcessor('${Ji}', AudioProcessor);
`;function En(e=ue(),t){var a,c;e=re(e);let n=X(e,q),s=(a=t==null?void 0:t.backend)!=null?a:new j,i=Ei(s),r=n.getImmediate({identifier:i}),o=r.options;if(o){let l=t==null?void 0:t.useLimitedUseAppCheckTokens,f=!!o.useLimitedUseAppCheckTokens;if(l!=null&&!!l!==f)throw new p(h.ALREADY_INITIALIZED,`getAI() has already been called for app "${e.name}" and this backend with useLimitedUseAppCheckTokens: ${f}. This option cannot be changed after the AI instance has been initialized. Pass the desired options to the first getAI() call for this app and backend, or omit useLimitedUseAppCheckTokens to reuse the existing instance.`);return r}return r.options={useLimitedUseAppCheckTokens:(c=t==null?void 0:t.useLimitedUseAppCheckTokens)!=null?c:!1},r}var Xi=["mode","onDeviceParams","inCloudParams"];function _n(e,t,n){var a;let s=t,i;if(s.mode){for(let c of Object.keys(t))Xi.includes(c)||y.warn(`When a hybrid inference mode is specified (mode is currently set to ${s.mode}), "${c}" cannot be configured at the top level. Configuration for in-cloud and on-device must be done separately in inCloudParams and onDeviceParams. Configuration values set outside of inCloudParams and onDeviceParams will be ignored.`);i=s.inCloudParams||{model:gi}}else i=t;if(!i.model)throw new p(h.NO_MODEL,"Must provide a model name. Example: getGenerativeModel({ model: 'my-model-name' })");let r=(a=e.chromeAdapterFactory)==null?void 0:a.call(e,s.mode,typeof window=="undefined"?void 0:window,s.onDeviceParams),o=new it(e,i,n,r);return o._apiSettings.inferenceMode=s.mode,o}function Qi(){U(new S(q,yi,"PUBLIC").setMultipleInstances(!0)),O(Qt,Je),O(Qt,Je,"esm2020")}Qi();var dt=new Map,Rn={activated:!1,tokenObservers:[]},Zi={initialized:!1,enabled:!1};function g(e){return dt.get(e)||{...Rn}}function er(e,t){return dt.set(e,t),dt.get(e)}function Ae(){return Zi}var Cn="https://content-firebaseappcheck.googleapis.com/v1",tr="exchangeRecaptchaV3Token";var nr="exchangeDebugToken",bn={RETRIAL_MIN_WAIT:30*1e3,RETRIAL_MAX_WAIT:960*1e3},On=60*1e3,sr=1440*60*1e3;var ft=class{constructor(t,n,s,i,r){if(this.operation=t,this.retryPolicy=n,this.getWaitDuration=s,this.lowerBound=i,this.upperBound=r,this.generation=0,this.running=!1,this.timeoutId=null,this.dueAt=null,this.nextErrorWaitInterval=i,i>r)throw new Error("Proactive refresh lower bound greater than upper bound!")}start(){this.stop(),this.nextErrorWaitInterval=this.lowerBound,this.running=!0,this.schedule(!0,this.generation)}stop(){this.running=!1,this.generation++,this.timeoutId!==null&&(clearTimeout(this.timeoutId),this.timeoutId=null),this.dueAt=null}isRunning(){return this.running}reschedule(){!this.running||this.timeoutId===null||(clearTimeout(this.timeoutId),this.timeoutId=null,this.dueAt=null,this.schedule(!0,this.generation))}syncTimer(t){if(!this.running||this.timeoutId===null||this.dueAt===null)return;t!==void 0&&t>this.dueAt&&(this.dueAt=t),clearTimeout(this.timeoutId);let n=this.dueAt-Date.now();if(n<=0){this.timeoutId=null,this.dueAt=null,this.run(this.generation);return}let s=this.generation;this.timeoutId=setTimeout(()=>{this.timeoutId=null,this.dueAt=null,this.run(s)},n)}isCurrentRun(t){return this.running&&t===this.generation}schedule(t,n){if(!this.isCurrentRun(n))return;let s=this.getNextRun(t);this.isCurrentRun(n)&&(this.dueAt=Date.now()+s,this.timeoutId=setTimeout(()=>{this.timeoutId=null,this.dueAt=null,this.run(n)},s))}async run(t){if(this.isCurrentRun(t))try{await this.operation(()=>this.isCurrentRun(t)),this.schedule(!0,t)}catch(n){if(!this.isCurrentRun(t))return;this.retryPolicy(n)?this.schedule(!1,t):t===this.generation&&this.stop()}}getNextRun(t){if(t)return this.nextErrorWaitInterval=this.lowerBound,this.getWaitDuration();{let n=this.nextErrorWaitInterval;return this.nextErrorWaitInterval*=2,this.nextErrorWaitInterval>this.upperBound&&(this.nextErrorWaitInterval=this.upperBound),Math.max(n,this.getWaitDuration(n))}}};var ir={"already-initialized":"You have already called initializeAppCheck() for FirebaseApp {$appName} with different options. To avoid this error, call initializeAppCheck() with the same options as when it was originally called. This will return the already initialized instance.","use-before-activation":"App Check is being used before initializeAppCheck() is called for FirebaseApp {$appName}. Call initializeAppCheck() before instantiating other Firebase services.","fetch-network-error":"Fetch failed to connect to a network. Check Internet connection. Original error: {$originalErrorMessage}.","fetch-parse-error":"Fetch client could not parse response. Original error: {$originalErrorMessage}.","fetch-status-error":"Fetch server returned an HTTP error status. HTTP status: {$httpStatus}.","storage-open":"Error thrown when opening storage. Original error: {$originalErrorMessage}.","storage-get":"Error thrown when reading from storage. Original error: {$originalErrorMessage}.","storage-set":"Error thrown when writing to storage. Original error: {$originalErrorMessage}.","recaptcha-error":"ReCAPTCHA error.","initial-throttle":"{$httpStatus} error. Attempts allowed again after {$time}",throttled:"Requests throttled due to previous {$httpStatus} error. Attempts allowed again after {$time}","exchange-timeout":"Timed out after {$timeoutMillis} ms waiting for an App Check token.","app-deleted":"This App Check instance was deleted with deleteApp()."},w=new G("appCheck","AppCheck",ir);function ht(e=!1){var n;let t=e?(n=self.grecaptcha)==null?void 0:n.enterprise:self.grecaptcha;return typeof(t==null?void 0:t.ready)=="function"?t:void 0}function be(e){return typeof(e==null?void 0:e.render)=="function"&&typeof(e==null?void 0:e.execute)=="function"}function gt(e){if(!g(e).activated)throw w.create("use-before-activation",{appName:e.name})}function ee(){return w.create("exchange-timeout",{timeoutMillis:On})}function Z(e){if(e!=null&&e.aborted)throw ee()}function Te(){return{document:typeof document!="undefined"?document:void 0,navigator:typeof navigator!="undefined"?navigator:void 0,window:typeof window!="undefined"?window:void 0,self:typeof self!="undefined"?self:void 0,location:typeof location!="undefined"?location:void 0,isBrowserExtension:vt()}}function rr(e){var n;let t=(n=e.location)==null?void 0:n.protocol;return t==="http:"||t==="https:"||!!e.isBrowserExtension||!!e.navigator&&"connection"in e.navigator}function Et(e=Te()){var t;return((t=e.document)==null?void 0:t.visibilityState)==="hidden"}function te(e=Te()){var t;return((t=e.navigator)==null?void 0:t.onLine)===!1&&rr(e)}function yn(e=Te()){return Et(e)||te(e)}function or(e){if(e.window&&typeof e.window.addEventListener=="function"&&typeof e.window.removeEventListener=="function")return e.window;if(e.self&&typeof e.self.addEventListener=="function"&&typeof e.self.removeEventListener=="function")return e.self}function ar(e,t=Te()){let n=[];if(t.document&&typeof t.document.addEventListener=="function"&&typeof t.document.removeEventListener=="function"){let i=t.document;i.addEventListener("visibilitychange",e),n.push(()=>{i.removeEventListener("visibilitychange",e)})}let s=or(t);return s&&(s.addEventListener("online",e),s.addEventListener("offline",e),n.push(()=>{s.removeEventListener("online",e),s.removeEventListener("offline",e)})),()=>{for(let i of n)i()}}function In(e){let t=Math.round(e/1e3),n=Math.floor(t/(3600*24)),s=Math.floor((t-n*3600*24)/3600),i=Math.floor((t-n*3600*24-s*3600)/60),r=t-n*3600*24-s*3600-i*60,o="";return n&&(o+=Ee(n)+"d:"),s&&(o+=Ee(s)+"h:"),o+=Ee(i)+"m:"+Ee(r)+"s",o}function Ee(e){return e===0?"00":e>=10?e.toString():"0"+e}async function _t({url:e,body:t},n,s){let i={"Content-Type":"application/json"},r=n.getImmediate({optional:!0});if(r){let d=await r.getHeartbeatsHeader();d&&(i["X-Firebase-Client"]=d)}let o={method:"POST",body:JSON.stringify(t),headers:i,signal:s};Z(s);let a;try{a=await fetch(e,o)}catch(d){throw w.create("fetch-network-error",{originalErrorMessage:d==null?void 0:d.message})}if(a.status!==200)throw w.create("fetch-status-error",{httpStatus:a.status});let c;try{c=await a.json()}catch(d){throw w.create("fetch-parse-error",{originalErrorMessage:d==null?void 0:d.message})}let l=c.ttl.match(/^([\d.]+)(s)$/);if(!l||!l[2]||isNaN(Number(l[1])))throw w.create("fetch-parse-error",{originalErrorMessage:`ttl field (timeToLive) is not in standard Protobuf Duration format: ${c.ttl}`});let f=Number(l[1])*1e3,u=Date.now();return{token:c.token,expireTimeMillis:u+f,issuedAtTimeMillis:u}}function cr(e,t){let{projectId:n,appId:s,apiKey:i}=e.options;return{url:`${Cn}/projects/${n}/apps/${s}:${tr}?key=${i}`,body:{recaptcha_v3_token:t}}}function vn(e,t){let{projectId:n,appId:s,apiKey:i}=e.options;return{url:`${Cn}/projects/${n}/apps/${s}:${nr}?key=${i}`,body:{debug_token:t}}}var lr="firebase-app-check-database",ur=1,ne="firebase-app-check-store",kn="debug-token",_e=null;function Dn(){return _e||(_e=new Promise((e,t)=>{try{let n=indexedDB.open(lr,ur);n.onsuccess=s=>{e(s.target.result)},n.onerror=s=>{var i;t(w.create("storage-open",{originalErrorMessage:(i=s.target.error)==null?void 0:i.message}))},n.onupgradeneeded=s=>{let i=s.target.result;s.oldVersion===0&&i.createObjectStore(ne,{keyPath:"compositeKey"})}}catch(n){t(w.create("storage-open",{originalErrorMessage:n==null?void 0:n.message}))}}),_e)}function dr(e){return Ln(Pn(e))}function fr(e,t){return Nn(Pn(e),t)}function hr(e){return Nn(kn,e)}function pr(){return Ln(kn)}async function Nn(e,t){let s=(await Dn()).transaction(ne,"readwrite"),r=s.objectStore(ne).put({compositeKey:e,value:t});return new Promise((o,a)=>{r.onsuccess=l=>{o()};let c=l=>{var f;a(w.create("storage-set",{originalErrorMessage:(f=l.target.error)==null?void 0:f.message}))};s.onerror=c,s.onabort=c})}async function Ln(e){let n=(await Dn()).transaction(ne,"readonly"),i=n.objectStore(ne).get(e);return new Promise((r,o)=>{i.onsuccess=c=>{let l=c.target.result;r(l?l.value:void 0)};let a=c=>{var l;o(w.create("storage-get",{originalErrorMessage:(l=c.target.error)==null?void 0:l.message}))};n.onerror=a,n.onabort=a})}function Pn(e){return`${e.options.appId}-${e.name}`}var H=new F("@firebase/app-check");async function bt(e){if(Y()){let t;try{t=await dr(e)}catch(n){H.warn(`Failed to read token from IndexedDB. Error: ${n}`)}return t}}function mr(e,t){return Y()?fr(e,t).catch(n=>{H.warn(`Failed to write token to IndexedDB. Error: ${n}`)}):Promise.resolve()}async function gr(e){let t;try{t=await pr()}catch{}if(t)return t;{let n=crypto.randomUUID(),s=`To use this token for app debugging, register it with your project.

Firebase App Check debug token: ${n}

`,i=e==null?void 0:e.options.appId,r=e==null?void 0:e.options.projectId;return r&&i?s+=`You can do so in the Firebase Console:
https://console.firebase.google.com/project/${r}/appcheck/apps?selectedAppId=${i}

Or using the Firebase CLI:
firebase appcheck:debugtokens:create ${n} --project ${r} --app ${i}

`:s+=`You will need to add it to your app's App Check settings in the Firebase Console for it to work.

`,s+=`Note: To keep your project secure, please revoke and delete this token using the
Firebase Console or the CLI (\`firebase appcheck:debugtokens:delete\`) when you finish debugging.

Warning: This debug token is a secret and should not be shared or uploaded to source code.

Debug Token Guide: https://firebase.google.com/docs/app-check/web/debug-provider
Firebase CLI install instructions: https://firebase.google.com/docs/cli
`,console.log(s),hr(n).catch(o=>H.warn(`Failed to persist debug token to IndexedDB. Error: ${o}`)),n}}function yt(){return Ae().enabled}async function wt(){let e=Ae();if(e.enabled&&e.token)return e.token.promise;throw Error(`
            Can't get debug token in production mode.
        `)}function Er(e){let t=K(),n=Ae();if(n.initialized=!0,typeof t.FIREBASE_APPCHECK_DEBUG_TOKEN!="string"&&t.FIREBASE_APPCHECK_DEBUG_TOKEN!==!0)return;n.enabled=!0;let s=new D;n.token=s,typeof t.FIREBASE_APPCHECK_DEBUG_TOKEN=="string"?s.resolve(t.FIREBASE_APPCHECK_DEBUG_TOKEN):s.resolve(gr(e))}var _r={error:"UNKNOWN_ERROR"};function br(e){return se.encodeString(JSON.stringify(e),!1)}function Se(e,t,{fromExchange:n}){var i;let s=g(e);s.deleted||(s.token=t,s.wasLastFailureWhenHiddenOrOffline=!1,n&&(s.allowRequestsAfter=void 0),Hn(e,{token:t.token}),(i=s.tokenRefresher)==null||i.reschedule())}function Mn(e){var t,n;if(e instanceof R&&(e.code==="appCheck/throttled"||e.code==="appCheck/initial-throttle")){let s=(t=e.customData)==null?void 0:t.allowRequestsAfter;return{httpStatus:Number((n=e.customData)==null?void 0:n.httpStatus),allowRequestsAfter:typeof s=="number"?s:void 0}}}function xn(e){let t=Mn(e);return t!==void 0&&(t.httpStatus===403||t.httpStatus===404)}function yr(e,t){let{token:n}=g(e);Hn(e,n&&T(n)?{token:n.token,internalError:t}:z(t))}function P(){return w.create("app-deleted")}function wn(e,t){let{app:n}=e,s=g(n),i=yn(),r=new D,o=new AbortController,a=()=>{clearTimeout(c),s.inFlightExchange===f&&(s.inFlightExchange=void 0)},c=setTimeout(()=>{a(),r.reject(ee()),o.abort()},On),l=()=>{a(),r.reject(P()),o.abort()},f={promise:r.promise.catch(u=>{var d,E;if(a(),!s.deleted){let m=Mn(u);(m==null?void 0:m.allowRequestsAfter)!==void 0&&(s.allowRequestsAfter=m.allowRequestsAfter);let _=xn(u);yr(n,u),s.deleted||((f.onlineDuringExchange||i&&!yn())&&!_&&!te()&&((d=s.tokenRefresher)!=null&&d.isRunning())?(s.wasLastFailureWhenHiddenOrOffline=!1,s.tokenRefresher.start()):(m==null?void 0:m.allowRequestsAfter)!==void 0&&((E=s.tokenRefresher)==null||E.syncTimer(m.allowRequestsAfter+1)))}throw u}).finally(a),cancel:l};return s.inFlightExchange=f,(async()=>{var u;try{let d=await t(o.signal);if(o.signal.aborted||s.deleted)return;a();let E=mr(n,d);if(Se(n,d,{fromExchange:!0}),s.deleted){r.reject(P());return}let m=(u=s.pendingWriteCancels)!=null?u:s.pendingWriteCancels=new Set;m.add(l);try{await E}finally{m.delete(l)}if(o.signal.aborted||s.deleted){r.reject(P());return}r.resolve(d)}catch(d){r.reject(d)}})(),f.promise}async function Fn(e,t=!1,n=!1){var c,l,f;let s=e.app;gt(s);let i=g(s);if(i.deleted)return z(P());i.tokenRefresher&&ye(e);let r=i.token,o;if(r&&!T(r)&&(i.token=void 0,r=void 0),!r&&!t){if(i.cachedTokenPromise)await i.cachedTokenPromise,r=i.token&&T(i.token)?i.token:void 0;else if(!i.inFlightExchange){let u=await bt(s);if(i.deleted)return z(P());i.token&&T(i.token)?r=i.token:u&&T(u)&&(Se(s,u,{fromExchange:!1}),r=u)}}if(i.deleted)return z(P());if(!t&&r&&T(r))return{token:r.token};try{let u=(c=i.inFlightExchange)==null?void 0:c.promise;if(!u)if(yt()){let d=await wt();if(i.deleted)return z(P());u=(f=(l=i.inFlightExchange)==null?void 0:l.promise)!=null?f:wn(e,E=>_t(vn(s,d),e.heartbeatServiceProvider,E))}else u=wn(e,d=>i.provider.getToken(!1,d));r=await u}catch(u){u.code==="appCheck/throttled"||u.code==="appCheck/initial-throttle"?H.warn(u.message):n&&!i.deleted&&H.error(u),o=u}if(i.deleted)return z(P());if(!o&&r)return{token:r.token};let a=i.token&&T(i.token)?i.token:r;return a&&T(a)?{token:a.token,internalError:o}:z(o)}async function wr(e){let t=e.app;gt(t);let{provider:n,deleted:s}=g(t);if(s)throw P();if(yt()){let i=await wt(),r=vn(t,i);r.body.limited_use=!0;let{token:o}=await _t(r,e.heartbeatServiceProvider);return{token:o}}else{let{token:i}=await n.getToken(!0);return{token:i}}}function Un(e,t,n,s){let{app:i}=e,r=g(i);if(r.deleted)return;let o={next:n,error:s,type:t};if(r.tokenObservers=[...r.tokenObservers,o],r.token&&T(r.token)){let a=r.token;Promise.resolve().then(()=>{r.deleted||!r.tokenObservers.includes(o)||(n({token:a.token}),ye(e))}).catch(()=>{})}Promise.resolve(r.cachedTokenPromise).then(()=>ye(e))}function Bn(e,t){var i;let n=g(e),s=n.tokenObservers.filter(r=>r.next!==t);s.length===0&&((i=n.tokenRefresher)!=null&&i.isRunning())&&n.tokenRefresher.stop(),n.tokenObservers=s}function Ar(e){let t=g(e.app);t.deleted||t.eventListenersCleanup||(t.eventListenersCleanup=ar(n=>{let s=g(e.app),i=(n==null?void 0:n.type)==="online"?"online":(n==null?void 0:n.type)==="visibilitychange"&&!Et()?"visible":void 0;i==="online"&&s.inFlightExchange&&(s.inFlightExchange.onlineDuringExchange=!0),s.tokenRefresher&&ye(e,{trigger:i})}))}function ye(e,{trigger:t}={}){var r;let{app:n}=e,s=g(n);if(s.deleted)return;if(!(!!s.isTokenAutoRefreshEnabled&&s.tokenObservers.length>0)){(r=s.tokenRefresher)!=null&&r.isRunning()&&s.tokenRefresher.stop();return}if(s.tokenRefresher||(s.tokenRefresher=Sr(e)),te()){s.tokenRefresher.isRunning()&&s.tokenRefresher.stop();return}s.tokenRefresher.isRunning()?t&&!s.inFlightExchange&&(t==="online"||s.wasLastFailureWhenHiddenOrOffline?(s.wasLastFailureWhenHiddenOrOffline=!1,s.tokenRefresher.start()):s.tokenRefresher.syncTimer()):(s.wasLastFailureWhenHiddenOrOffline=!1,s.tokenRefresher.start())}function Tr(e){var n,s,i;let t=g(e);if(t.deleted=!0,t.token=void 0,t.cachedTokenPromise=void 0,(n=t.eventListenersCleanup)==null||n.call(t),t.eventListenersCleanup=void 0,(s=t.tokenRefresher)!=null&&s.isRunning()&&t.tokenRefresher.stop(),t.tokenRefresher=void 0,(i=t.inFlightExchange)==null||i.cancel(),t.pendingWriteCancels){for(let r of[...t.pendingWriteCancels])r();t.pendingWriteCancels.clear()}}function ut(e){let t=e.issuedAtTimeMillis+(e.expireTimeMillis-e.issuedAtTimeMillis)*.5+3e5,n=e.expireTimeMillis-300*1e3;return Math.min(t,n)}function Sr(e){let{app:t}=e;return new ft(async n=>{var a;let s=g(t),i=()=>{var c;return s.deleted||!n()?!0:te()?((c=s.tokenRefresher)==null||c.stop(),!0):!!(s.token&&T(s.token)&&ut(s.token)>Date.now())};if(i())return;if(!s.inFlightExchange){if(s.cachedTokenPromise){if(await s.cachedTokenPromise,i())return}else{let c=s.token,l=await bt(t);if(i())return;if(l&&T(l)){let f=ut(l)>Date.now();if((!s.token||!T(s.token)||f&&s.token===c&&l.expireTimeMillis>s.token.expireTimeMillis)&&(Se(t,l,{fromExchange:!1}),f||i()))return}}if(s.allowRequestsAfter!==void 0&&Date.now()<=s.allowRequestsAfter)return}let r=await Fn(e,!0);if(s.deleted||!n())return;let o=(a=r.error)!=null?a:r.internalError;if(o)throw o},n=>{let s=g(t);return te()?(s.wasLastFailureWhenHiddenOrOffline=!1,!1):(s.wasLastFailureWhenHiddenOrOffline=xn(n)?!1:Et(),!0)},n=>{let s=g(t),i=s.allowRequestsAfter!==void 0?Math.max(0,s.allowRequestsAfter+1-Date.now()):0;if(n!==void 0)return Math.max(n,i);let r=s.token?Math.max(0,ut(s.token)-Date.now()):0;return Math.max(i,r)},bn.RETRIAL_MIN_WAIT,bn.RETRIAL_MAX_WAIT)}function Hn(e,t){let n=g(e).tokenObservers;for(let s of n)try{if(s.type==="EXTERNAL"&&t.error!=null)s.error(t.error);else{if(s.type==="INTERNAL"&&(t.error!=null||t.internalError!=null))continue;s.next(t)}}catch{}}function T(e){return e.expireTimeMillis-Date.now()>0}function z(e){return{token:br(_r),error:e}}var pt=class{constructor(t,n){this.app=t,this.heartbeatServiceProvider=n}_delete(){let{tokenObservers:t}=g(this.app);for(let n of t)Bn(this.app,n.next);return Tr(this.app),Promise.resolve()}};function Rr(e,t){return new pt(e,t)}function Cr(e){return{getToken:t=>Fn(e,t),getLimitedUseToken:()=>wr(e),addTokenListener:t=>Un(e,"INTERNAL",t),removeTokenListener:t=>Bn(e.app,t)}}var Or="@firebase/app-check",Ir="0.14.0";var vr="https://www.google.com/recaptcha/api.js",kr="https://www.google.com/recaptcha/enterprise.js",Dr="https://www.gstatic.com/recaptcha/",mt=new WeakMap;function Nr(e,t){return $n(e,t,!1)}function $n(e,t,n,s=!1){let i=new D;i.promise.catch(()=>{});let r=g(e);r.reCAPTCHAState={initialized:i,siteKey:t,isEnterprise:n,successCount:0,errorCount:0,initFailed:!1};let o,a,c,l=()=>{mt.delete(i),a&&c&&(a.removeEventListener("error",c),c=void 0)},f=m=>{var _;l(),((_=g(e).reCAPTCHAState)==null?void 0:_.initialized)===i&&(m&&(o==null||o.remove()),a==null||a.remove()),o=void 0,a=void 0,Lr(e,i)};mt.set(i,()=>f(!0));let u=Pr(e),d=ht(n);if(s?be(d):!!d)An(e,t,n,d,u,i,l,()=>f(!0));else{let m=n?kr+"?render=explicit":vr,_=new Set(Array.from(document.scripts));o=Fr(m,()=>{var $,At;if((($=g(e).reCAPTCHAState)==null?void 0:$.initialized)!==i||(At=g(e).reCAPTCHAState)!=null&&At.initFailed){l();return}let M=ht(n);if(!M){f(!0);return}be(M)||(a=Array.from(document.scripts).find(Re=>!_.has(Re)&&Re!==o&&Re.src.startsWith(Dr)),a&&(c=()=>{f(!0)},a.addEventListener("error",c,{once:!0}))),An(e,t,n,M,u,i,l,()=>f(!0))},()=>{f(!1)})}return i.promise}function Lr(e,t){let n=g(e).reCAPTCHAState;(n==null?void 0:n.initialized)===t&&(n.initFailed=!0),t.reject(w.create("recaptcha-error"))}function An(e,t,n,s,i,r,o,a){s.ready(()=>{var f;let c=g(e).reCAPTCHAState;if((c==null?void 0:c.initialized)!==r||c.initFailed)return;let l=be(s)?s:(f=ht(n))!=null?f:s;if(!be(l)){a();return}try{xr(e,t,l,i),o(),r.resolve(l)}catch(u){H.warn(`Failed to render reCAPTCHA widget: ${(u==null?void 0:u.message)||u}`),a()}})}function Tn(e,t,n){return t?t.aborted?(e.catch(()=>{}),Promise.reject(ee())):new Promise((s,i)=>{let r=()=>{i(ee()),n==null||n()};t.addEventListener("abort",r,{once:!0}),e.then(o=>{t.removeEventListener("abort",r),s(o)},o=>{t.removeEventListener("abort",r),i(o)})}):e}function Pr(e){let t=`fire_app_check_${e.name}`;if(!document.getElementById(t)){let n=document.createElement("div");n.id=t,n.style.display="none",(document.body||document.documentElement).appendChild(n)}return t}async function Mr(e,t){var f,u,d,E;gt(e),Z(t);let n=g(e).reCAPTCHAState;n.initFailed&&n.siteKey&&($n(e,n.siteKey,!!n.isEnterprise,!0).catch(()=>{}),n=g(e).reCAPTCHAState);let s=n.initialized,i=await Tn(s.promise,t,()=>{var m;(m=mt.get(s))==null||m()});Z(t);let r=g(e).reCAPTCHAState,o=(f=r.successCount)!=null?f:0,a=(u=r.errorCount)!=null?u:0,c=await Tn(new Promise((m,_)=>{let M=g(e).reCAPTCHAState;i.ready(()=>{if(t!=null&&t.aborted){_(ee());return}try{i.execute(M.widgetId,{action:"fire_app_check"}).then(m,$=>{_(w.create("recaptcha-error"))})}catch{_(w.create("recaptcha-error"))}})}),t);Z(t);let l=g(e).reCAPTCHAState;if(((d=l==null?void 0:l.successCount)!=null?d:0)<=o||((E=l==null?void 0:l.errorCount)!=null?E:0)!==a)throw l&&!l.hasWarnedOnRejectedToken&&(l.hasWarnedOnRejectedToken=!0,H.warn("reCAPTCHA did not report a successful attestation for this request; skipping the App Check token exchange.")),w.create("recaptcha-error");return l&&(l.hasWarnedOnRejectedToken=!1),c}function xr(e,t,n,s){let i=n.render(s,{sitekey:t,size:"invisible",callback:()=>{var a;let o=g(e).reCAPTCHAState;o&&(o.successCount=((a=o.successCount)!=null?a:0)+1)},"error-callback":()=>{var a;let o=g(e).reCAPTCHAState;o&&(o.errorCount=((a=o.errorCount)!=null?a:0)+1)}}),r=g(e);r.reCAPTCHAState={...r.reCAPTCHAState,widgetId:i}}function Fr(e,t,n){let s=document.createElement("script");return Xt(s,e),s.onload=t,s.onerror=()=>{s.remove(),n()},document.head.appendChild(s),s}var we=class e{constructor(t){this._siteKey=t,this._throttleData=null}async getToken(t=!1,n){var r,o;Br(this._throttleData);let s=await Mr(this._app,n);Z(n);let i;try{let a=cr(this._app,s);t&&(a.body.limited_use=!0),i=await _t(a,this._heartbeatServiceProvider,n)}catch(a){throw!(n!=null&&n.aborted)&&((r=a.code)!=null&&r.includes("fetch-status-error"))?(this._throttleData=Ur(Number((o=a.customData)==null?void 0:o.httpStatus),this._throttleData),w.create("initial-throttle",{time:In(this._throttleData.allowRequestsAfter-Date.now()),httpStatus:this._throttleData.httpStatus,allowRequestsAfter:this._throttleData.allowRequestsAfter})):a}return n!=null&&n.aborted||(this._throttleData=null),i}initialize(t){this._app=t,this._heartbeatServiceProvider=X(t,"heartbeat"),Nr(t,this._siteKey).catch(()=>{})}isEqual(t){return t instanceof e?this._siteKey===t._siteKey:!1}};function Ur(e,t){if(e===404||e===403)return{backoffCount:1,allowRequestsAfter:Date.now()+sr,httpStatus:e};{let n=t?t.backoffCount:0,s=Dt(n,1e3,2);return{backoffCount:n+1,allowRequestsAfter:Date.now()+s,httpStatus:e}}}function Br(e){if(e&&Date.now()-e.allowRequestsAfter<=0)throw w.create("throttled",{time:In(e.allowRequestsAfter-Date.now()),httpStatus:e.httpStatus,allowRequestsAfter:e.allowRequestsAfter})}function Gn(e=ue(),t){var i;e=re(e);let n=X(e,"app-check");if(Ae().initialized||Er(e),yt()&&wt().then(r=>{console.log(`Firebase App Check debug token: ${r}`)}),n.isInitialized()){let r=n.getImmediate(),o=n.getOptions();if(o&&!!o.isTokenAutoRefreshEnabled==!!t.isTokenAutoRefreshEnabled&&((i=o.provider)!=null&&i.isEqual(t.provider)))return r;throw w.create("already-initialized",{appName:e.name})}Hr(e,t.provider,t.isTokenAutoRefreshEnabled);let s=n.initialize({options:t});return Ar(s),g(e).isTokenAutoRefreshEnabled&&Un(s,"INTERNAL",()=>{}),s}function Hr(e,t,n=!1){let s=er(e,{...Rn});s.activated=!0,s.provider=t;let i=bt(e).then(r=>(!s.deleted&&!s.token&&r&&T(r)&&Se(e,r,{fromExchange:!1}),r)).finally(()=>{s.cachedTokenPromise===i&&(s.cachedTokenPromise=void 0)});s.cachedTokenPromise=i,s.isTokenAutoRefreshEnabled=n&&e.automaticDataCollectionEnabled,!e.automaticDataCollectionEnabled&&n&&H.warn("`isTokenAutoRefreshEnabled` is true but `automaticDataCollectionEnabled` was set to false during `initializeApp()`. This blocks automatic token refresh."),s.provider.initialize(e)}var $r="app-check",Sn="app-check-internal";function Gr(){U(new S($r,e=>{let t=e.getProvider("app").getImmediate(),n=e.getProvider("heartbeat");return Rr(t,n)},"PUBLIC").setInstantiationMode("EXPLICIT").setInstanceCreatedCallback((e,t,n)=>{e.getProvider(Sn).initialize()})),U(new S(Sn,e=>{let t=e.getProvider("app-check").getImmediate();return Cr(t)},"PUBLIC").setInstantiationMode("EXPLICIT")),O(Or,Ir)}Gr();window.EcoIA={criar(e,t){let n=je(e,"economo-ia");if(t)try{Gn(n,{provider:new we(t),isTokenAutoRefreshEnabled:!0})}catch{}let s=En(n,{backend:new j});return(i,r)=>_n(s,{model:i,generationConfig:r?{responseMimeType:"application/json"}:{}})}};})();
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
*/
