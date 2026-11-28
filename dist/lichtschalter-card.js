var N=globalThis,j=N.ShadowRoot&&(N.ShadyCSS===void 0||N.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,B=Symbol(),ot=new WeakMap,P=class{constructor(e,t,i){if(this._$cssResult$=!0,i!==B)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=e,this.t=t}get styleSheet(){let e=this.o,t=this.t;if(j&&e===void 0){let i=t!==void 0&&t.length===1;i&&(e=ot.get(t)),e===void 0&&((this.o=e=new CSSStyleSheet).replaceSync(this.cssText),i&&ot.set(t,e))}return e}toString(){return this.cssText}},at=s=>new P(typeof s=="string"?s:s+"",void 0,B),F=(s,...e)=>{let t=s.length===1?s[0]:e.reduce((i,n,r)=>i+(o=>{if(o._$cssResult$===!0)return o.cssText;if(typeof o=="number")return o;throw Error("Value passed to 'css' function must be a 'css' function result: "+o+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(n)+s[r+1],s[0]);return new P(t,s,B)},ct=(s,e)=>{if(j)s.adoptedStyleSheets=e.map(t=>t instanceof CSSStyleSheet?t:t.styleSheet);else for(let t of e){let i=document.createElement("style"),n=N.litNonce;n!==void 0&&i.setAttribute("nonce",n),i.textContent=t.cssText,s.appendChild(i)}},W=j?s=>s:s=>s instanceof CSSStyleSheet?(e=>{let t="";for(let i of e.cssRules)t+=i.cssText;return at(t)})(s):s;var{is:Tt,defineProperty:Ot,getOwnPropertyDescriptor:Mt,getOwnPropertyNames:Ut,getOwnPropertySymbols:Rt,getPrototypeOf:Ht}=Object,D=globalThis,lt=D.trustedTypes,Lt=lt?lt.emptyScript:"",Nt=D.reactiveElementPolyfillSupport,C=(s,e)=>s,V={toAttribute(s,e){switch(e){case Boolean:s=s?Lt:null;break;case Object:case Array:s=s==null?s:JSON.stringify(s)}return s},fromAttribute(s,e){let t=s;switch(e){case Boolean:t=s!==null;break;case Number:t=s===null?null:Number(s);break;case Object:case Array:try{t=JSON.parse(s)}catch{t=null}}return t}},dt=(s,e)=>!Tt(s,e),ht={attribute:!0,type:String,converter:V,reflect:!1,useDefault:!1,hasChanged:dt};Symbol.metadata??=Symbol("metadata"),D.litPropertyMetadata??=new WeakMap;var f=class extends HTMLElement{static addInitializer(e){this._$Ei(),(this.l??=[]).push(e)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(e,t=ht){if(t.state&&(t.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(e)&&((t=Object.create(t)).wrapped=!0),this.elementProperties.set(e,t),!t.noAccessor){let i=Symbol(),n=this.getPropertyDescriptor(e,i,t);n!==void 0&&Ot(this.prototype,e,n)}}static getPropertyDescriptor(e,t,i){let{get:n,set:r}=Mt(this.prototype,e)??{get(){return this[t]},set(o){this[t]=o}};return{get:n,set(o){let c=n?.call(this);r?.call(this,o),this.requestUpdate(e,c,i)},configurable:!0,enumerable:!0}}static getPropertyOptions(e){return this.elementProperties.get(e)??ht}static _$Ei(){if(this.hasOwnProperty(C("elementProperties")))return;let e=Ht(this);e.finalize(),e.l!==void 0&&(this.l=[...e.l]),this.elementProperties=new Map(e.elementProperties)}static finalize(){if(this.hasOwnProperty(C("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(C("properties"))){let t=this.properties,i=[...Ut(t),...Rt(t)];for(let n of i)this.createProperty(n,t[n])}let e=this[Symbol.metadata];if(e!==null){let t=litPropertyMetadata.get(e);if(t!==void 0)for(let[i,n]of t)this.elementProperties.set(i,n)}this._$Eh=new Map;for(let[t,i]of this.elementProperties){let n=this._$Eu(t,i);n!==void 0&&this._$Eh.set(n,t)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(e){let t=[];if(Array.isArray(e)){let i=new Set(e.flat(1/0).reverse());for(let n of i)t.unshift(W(n))}else e!==void 0&&t.push(W(e));return t}static _$Eu(e,t){let i=t.attribute;return i===!1?void 0:typeof i=="string"?i:typeof e=="string"?e.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(e=>this.enableUpdating=e),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(e=>e(this))}addController(e){(this._$EO??=new Set).add(e),this.renderRoot!==void 0&&this.isConnected&&e.hostConnected?.()}removeController(e){this._$EO?.delete(e)}_$E_(){let e=new Map,t=this.constructor.elementProperties;for(let i of t.keys())this.hasOwnProperty(i)&&(e.set(i,this[i]),delete this[i]);e.size>0&&(this._$Ep=e)}createRenderRoot(){let e=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return ct(e,this.constructor.elementStyles),e}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(e=>e.hostConnected?.())}enableUpdating(e){}disconnectedCallback(){this._$EO?.forEach(e=>e.hostDisconnected?.())}attributeChangedCallback(e,t,i){this._$AK(e,i)}_$ET(e,t){let i=this.constructor.elementProperties.get(e),n=this.constructor._$Eu(e,i);if(n!==void 0&&i.reflect===!0){let r=(i.converter?.toAttribute!==void 0?i.converter:V).toAttribute(t,i.type);this._$Em=e,r==null?this.removeAttribute(n):this.setAttribute(n,r),this._$Em=null}}_$AK(e,t){let i=this.constructor,n=i._$Eh.get(e);if(n!==void 0&&this._$Em!==n){let r=i.getPropertyOptions(n),o=typeof r.converter=="function"?{fromAttribute:r.converter}:r.converter?.fromAttribute!==void 0?r.converter:V;this._$Em=n;let c=o.fromAttribute(t,r.type);this[n]=c??this._$Ej?.get(n)??c,this._$Em=null}}requestUpdate(e,t,i,n=!1,r){if(e!==void 0){let o=this.constructor;if(n===!1&&(r=this[e]),i??=o.getPropertyOptions(e),!((i.hasChanged??dt)(r,t)||i.useDefault&&i.reflect&&r===this._$Ej?.get(e)&&!this.hasAttribute(o._$Eu(e,i))))return;this.C(e,t,i)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(e,t,{useDefault:i,reflect:n,wrapped:r},o){i&&!(this._$Ej??=new Map).has(e)&&(this._$Ej.set(e,o??t??this[e]),r!==!0||o!==void 0)||(this._$AL.has(e)||(this.hasUpdated||i||(t=void 0),this._$AL.set(e,t)),n===!0&&this._$Em!==e&&(this._$Eq??=new Set).add(e))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(t){Promise.reject(t)}let e=this.scheduleUpdate();return e!=null&&await e,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[n,r]of this._$Ep)this[n]=r;this._$Ep=void 0}let i=this.constructor.elementProperties;if(i.size>0)for(let[n,r]of i){let{wrapped:o}=r,c=this[n];o!==!0||this._$AL.has(n)||c===void 0||this.C(n,void 0,r,c)}}let e=!1,t=this._$AL;try{e=this.shouldUpdate(t),e?(this.willUpdate(t),this._$EO?.forEach(i=>i.hostUpdate?.()),this.update(t)):this._$EM()}catch(i){throw e=!1,this._$EM(),i}e&&this._$AE(t)}willUpdate(e){}_$AE(e){this._$EO?.forEach(t=>t.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(e)),this.updated(e)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(e){return!0}update(e){this._$Eq&&=this._$Eq.forEach(t=>this._$ET(t,this[t])),this._$EM()}updated(e){}firstUpdated(e){}};f.elementStyles=[],f.shadowRootOptions={mode:"open"},f[C("elementProperties")]=new Map,f[C("finalized")]=new Map,Nt?.({ReactiveElement:f}),(D.reactiveElementVersions??=[]).push("2.1.2");var X=globalThis,ut=s=>s,I=X.trustedTypes,pt=I?I.createPolicy("lit-html",{createHTML:s=>s}):void 0,$t="$lit$",_=`lit$${Math.random().toFixed(9).slice(2)}$`,yt="?"+_,jt=`<${yt}>`,x=document,O=()=>x.createComment(""),M=s=>s===null||typeof s!="object"&&typeof s!="function",Q=Array.isArray,Dt=s=>Q(s)||typeof s?.[Symbol.iterator]=="function",q=`[ 	
\f\r]`,T=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,gt=/-->/g,ft=/>/g,b=RegExp(`>|${q}(?:([^\\s"'>=/]+)(${q}*=${q}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),mt=/'/g,_t=/"/g,bt=/^(?:script|style|textarea|title)$/i,tt=s=>(e,...t)=>({_$litType$:s,strings:e,values:t}),p=tt(1),At=tt(2),te=tt(3),w=Symbol.for("lit-noChange"),d=Symbol.for("lit-nothing"),vt=new WeakMap,A=x.createTreeWalker(x,129);function xt(s,e){if(!Q(s)||!s.hasOwnProperty("raw"))throw Error("invalid template strings array");return pt!==void 0?pt.createHTML(e):e}var It=(s,e)=>{let t=s.length-1,i=[],n,r=e===2?"<svg>":e===3?"<math>":"",o=T;for(let c=0;c<t;c++){let a=s[c],h,u,l=-1,g=0;for(;g<a.length&&(o.lastIndex=g,u=o.exec(a),u!==null);)g=o.lastIndex,o===T?u[1]==="!--"?o=gt:u[1]!==void 0?o=ft:u[2]!==void 0?(bt.test(u[2])&&(n=RegExp("</"+u[2],"g")),o=b):u[3]!==void 0&&(o=b):o===b?u[0]===">"?(o=n??T,l=-1):u[1]===void 0?l=-2:(l=o.lastIndex-u[2].length,h=u[1],o=u[3]===void 0?b:u[3]==='"'?_t:mt):o===_t||o===mt?o=b:o===gt||o===ft?o=T:(o=b,n=void 0);let m=o===b&&s[c+1].startsWith("/>")?" ":"";r+=o===T?a+jt:l>=0?(i.push(h),a.slice(0,l)+$t+a.slice(l)+_+m):a+_+(l===-2?c:m)}return[xt(s,r+(s[t]||"<?>")+(e===2?"</svg>":e===3?"</math>":"")),i]},U=class s{constructor({strings:e,_$litType$:t},i){let n;this.parts=[];let r=0,o=0,c=e.length-1,a=this.parts,[h,u]=It(e,t);if(this.el=s.createElement(h,i),A.currentNode=this.el.content,t===2||t===3){let l=this.el.content.firstChild;l.replaceWith(...l.childNodes)}for(;(n=A.nextNode())!==null&&a.length<c;){if(n.nodeType===1){if(n.hasAttributes())for(let l of n.getAttributeNames())if(l.endsWith($t)){let g=u[o++],m=n.getAttribute(l).split(_),L=/([.?@])?(.*)/.exec(g);a.push({type:1,index:r,name:L[2],strings:m,ctor:L[1]==="."?Y:L[1]==="?"?G:L[1]==="@"?Z:k}),n.removeAttribute(l)}else l.startsWith(_)&&(a.push({type:6,index:r}),n.removeAttribute(l));if(bt.test(n.tagName)){let l=n.textContent.split(_),g=l.length-1;if(g>0){n.textContent=I?I.emptyScript:"";for(let m=0;m<g;m++)n.append(l[m],O()),A.nextNode(),a.push({type:2,index:++r});n.append(l[g],O())}}}else if(n.nodeType===8)if(n.data===yt)a.push({type:2,index:r});else{let l=-1;for(;(l=n.data.indexOf(_,l+1))!==-1;)a.push({type:7,index:r}),l+=_.length-1}r++}}static createElement(e,t){let i=x.createElement("template");return i.innerHTML=e,i}};function S(s,e,t=s,i){if(e===w)return e;let n=i!==void 0?t._$Co?.[i]:t._$Cl,r=M(e)?void 0:e._$litDirective$;return n?.constructor!==r&&(n?._$AO?.(!1),r===void 0?n=void 0:(n=new r(s),n._$AT(s,t,i)),i!==void 0?(t._$Co??=[])[i]=n:t._$Cl=n),n!==void 0&&(e=S(s,n._$AS(s,e.values),n,i)),e}var K=class{constructor(e,t){this._$AV=[],this._$AN=void 0,this._$AD=e,this._$AM=t}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(e){let{el:{content:t},parts:i}=this._$AD,n=(e?.creationScope??x).importNode(t,!0);A.currentNode=n;let r=A.nextNode(),o=0,c=0,a=i[0];for(;a!==void 0;){if(o===a.index){let h;a.type===2?h=new R(r,r.nextSibling,this,e):a.type===1?h=new a.ctor(r,a.name,a.strings,this,e):a.type===6&&(h=new J(r,this,e)),this._$AV.push(h),a=i[++c]}o!==a?.index&&(r=A.nextNode(),o++)}return A.currentNode=x,n}p(e){let t=0;for(let i of this._$AV)i!==void 0&&(i.strings!==void 0?(i._$AI(e,i,t),t+=i.strings.length-2):i._$AI(e[t])),t++}},R=class s{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(e,t,i,n){this.type=2,this._$AH=d,this._$AN=void 0,this._$AA=e,this._$AB=t,this._$AM=i,this.options=n,this._$Cv=n?.isConnected??!0}get parentNode(){let e=this._$AA.parentNode,t=this._$AM;return t!==void 0&&e?.nodeType===11&&(e=t.parentNode),e}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(e,t=this){e=S(this,e,t),M(e)?e===d||e==null||e===""?(this._$AH!==d&&this._$AR(),this._$AH=d):e!==this._$AH&&e!==w&&this._(e):e._$litType$!==void 0?this.$(e):e.nodeType!==void 0?this.T(e):Dt(e)?this.k(e):this._(e)}O(e){return this._$AA.parentNode.insertBefore(e,this._$AB)}T(e){this._$AH!==e&&(this._$AR(),this._$AH=this.O(e))}_(e){this._$AH!==d&&M(this._$AH)?this._$AA.nextSibling.data=e:this.T(x.createTextNode(e)),this._$AH=e}$(e){let{values:t,_$litType$:i}=e,n=typeof i=="number"?this._$AC(e):(i.el===void 0&&(i.el=U.createElement(xt(i.h,i.h[0]),this.options)),i);if(this._$AH?._$AD===n)this._$AH.p(t);else{let r=new K(n,this),o=r.u(this.options);r.p(t),this.T(o),this._$AH=r}}_$AC(e){let t=vt.get(e.strings);return t===void 0&&vt.set(e.strings,t=new U(e)),t}k(e){Q(this._$AH)||(this._$AH=[],this._$AR());let t=this._$AH,i,n=0;for(let r of e)n===t.length?t.push(i=new s(this.O(O()),this.O(O()),this,this.options)):i=t[n],i._$AI(r),n++;n<t.length&&(this._$AR(i&&i._$AB.nextSibling,n),t.length=n)}_$AR(e=this._$AA.nextSibling,t){for(this._$AP?.(!1,!0,t);e!==this._$AB;){let i=ut(e).nextSibling;ut(e).remove(),e=i}}setConnected(e){this._$AM===void 0&&(this._$Cv=e,this._$AP?.(e))}},k=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(e,t,i,n,r){this.type=1,this._$AH=d,this._$AN=void 0,this.element=e,this.name=t,this._$AM=n,this.options=r,i.length>2||i[0]!==""||i[1]!==""?(this._$AH=Array(i.length-1).fill(new String),this.strings=i):this._$AH=d}_$AI(e,t=this,i,n){let r=this.strings,o=!1;if(r===void 0)e=S(this,e,t,0),o=!M(e)||e!==this._$AH&&e!==w,o&&(this._$AH=e);else{let c=e,a,h;for(e=r[0],a=0;a<r.length-1;a++)h=S(this,c[i+a],t,a),h===w&&(h=this._$AH[a]),o||=!M(h)||h!==this._$AH[a],h===d?e=d:e!==d&&(e+=(h??"")+r[a+1]),this._$AH[a]=h}o&&!n&&this.j(e)}j(e){e===d?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,e??"")}},Y=class extends k{constructor(){super(...arguments),this.type=3}j(e){this.element[this.name]=e===d?void 0:e}},G=class extends k{constructor(){super(...arguments),this.type=4}j(e){this.element.toggleAttribute(this.name,!!e&&e!==d)}},Z=class extends k{constructor(e,t,i,n,r){super(e,t,i,n,r),this.type=5}_$AI(e,t=this){if((e=S(this,e,t,0)??d)===w)return;let i=this._$AH,n=e===d&&i!==d||e.capture!==i.capture||e.once!==i.once||e.passive!==i.passive,r=e!==d&&(i===d||n);n&&this.element.removeEventListener(this.name,this,i),r&&this.element.addEventListener(this.name,this,e),this._$AH=e}handleEvent(e){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,e):this._$AH.handleEvent(e)}},J=class{constructor(e,t,i){this.element=e,this.type=6,this._$AN=void 0,this._$AM=t,this.options=i}get _$AU(){return this._$AM._$AU}_$AI(e){S(this,e)}};var zt=X.litHtmlPolyfillSupport;zt?.(U,R),(X.litHtmlVersions??=[]).push("3.3.3");var wt=(s,e,t)=>{let i=t?.renderBefore??e,n=i._$litPart$;if(n===void 0){let r=t?.renderBefore??null;i._$litPart$=n=new R(e.insertBefore(O(),r),r,void 0,t??{})}return n._$AI(s),n};var et=globalThis,v=class extends f{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let e=super.createRenderRoot();return this.renderOptions.renderBefore??=e.firstChild,e}update(e){let t=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(e),this._$Do=wt(t,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return w}};v._$litElement$=!0,v.finalized=!0,et.litElementHydrateSupport?.({LitElement:v});var Bt=et.litElementPolyfillSupport;Bt?.({LitElement:v});(et.litElementVersions??=[]).push("4.2.2");var z=["mon","tue","wed","thu","fri","sat","sun"],St=["light","switch","homeassistant"],$=s=>typeof s=="object"&&s!==null&&!Array.isArray(s),E=s=>s==null?[]:Array.isArray(s)?s:[s],y=(s,e)=>Object.keys(s).every(t=>e.includes(t)),H=(s,e,t)=>s[e]??s[t],Ft=/^([01]\d|2[0-3]):([0-5]\d)(?::00)?$/,Wt=/^([+-])?(\d{1,2}):([0-5]\d)(?::00)?$/,it={days:86400,hours:3600,minutes:60,seconds:1};function Vt(s){if(!$(s))return;let e=H(s,"trigger","platform");if(e==="time"&&y(s,["trigger","platform","at"])){let t=typeof s.at=="string"&&Ft.exec(s.at);return t?{kind:"time",at:`${t[1]}:${t[2]}`}:void 0}if(e==="sun"&&y(s,["trigger","platform","event","offset"])){if(s.event!=="sunrise"&&s.event!=="sunset")return;let t=qt(s.offset);return t==null?void 0:{kind:"sun",event:s.event,offsetMin:t}}}function qt(s){if(s==null)return 0;if($(s)){if(!y(s,[...Object.keys(it),"milliseconds"])||(s.milliseconds??0)!==0||!Object.values(s).every(i=>typeof i=="number"))return;s=Object.keys(it).reduce((i,n)=>i+(s[n]??0)*it[n],0)}if(typeof s=="number")return s%60===0?s/60:void 0;let e=typeof s=="string"&&Wt.exec(s);if(!e)return;let t=Number(e[2])*60+Number(e[3]);return e[1]==="-"?-t:t}function Kt(s){if(s.length===0)return[];let e=s[0];if(s.length>1||!$(e)||e.condition!=="time"||!y(e,["condition","weekday"]))return;let t=E(e.weekday);return t.length&&t.every(i=>z.includes(i))?t:void 0}function kt(s){if(!$(s)||!y(s,["id","alias","description","mode","triggers","trigger","conditions","condition","actions","action"]))return;let t=E(H(s,"triggers","trigger")).map(Vt);if(!t.length||t.some(l=>!l))return;let i=Kt(E(H(s,"conditions","condition")));if(!i)return;let n=E(H(s,"actions","action")),r=n[0];if(n.length!==1||!$(r)||!y(r,["action","service","target","data","metadata","entity_id"]))return;let[o,c]=String(H(r,"action","service")).split(".");if(!St.includes(o)||c!=="turn_on"&&c!=="turn_off"||r.metadata!=null&&!($(r.metadata)&&Object.keys(r.metadata).length===0)||r.target!=null&&!($(r.target)&&y(r.target,["entity_id"])))return;let a=r.data??{};if(!$(a)||!y(a,["brightness_pct","entity_id"]))return;let h=a.brightness_pct;if(h!=null&&(c!=="turn_on"||typeof h!="number"))return;let u=[...E(r.target?.entity_id),...E(r.entity_id),...E(a.entity_id)];if(!(!u.length||!u.every(l=>typeof l=="string"&&l.includes("."))))return{alias:typeof s.alias=="string"?s.alias:"",triggers:t,weekdays:i,turnOn:c==="turn_on",brightnessPct:h,targets:u}}var Et=s=>String(s).padStart(2,"0");function Yt(s){if(s.kind==="time")return{trigger:"time",at:`${s.at}:00`};let e={trigger:"sun",event:s.event};if(s.offsetMin){let t=Math.abs(s.offsetMin);e.offset=`${s.offsetMin<0?"-":""}${Et(Math.floor(t/60))}:${Et(t%60)}:00`}return e}function Pt(s,e={}){let t=new Set(s.targets.map(g=>g.split(".")[0])),i=t.size===1&&St.includes([...t][0])?[...t][0]:"homeassistant",n={};s.turnOn&&s.brightnessPct!=null&&i==="light"&&(n.brightness_pct=s.brightnessPct);let{trigger:r,condition:o,action:c,triggers:a,conditions:h,actions:u,...l}=e;return{description:"Erstellt mit der Lichtschalter-Karte",mode:"single",...l,alias:s.alias,triggers:s.triggers.map(Yt),conditions:s.weekdays.length&&s.weekdays.length<7?[{condition:"time",weekday:s.weekdays}]:[],actions:[{action:`${i}.turn_${s.turnOn?"on":"off"}`,target:{entity_id:s.targets},data:n}]}}var Gt={mon:"Mo",tue:"Di",wed:"Mi",thu:"Do",fri:"Fr",sat:"Sa",sun:"So"};function st(s){let e=s.triggers.map(r=>{if(r.kind==="time")return r.at;let o=r.event==="sunrise"?"Sonnenaufgang":"Sonnenuntergang";return r.offsetMin?`${o} ${r.offsetMin<0?"\u2212":"+"}${Math.abs(r.offsetMin)} Min.`:o}).join(", "),t=z.filter(r=>s.weekdays.includes(r)),i=t.length===0||t.length===7?"t\xE4glich":t.join()==="mon,tue,wed,thu,fri"?"Mo\u2013Fr":t.join()==="sat,sun"?"Sa\u2013So":t.map(r=>Gt[r]).join(", ");return`${s.turnOn?s.brightnessPct!=null?`An ${s.brightnessPct} %`:"An":"Aus"} \xB7 ${e} \xB7 ${i}`}var Ct=s=>Math.max(1,Math.round(s/255*100)),nt=s=>s.state==="unavailable"||s.state==="unknown",rt=class extends v{constructor(){super(...arguments);this._showList=!1;this._configs={}}static{this.properties={hass:{attribute:!1},_config:{state:!0},_automations:{state:!0},_showList:{state:!0},_dragPct:{state:!0},_configs:{state:!0},_editing:{state:!0}}}setConfig(t){if(!t.entity)throw new Error("Bitte eine 'entity' angeben");this._config=t}static getStubConfig(t){return{entity:Object.keys(t.states).find(n=>n.startsWith("light."))??"light.example"}}getCardSize(){return this._dimmable()?4:1}_dimmable(){return!!this.hass?.states[this._config?.entity??""]?.attributes.supported_color_modes?.some(i=>i!=="onoff")}_pct(t){if(this._dragPct!=null)return this._dragPct;let i=t.attributes.brightness;return t.state==="on"&&i!=null?Ct(i):0}_pctFromPointer(t){let i=t.currentTarget.getBoundingClientRect(),r=(Math.atan2(t.clientY-i.top-i.height/2,t.clientX-i.left-i.width/2)*180/Math.PI-135+360)%360;return r>270&&(r=r>315?0:270),Math.max(1,Math.round(r/270*100))}_onPointerDown(t){nt(this.hass.states[this._config.entity])||(t.currentTarget.setPointerCapture(t.pointerId),this._dragPct=this._pctFromPointer(t))}_onPointerMove(t){this._dragPct!=null&&(this._dragPct=this._pctFromPointer(t))}_onPointerUp(){if(this._dragPct==null)return;let t=this._dragPct;this.hass.callService("light","turn_on",{entity_id:this._config.entity,brightness_pct:t}).finally(()=>this._dragPct=void 0)}willUpdate(){let t=this._config?.entity;!this.hass||!t||this._loadedFor===t||(this._loadedFor=t,this._automations=void 0,this._loadAutomations(t).then(i=>{this._loadedFor===t&&(this._automations=i,this._showList&&this._loadConfigs())}).catch(()=>{setTimeout(()=>{this._loadedFor===t&&(this._loadedFor=void 0,this.requestUpdate())},3e4)}))}async _loadAutomations(t){let i=[t],r=(await this.hass.callWS({type:"config/entity_registry/get",entity_id:t}).catch(()=>{}))?.options?.switch_as_x?.entity_id;this._source=r,r&&i.push(r);let o=await Promise.all(i.map(c=>this.hass.callWS({type:"search/related",item_type:"entity",item_id:c}).then(a=>a.automation??[])));return[...new Set(o.flat())]}get _isAdmin(){return!!this.hass?.user?.is_admin}_renderAutomations(){let t=this._automations;if(!t||!t.length&&!this._isAdmin)return d;let i=t.filter(n=>this.hass.states[n]?.state==="on").length;return p`
      <button class="automations" title="Automatisierungen und Timer" @click=${this._automationsClicked}>
        ${t.length?p`<ha-icon icon="mdi:robot"></ha-icon> ${i}/${t.length}`:p`<ha-icon icon="mdi:timer-plus-outline"></ha-icon>`}
      </button>
    `}_automationsClicked(t){t.stopPropagation(),this._editing=void 0,this._showList=!this._showList,this._showList&&this._loadConfigs()}_loadConfigs(){if(this._isAdmin)for(let t of this._automations??[]){let i=this.hass.states[t]?.attributes.id;!i||t in this._configs||(this._configs={...this._configs,[t]:null},this.hass.callApi("GET",`config/automation/config/${encodeURIComponent(i)}`).then(n=>this._configs={...this._configs,[t]:{autoId:i,config:n}}).catch(()=>{}))}}_areaOf(t){let i=this.hass.entities?.[t];return i?.area_id??(i?.device_id?this.hass.devices?.[i.device_id]?.area_id:void 0)??void 0}_targetsAllowed(t){let i=new Set([this._config.entity,this._source]);if(t.every(r=>i.has(r)))return!0;let n=this._areaOf(this._config.entity);return!!n&&t.every(r=>i.has(r)||r.startsWith("light.")&&this._areaOf(r)===n)}_simpleTimer(t){let i=this._configs[t],n=i&&kt(i.config);return n&&this._targetsAllowed(n.targets)?n:void 0}_editPath(t){let i=this.hass.states[t]?.attributes.id;return i&&this._isAdmin?`/config/automation/edit/${encodeURIComponent(i)}`:void 0}_navigate(t){history.pushState(null,"",t),window.dispatchEvent(new CustomEvent("location-changed"))}_renderList(){return this._editing?this._renderEditor(this._editing):!this._showList||!this._automations?d:p`
      <ul class="list">
        ${this._automations.map(t=>{let i=this.hass.states[t],n=i?.attributes.friendly_name??t,r=i?.state==="on",o=this._simpleTimer(t);if(o)return p`
              <li>
                <button @click=${()=>this._openEditor(t,o)}>
                  <ha-icon icon=${r?"mdi:timer-outline":"mdi:timer-off-outline"}></ha-icon>
                  <span class="label">${n}<small>${st(o)}</small></span>
                  <ha-icon icon="mdi:pencil"></ha-icon>
                </button>
              </li>
            `;let c=this._editPath(t);return p`
            <li>
              <button ?disabled=${!c} @click=${()=>this._navigate(c)}>
                <ha-icon icon=${r?"mdi:robot":"mdi:robot-off"}></ha-icon>
                <span class="label">${n}</span>
                ${c?p`<ha-icon icon="mdi:open-in-new"></ha-icon>`:d}
              </button>
            </li>
          `})}
        ${this._isAdmin?p`
              <li>
                <button class="add" @click=${()=>this._openEditor()}>
                  <ha-icon icon="mdi:timer-plus-outline"></ha-icon>
                  <span class="label">Timer hinzufügen</span>
                </button>
              </li>
            `:d}
      </ul>
    `}_openEditor(t,i){let n=t?this._configs[t]:void 0;this._editing=n&&i?{autoId:n.autoId,original:n.config,timer:i}:{timer:{alias:"",triggers:[{kind:"time",at:"07:00"}],weekdays:[],turnOn:!0,targets:[this._config.entity]}}}_patch(t){this._editing={...this._editing,error:void 0,timer:{...this._editing.timer,...t}}}_patchTrigger(t,i){let n=[...this._editing.timer.triggers];n[t]=i,this._patch({triggers:n})}_refresh(){this._editing=void 0,setTimeout(()=>{this._configs={},this._loadedFor=void 0,this.requestUpdate()},1e3)}async _save(){let t=this._editing,i=this._config.name??this.hass.states[this._config.entity]?.attributes.friendly_name??"",n={...t.timer,alias:t.timer.alias.trim()||`${i}: ${st(t.timer)}`};if(n.triggers.some(o=>o.kind==="time"&&!/^\d\d:\d\d$/.test(o.at))){this._editing={...t,error:"Bitte bei jeder Uhrzeit einen Wert eintragen."};return}this._editing={...t,busy:!0,error:void 0};let r=t.autoId??String(Date.now());try{await this.hass.callApi("POST",`config/automation/config/${encodeURIComponent(r)}`,Pt(n,t.original)),this._refresh()}catch(o){this._editing={...t,busy:!1,error:`Speichern fehlgeschlagen: ${o?.body?.message??o?.message??o}`}}}async _delete(){let t=this._editing;if(!(!t.autoId||!confirm(`Timer \u201E${t.timer.alias||"ohne Namen"}\u201C l\xF6schen?`))){this._editing={...t,busy:!0,error:void 0};try{await this.hass.callApi("DELETE",`config/automation/config/${encodeURIComponent(t.autoId)}`),this._refresh()}catch(i){this._editing={...t,busy:!1,error:`L\xF6schen fehlgeschlagen: ${i?.body?.message??i?.message??i}`}}}}_renderEditor(t){let i=t.timer,n=i.turnOn&&i.targets.every(o=>o.startsWith("light.")),r=o=>o.target.value;return p`
      <div class="editor">
        <label class="field">
          <span>Name</span>
          <input .value=${i.alias} placeholder="automatisch" @input=${o=>this._patch({alias:r(o)})} />
        </label>

        <div class="field">
          <span>Aktion</span>
          <div class="segments">
            <button class=${i.turnOn?"sel":""} @click=${()=>this._patch({turnOn:!0})}>Einschalten</button>
            <button class=${i.turnOn?"":"sel"} @click=${()=>this._patch({turnOn:!1,brightnessPct:void 0})}>
              Ausschalten
            </button>
          </div>
        </div>

        ${n?p`
              <div class="field">
                <span>Helligkeit</span>
                <div class="inline">
                  <input
                    type="range"
                    min="1"
                    max="100"
                    .value=${String(i.brightnessPct??100)}
                    ?disabled=${i.brightnessPct==null}
                    @input=${o=>this._patch({brightnessPct:Number(r(o))})}
                  />
                  <span class="num">${i.brightnessPct!=null?`${i.brightnessPct} %`:""}</span>
                  <label class="check">
                    <input
                      type="checkbox"
                      .checked=${i.brightnessPct==null}
                      @change=${o=>this._patch({brightnessPct:o.target.checked?void 0:100})}
                    />
                    unverändert
                  </label>
                </div>
              </div>
            `:d}

        <div class="field">
          <span>Wann</span>
          ${i.triggers.map((o,c)=>p`
              <div class="inline trigger">
                <select
                  @change=${a=>{let h=r(a);this._patchTrigger(c,h==="time"?{kind:"time",at:"07:00"}:{kind:"sun",event:h,offsetMin:0})}}
                >
                  <option value="time" ?selected=${o.kind==="time"}>Uhrzeit</option>
                  <option value="sunrise" ?selected=${o.kind==="sun"&&o.event==="sunrise"}>Sonnenaufgang</option>
                  <option value="sunset" ?selected=${o.kind==="sun"&&o.event==="sunset"}>Sonnenuntergang</option>
                </select>
                ${o.kind==="time"?p`<input type="time" .value=${o.at} @input=${a=>this._patchTrigger(c,{kind:"time",at:r(a)})} />`:p`
                      <input
                        type="number"
                        step="5"
                        .value=${String(o.offsetMin)}
                        title="Minuten; negativ = vorher, positiv = danach"
                        @input=${a=>this._patchTrigger(c,{...o,offsetMin:Math.round(Number(r(a))||0)})}
                      />
                      <span class="num">Min.</span>
                    `}
                ${i.triggers.length>1?p`<button class="icon" title="Entfernen" @click=${()=>this._patch({triggers:i.triggers.filter((a,h)=>h!==c)})}>
                      <ha-icon icon="mdi:close"></ha-icon>
                    </button>`:d}
              </div>
            `)}
          <button class="link" @click=${()=>this._patch({triggers:[...i.triggers,{kind:"time",at:"07:00"}]})}>
            + weitere Zeit
          </button>
        </div>

        <div class="field">
          <span>Tage <small>(keiner gewählt = täglich)</small></span>
          <div class="days">
            ${z.map((o,c)=>p`
                <button
                  class=${i.weekdays.includes(o)?"sel":""}
                  @click=${()=>this._patch({weekdays:i.weekdays.includes(o)?i.weekdays.filter(a=>a!==o):[...i.weekdays,o]})}
                >
                  ${["Mo","Di","Mi","Do","Fr","Sa","So"][c]}
                </button>
              `)}
          </div>
        </div>

        ${i.targets.length>1||i.targets[0]!==this._config.entity?p`<div class="hint">Schaltet: ${i.targets.map(o=>this.hass.states[o]?.attributes.friendly_name??o).join(", ")}</div>`:d}
        ${t.error?p`<div class="warning">${t.error}</div>`:d}

        <div class="actions">
          ${t.autoId?p`
                <button class="link danger" ?disabled=${t.busy} @click=${this._delete}>Löschen</button>
                <button class="link" @click=${()=>this._navigate(this._editPath(this._automationFor(t.autoId))??"/config/automation")}>
                  HA-Editor
                </button>
              `:d}
          <span class="spacer"></span>
          <button class="link" @click=${()=>this._editing=void 0}>Abbrechen</button>
          <button class="primary" ?disabled=${t.busy} @click=${this._save}>Speichern</button>
        </div>
      </div>
    `}_automationFor(t){return Object.keys(this._configs).find(i=>this._configs[i]?.autoId===t)??""}_toggle(){let t=this._config.entity;nt(this.hass.states[t])||this.hass.callService(t.split(".")[0],"toggle",{entity_id:t})}render(){if(!this.hass||!this._config)return d;let t=this.hass.states[this._config.entity];if(!t)return p`<ha-card><div class="warning">Entität nicht gefunden: ${this._config.entity}</div></ha-card>`;let i=t.state==="on",n=nt(t),r=this._config.name??t.attributes.friendly_name??t.entity_id;if(this._dimmable())return this._renderDimmable(t,i,n,r);let o=t.attributes.brightness;return p`
      <ha-card class=${n?"unavailable":i?"on":"off"}>
        <div class="row" @click=${this._toggle}>
          <ha-state-icon .hass=${this.hass} .stateObj=${t} .icon=${this._config.icon}></ha-state-icon>
          <div class="info">
            <div class="name">${r}</div>
            <div class="state">
              ${n?"Nicht erreichbar":i?o!=null?`An \xB7 ${Ct(o)} %`:"An":"Aus"}
            </div>
          </div>
          ${this._renderAutomations()}
        </div>
        ${this._renderList()}
      </ha-card>
    `}_renderDimmable(t,i,n,r){let o=this._pct(t),c=(135+o*2.7)*Math.PI/180,a=50+42*Math.cos(c),h=50+42*Math.sin(c),u=i||this._dragPct!=null;return p`
      <ha-card class=${n?"unavailable":u?"on":"off"}>
        <div class="big">
          <div class="corner">${this._renderAutomations()}</div>
          <div class="dial">
            <svg
              viewBox="0 0 100 100"
              @pointerdown=${this._onPointerDown}
              @pointermove=${this._onPointerMove}
              @pointerup=${this._onPointerUp}
              @pointercancel=${this._onPointerUp}
            >
              <circle class="track" cx="50" cy="50" r="42" pathLength="400" stroke-dasharray="300 400" />
              <circle class="value" cx="50" cy="50" r="42" pathLength="400" stroke-dasharray="${o*3} 400" />
              <circle class="hit" cx="50" cy="50" r="42" pathLength="400" stroke-dasharray="300 400" />
              ${o>0?At`<circle class="thumb" cx=${a} cy=${h} r="5" />`:d}
            </svg>
            <button class="bulb" title=${i?"Ausschalten":"Einschalten"} @click=${this._toggle}>
              <ha-icon icon=${this._config.icon??(u?"mdi:lightbulb":"mdi:lightbulb-outline")}></ha-icon>
              <span class="pct">${n?"Nicht erreichbar":u?`${o} %`:"Aus"}</span>
            </button>
          </div>
          <div class="name">${r}</div>
        </div>
        ${this._renderList()}
      </ha-card>
    `}static{this.styles=F`
    .row {
      display: flex;
      align-items: center;
      gap: 16px;
      padding: 16px;
      cursor: pointer;
      user-select: none;
    }
    button {
      font: inherit;
      color: inherit;
      background: none;
      border: none;
      cursor: pointer;
    }
    ha-state-icon {
      --mdc-icon-size: 32px;
      color: var(--state-inactive-color, var(--disabled-text-color));
    }
    .on ha-state-icon {
      color: var(--state-light-active-color, var(--amber-color, #ffc107));
    }
    .name {
      font-weight: 500;
    }
    .state {
      color: var(--secondary-text-color);
      font-size: 0.9em;
    }
    .automations {
      margin-left: auto;
      padding: 4px 8px;
      border-radius: 12px;
      display: flex;
      align-items: center;
      gap: 4px;
      color: var(--secondary-text-color);
      font-size: 0.85em;
      --mdc-icon-size: 18px;
    }
    .automations:hover {
      background: var(--secondary-background-color);
    }
    .list {
      list-style: none;
      margin: 0;
      padding: 0 8px 8px;
      border-top: 1px solid var(--divider-color);
    }
    .list button {
      display: flex;
      align-items: center;
      gap: 12px;
      width: 100%;
      padding: 8px;
      border-radius: 8px;
      text-align: left;
      --mdc-icon-size: 20px;
    }
    .list button:hover:not([disabled]) {
      background: var(--secondary-background-color);
    }
    .list button[disabled] {
      cursor: default;
      color: var(--secondary-text-color);
    }
    .list .label {
      flex: 1;
      display: flex;
      flex-direction: column;
    }
    .list small {
      color: var(--secondary-text-color);
      font-size: 0.85em;
    }
    .list .add {
      color: var(--primary-color);
    }
    .editor {
      display: flex;
      flex-direction: column;
      gap: 12px;
      padding: 12px 16px 16px;
      border-top: 1px solid var(--divider-color);
    }
    .field {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    .field > span {
      font-size: 0.85em;
      color: var(--secondary-text-color);
    }
    .editor input:not([type="checkbox"]):not([type="range"]),
    .editor select {
      font: inherit;
      color: var(--primary-text-color);
      background: var(--secondary-background-color);
      border: 1px solid var(--divider-color);
      border-radius: 8px;
      padding: 6px 8px;
    }
    .editor input[type="number"] {
      width: 5em;
    }
    .inline {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
    }
    .inline input[type="range"] {
      flex: 1;
      accent-color: var(--state-light-active-color, var(--amber-color, #ffc107));
    }
    .num,
    .check {
      font-size: 0.85em;
      color: var(--secondary-text-color);
    }
    .segments,
    .days {
      display: flex;
      gap: 4px;
      flex-wrap: wrap;
    }
    .segments button,
    .days button {
      padding: 6px 12px;
      border-radius: 16px;
      border: 1px solid var(--divider-color);
    }
    .days button {
      min-width: 40px;
      padding: 6px 0;
    }
    .segments .sel,
    .days .sel {
      background: var(--primary-color);
      border-color: var(--primary-color);
      color: var(--text-primary-color, #fff);
    }
    .icon {
      --mdc-icon-size: 18px;
      padding: 4px;
      color: var(--secondary-text-color);
    }
    .link {
      padding: 6px 8px;
      color: var(--primary-color);
    }
    .danger {
      color: var(--error-color);
    }
    .hint {
      font-size: 0.85em;
      color: var(--secondary-text-color);
    }
    .actions {
      display: flex;
      align-items: center;
      gap: 4px;
    }
    .spacer {
      flex: 1;
    }
    .primary {
      padding: 8px 16px;
      border-radius: 18px;
      background: var(--primary-color);
      color: var(--text-primary-color, #fff);
    }
    button[disabled] {
      opacity: 0.5;
      cursor: default;
    }
    .big {
      position: relative;
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 16px;
      gap: 8px;
    }
    .corner {
      position: absolute;
      top: 8px;
      right: 8px;
    }
    .dial {
      position: relative;
      width: 180px;
      height: 180px;
    }
    .dial svg {
      width: 100%;
      height: 100%;
      touch-action: none; /* Ziehen am Ring scrollt nicht die Seite */
      pointer-events: none;
    }
    .dial circle {
      fill: none;
      transform: rotate(135deg);
      transform-origin: 50% 50%;
      stroke-linecap: round;
    }
    .track {
      stroke: var(--divider-color);
      stroke-width: 8;
    }
    .value {
      stroke: var(--state-light-active-color, var(--amber-color, #ffc107));
      stroke-width: 8;
    }
    .hit {
      stroke: transparent;
      stroke-width: 20;
      pointer-events: stroke;
      cursor: pointer;
    }
    .dial .thumb {
      transform: none;
      fill: var(--card-background-color, #fff);
      stroke: var(--state-light-active-color, var(--amber-color, #ffc107));
      stroke-width: 3;
    }
    .bulb {
      position: absolute;
      inset: 30px;
      border-radius: 50%;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 4px;
      --mdc-icon-size: 56px;
      color: var(--state-inactive-color, var(--disabled-text-color));
    }
    .on .bulb {
      color: var(--state-light-active-color, var(--amber-color, #ffc107));
    }
    .bulb:hover {
      background: var(--secondary-background-color);
    }
    .pct {
      font-size: 1.1em;
      font-weight: 500;
      color: var(--primary-text-color);
    }
    .big .name {
      font-size: 1.1em;
    }
    .unavailable ha-state-icon,
    .unavailable .info,
    .unavailable .dial {
      opacity: 0.5;
    }
    .unavailable .row {
      cursor: default;
    }
    .unavailable .dial {
      pointer-events: none;
    }
    .warning {
      padding: 16px;
      color: var(--error-color);
    }
  `}};customElements.define("lichtschalter-card",rt);window.customCards??=[];window.customCards.push({type:"lichtschalter-card",name:"Lichtschalter",description:"Einfacher Lichtschalter mit Helligkeitsanzeige"});
/*! Bundled license information:

@lit/reactive-element/css-tag.js:
  (**
   * @license
   * Copyright 2019 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   *)

@lit/reactive-element/reactive-element.js:
lit-html/lit-html.js:
lit-element/lit-element.js:
  (**
   * @license
   * Copyright 2017 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   *)

lit-html/is-server.js:
  (**
   * @license
   * Copyright 2022 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   *)
*/
