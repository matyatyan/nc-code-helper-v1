"use strict";var Xn=Object.create;var Tt=Object.defineProperty;var jn=Object.getOwnPropertyDescriptor;var qn=Object.getOwnPropertyNames;var Yn=Object.getPrototypeOf,Kn=Object.prototype.hasOwnProperty;var Jn=(e,t)=>{for(var n in t)Tt(e,n,{get:t[n],enumerable:!0})},hn=(e,t,n,s)=>{if(t&&typeof t=="object"||typeof t=="function")for(let i of qn(t))!Kn.call(e,i)&&i!==n&&Tt(e,i,{get:()=>t[i],enumerable:!(s=jn(t,i))||s.enumerable});return e};var J=(e,t,n)=>(n=e!=null?Xn(Yn(e)):{},hn(t||!e||!e.__esModule?Tt(n,"default",{value:e,enumerable:!0}):n,e)),Qn=e=>hn(Tt({},"__esModule",{value:!0}),e);var Co={};Jn(Co,{activate:()=>bo,deactivate:()=>wo});module.exports=Qn(Co);var de=J(require("vscode"));var Oe=[{key:"enableOColor",colorKey:"colorO",label:"O (\u30D7\u30ED\u30B0\u30E9\u30E0\u756A\u53F7)",icon:"symbol-class",regex:/\b[Oo]\d+/g,defaultColor:"#FF1744"},{key:"enableNColor",colorKey:"colorN",label:"N (\u30B7\u30FC\u30B1\u30F3\u30B9\u756A\u53F7)",icon:"symbol-number",regex:/[Nn]\d+/g,defaultColor:"#df8337"},{key:"enableGColor",colorKey:"colorG",label:"G (\u6E96\u5099\u6A5F\u80FD)",icon:"gear",regex:/[Gg](\d+(\.\d+)?|#\d+|#\[[^\]]+\])/g,defaultColor:"#ffa8db"},{key:"enableMColor",colorKey:"colorM",label:"M (\u88DC\u52A9\u6A5F\u80FD)",icon:"tools",regex:/[Mm](\d+|#\d+|#\[[^\]]+\])/g,defaultColor:"#eaadfc"},{key:"enableFSColor",colorKey:"colorFS",label:"FS (\u9001\u308A\u30FB\u56DE\u8EE2)",icon:"dashboard",regex:/[FSfs]([+-]?\d+(\.\d+)?|#\d+|#\[[^\]]+\])/g,defaultColor:"#9cc4f8"},{key:"enableXYZColor",colorKey:"colorXYZ",label:"XYZ (\u76F4\u7DDA\u8EF8)",icon:"move",regex:/[XxYyZz]([+-]?\d+(\.\d+)?|#\d+|#\[[^\]]+\])/g,defaultColor:"#76ee86"},{key:"enableABCColor",colorKey:"colorABC",label:"ABC (\u56DE\u8EE2\u8EF8)",icon:"sync",regex:/[AaBbCc]([+-]?\d+(\.\d+)?|#\d+|#\[[^\]]+\])/g,defaultColor:"#b2ff94"},{key:"enableToolColor",colorKey:"colorTool",label:"THD (\u5DE5\u5177\u30FB\u88DC\u6B63)",icon:"wrench",regex:/[TtHhDd](\d+(\.\d+)?|#\d+|#\[[^\]]+\])/g,defaultColor:"#3112e0"},{key:"enableOthersColor",colorKey:"colorOthers",label:"OTHERS (\u305D\u306E\u4ED6)",icon:"symbol-parameter",regex:/[PpQqRrIiJjKkUuVvWw]([+-]?\d+(\.\d+)?|#\d+|#\[[^\]]+\])/g,defaultColor:"#f1a88d"},{key:"enableMacroColor",colorKey:"colorMacro",label:"MACRO (\u30DE\u30AF\u30ED\u6A5F\u80FD\u30FB\u5236\u5FA1\u6587)",icon:"symbol-variable",regex:/#\d+|#\[[^\]]+\]|(?<![A-Z])(IF|THEN|GOTO|WHILE|DO|END|EQ|NE|GT|GE|LT|LE|AND|OR|XOR|FIX|FUP|ROUND|ABS|SQRT|SIN|COS|TAN|ATAN|EXP|LN|BIN|BCD)(?![A-Z])/gi,defaultColor:"#e040fb"}];var ye=J(require("fs")),Rt=J(require("path"));function Dt(e){return String(e).toUpperCase().replace(/\s+/g,"")}function Ke(e){let t=e.globalStorageUri.fsPath,n=Rt.join(t,"machines");ye.existsSync(n)||ye.mkdirSync(n,{recursive:!0});let s=Rt.join(n,"sample.json"),i={machine:"sample",description:"\u30DE\u30B7\u30CB\u30F3\u30B0\u30BB\u30F3\u30BF\u7528 \u8A2D\u5099\u8A2D\u5B9A\u30B5\u30F3\u30D7\u30EB",version:"1.0.0",mCodes:{M00:"\u30D7\u30ED\u30B0\u30E9\u30E0\u30B9\u30C8\u30C3\u30D7",M01:"\u30AA\u30D7\u30B7\u30E7\u30CA\u30EB\u30B9\u30C8\u30C3\u30D7",M02:"\u30D7\u30ED\u30B0\u30E9\u30E0\u7D42\u4E86",M03:"\u4E3B\u8EF8\u6B63\u8EE2",M04:"\u4E3B\u8EF8\u9006\u8EE2",M05:"\u4E3B\u8EF8\u505C\u6B62",M06:"\u5DE5\u5177\u4EA4\u63DB\uFF08ATC\uFF09",M08:"\u30AF\u30FC\u30E9\u30F3\u30C8 ON",M09:"\u30AF\u30FC\u30E9\u30F3\u30C8 OFF",G65P9999:"\u5DE5\u5177\u4EA4\u63DB\uFF08M06\u76F8\u5F53\uFF09"},toolChangeEquivalentCodes:["G65P9999"]};if(!ye.existsSync(s))return ye.writeFileSync(s,JSON.stringify(i,null,2),"utf8"),n;try{let a=ye.readFileSync(s,"utf8"),o=JSON.parse(a),r=!1;(!o.mCodes||typeof o.mCodes!="object")&&(o.mCodes={},r=!0);let c=o.mCodes,u=new Set(Object.keys(c).map(Dt));for(let[d,f]of Object.entries(i.mCodes||{}))u.has(Dt(d))||(c[d]=f,r=!0);Array.isArray(o.toolChangeEquivalentCodes)||(o.toolChangeEquivalentCodes=[],r=!0);let l=new Set(o.toolChangeEquivalentCodes.map(Dt));for(let d of i.toolChangeEquivalentCodes||[])l.has(Dt(d))||(o.toolChangeEquivalentCodes.push(d),r=!0);o.machine||(o.machine=i.machine,r=!0),o.description||(o.description=i.description,r=!0),o.version||(o.version=i.version,r=!0),r&&ye.writeFileSync(s,JSON.stringify(o,null,2),"utf8")}catch(a){console.error("[NC Code Helper] Failed to migrate sample machine settings: "+s,a)}return n}function eo(e){return e.globalState.get("activeMachine","sample")}function Vt(e,t){let n=Ke(e),s=Rt.join(n,t+".json");if(ye.existsSync(s))try{let i=ye.readFileSync(s,"utf8");return JSON.parse(i)}catch(i){console.error("[NC Code Helper] Failed to read machine settings: "+s,i);return}}function Ie(e){return Vt(e,eo(e))}function Ae(e){let t=["M06","M6"],n=Array.isArray(e==null?void 0:e.toolChangeEquivalentCodes)?e.toolChangeEquivalentCodes:[],s=[...t,...n].map(i=>String(i).trim()).filter(i=>i.length>0);return Array.from(new Set(s))}var xn=J(require("vscode"));function We(e){if(e.languageId==="gcode"||e.languageId==="nc")return!0;let t=[".nc",".gcode",".nd1",".all"],n=e.fileName.toLowerCase();if(t.some(c=>n.endsWith(c)))return!0;if(e.lineCount===0)return!1;let s=Math.min(e.lineCount,200),i=new xn.Range(0,0,s-1,e.lineAt(s-1).text.length),a=e.getText(i);if(!a.trim())return!1;let o=[/%/,/(?:^|\s|[;])O\d{4,5}(?:\b|$)/im,/(?:^|[^A-Za-z0-9_])G0?[0-3](?=[A-Za-z0-9]|$)/i,/(?:^|[^A-Za-z0-9_])M0?[123689](?=[A-Za-z0-9]|$)/i,/(?:^|[^A-Za-z0-9_])G43\s*H\d+/i,/(?:^|\s)N\d+(?:\b|$)/im,/#\d{3,}\s*=/],r=0;for(let c of o)if(c.test(a)&&(r++,r>=2))return!0;return!1}function Ut(e){return e.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")}function to(e){let n=String(e).toUpperCase().replace(/\s+/g,"").match(/[A-Z]+[0-9.+-]+/g);if(!n||n.length===0)return null;let i=`(?:^|[^A-Z0-9_])${n.map(a=>{let o=a.match(/^([A-Z]+)([0-9.+-]+)$/);if(!o)return Ut(a);let[,r,c]=o;return`${Ut(r)}\\s*${Ut(c)}`}).join("\\s*")}(?=[^0-9.+-]|$)`;return new RegExp(i,"i")}function rt(e){let n=Array.from(new Set(e.map(s=>String(s).trim()).filter(s=>s.length>0))).map(to).filter(s=>s!==null);return s=>n.some(i=>i.test(s))}function no(e){if(!Number.isSafeInteger(e)||e<0)return;let t=e.toString(16);if(!/^[0-9a-f]+$/i.test(t)||/[a-f]/i.test(t))return;let n=Number(t);return Number.isSafeInteger(n)?n:void 0}function oo(e){if(!Number.isSafeInteger(e)||e<0)return;let t=0;for(let n of e.toString())if(t=t*16+Number(n),!Number.isSafeInteger(t))return;return t}function kt(e,t,n=0){let s=n,i=()=>{for(;/\s/.test(e[s]??"");)s++},a=l=>{if(i(),e[s]!=="[")return;s++;let d=c();if(i(),e[s]==="]"&&(s++,d!==void 0)){if(l==="ATAN"){if(i(),e[s]!=="/"||(s++,i(),e[s]!=="["))return;s++;let f=c();if(i(),e[s]!=="]"||(s++,f===void 0||d===0&&f===0))return;let m=Math.atan2(d,f)*180/Math.PI;return m<0?m+360:m}switch(l){case"SQRT":return Math.sqrt(d);case"ABS":return Math.abs(d);case"SIN":return Math.sin(d*Math.PI/180);case"COS":return Math.cos(d*Math.PI/180);case"TAN":return Math.tan(d*Math.PI/180);case"EXP":return Math.pow(10,d);case"LN":return Math.log(d);case"ROUND":return Math.round(d);case"FIX":return Math.floor(d);case"FUP":return Math.ceil(d);case"BIN":return no(d);case"BCD":return oo(d);default:return}}},o=()=>{i();let l=e[s];if(l==="+"||l==="-"){s++;let p=o();return p===void 0?void 0:l==="-"?-p:p}if(l==="["||l==="("){let p=l==="["?"]":")";s++;let h=c();return i(),e[s]!==p?void 0:(s++,h)}let d=e.slice(s).match(/^(SQRT|ABS|SIN|COS|TAN|ATAN|EXP|LN|ROUND|FIX|FUP|BIN|BCD)\b/i);if(d)return s+=d[0].length,a(d[1].toUpperCase());let f=e.slice(s).match(/^#(\d+)/);if(f)return s+=f[0].length,t.get(Number(f[1]));let m=e.slice(s).match(/^(?:\d+(?:\.\d*)?|\.\d+)(?:[Ee][+-]?\d+)?/);if(m)return s+=m[0].length,Number(m[0])},r=()=>{let l=o();if(l!==void 0)for(;;){i();let d=e[s];if(d!=="*"&&d!=="/")return l;s++;let f=o();if(f===void 0)return;l=d==="*"?l*f:l/f}},c=()=>{let l=r();if(l!==void 0)for(;;){i();let d=e[s];if(d!=="+"&&d!=="-")return l;s++;let f=r();if(f===void 0)return;l=d==="+"?l+f:l-f}},u=c();return i(),{value:u!==void 0&&Number.isFinite(u)?u:void 0,end:s}}function ve(e,t){let n=kt(e,t);return n.value!==void 0&&n.end===e.length?n.value:void 0}function wt(e,t){return String(ve(e,t)??e)}function Je(e,t="ABCDEFGHIJKLMNOPQRSTUVWXYZ"){let n=[],s=new Map,i=/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)/,a=/^#\d+/,o=/^(?:SQRT|ABS|SIN|COS|TAN|ATAN|EXP|LN|ROUND|FIX|FUP|BIN|BCD)\b/i;for(let r=0;r<e.length;r++){if(e.slice(r).match(o)&&!/[A-Z]/i.test(e[r-1]??"")){let f=kt(e,s,r);if(f.end>r){r=f.end-1;continue}}let u=e[r].toUpperCase();if(!t.includes(u)||/[A-Z]/i.test(e[r-1]??""))continue;let l=r+1,d=l;if(e[l]==="["){let f=0;for(let m=l;m<e.length;m++)if(e[m]==="[")f++;else if(e[m]==="]"&&(f--,f===0)){d=m+1;break}}else{let f=e.slice(l),m=f.match(a)??f.match(i);if(m)d=l+m[0].length;else if(o.test(f))for(d=kt(e,s,l).end;d>l&&/\s/.test(e[d-1]);)d--}d>l&&(n.push({letter:u,value:e.slice(l,d),index:r}),r=d-1)}return n}function q(e){return e.replace(/\([^)]*(?:\)|$)/g,"").split(";",1)[0]}function At(e){return/(?<![A-Z])G0*65(?![\d.])/i.test(q(e))}function Me(e,t){let n=q(e),s=/#(\d+)\s*=/gi,i=[],a;for(;(a=s.exec(n))!==null;){let r=kt(n,t,s.lastIndex);if(r.value===void 0||r.end<=s.lastIndex){s.lastIndex=s.lastIndex+1;continue}t.set(Number(a[1]),r.value),i.push({start:a.index,end:r.end}),s.lastIndex=r.end}let o=n;for(let r of i.reverse())o=`${o.slice(0,r.start)} ${o.slice(r.end)}`;return o}var ct={coordinateSystem:"\u672A\u691C\u51FA",axisA:"\u672A\u691C\u51FA",axisB:"\u672A\u691C\u51FA",axisC:"\u672A\u691C\u51FA",axisX:"\u672A\u691C\u51FA",axisY:"\u672A\u691C\u51FA",axisZ:"\u672A\u691C\u51FA",spindleTool:"\u672A\u691C\u51FA",toolLengthOffset:"\u672A\u691C\u51FA",toolDiameterOffset:"\u672A\u691C\u51FA",magazineTool:"\u672A\u691C\u51FA",feedrate:"\u672A\u691C\u51FA",feedrateUnit:"mm/min",spindleSpeed:"\u672A\u691C\u51FA"};function at(e){return/^[+-]?\d+$/.test(e)?`${e}.0`:e}function Ct(e,t){let n=new Map(t),s=e.matchAll(/#(\d+)/g);for(let i of s){let a=Number(i[1]);n.has(a)||n.set(a,0)}return ve(e,n)}function so(e,t){let n=q(e);if(!(/^\s*IF\s*\[.*\]\s*THEN\b/i.test(n)&&/#\d+\s*=/.test(n)))return!1;let i=/^\s*IF\s*\[\s*(.*?)\s*\]\s*THEN\s*#(\d+)\s*=\s*(.*?)\s*$/i.exec(n),a=i&&/^\s*(.*?)\s*(EQ|NE|GT|LT|GE|LE)\s*(.*?)\s*$/i.exec(i[1]);if(!i||!a)return!0;let o=ve(a[1],t),r=ve(a[3],t),c=ve(i[3],t);return o===void 0||r===void 0||c===void 0||(()=>{switch(a[2].toUpperCase()){case"EQ":return o===r;case"NE":return o!==r;case"GT":return o>r;case"LT":return o<r;case"GE":return o>=r;case"LE":return o<=r;default:return!1}})()&&t.set(Number(i[2]),c),!0}function vn(e,t,n=["M06","M6"]){return yt(e,t.line,n)[t.line]??{...ct}}function yt(e,t=e.lineCount-1,n=["M06","M6"]){let s={...ct},i=[],a,o,r,c,u,l,d,f,m,p,h=!1,v,b=!1,E=!1,D,$=!1,M=new Map,P=new Map,A=rt(n);for(let T=0;T<=t;T++){let L=e.lineAt(T).text;/(?:^|[^A-Z])O\d+/i.test(L.replace(/\([^)]*(?:\)|$)/g,"").split(";",1)[0])&&(M.clear(),P.clear());let U=so(L,M),H=q(L),F=A(H),R=At(L)&&!F||U?"":Me(L,M),S=Je(R,"GMTLFHSDPABCXYZ"),I=S.some(w=>w.letter==="G"&&/^10(?:\.0)?$/i.test(w.value));if(I){let w=S.find(re=>re.letter==="L"),X=S.find(re=>re.letter==="P"),x=w?Ct(w.value,M):void 0,k=X?Ct(X.value,M):void 0,C=k!==void 0?Math.trunc(k):void 0,Y=(()=>{if(!(C===void 0||C<=0)){if(x!==void 0&&Math.abs(x-2)<1e-9)return C>=1&&C<=6?`G${53+C}`:`G54.1 P${C}`;if(x!==void 0&&Math.abs(x-20)<1e-9)return`G54.1 P${C}`}})();if(Y){let re=P.get(Y)??{},ue=S.find(j=>j.letter==="X"),Le=S.find(j=>j.letter==="Y"),ee=S.find(j=>j.letter==="Z"),Z=ue?Ct(ue.value,M):void 0,G=Le?Ct(Le.value,M):void 0,y=ee?Ct(ee.value,M):void 0;P.set(Y,{...re,...Z!==void 0?{x:Z}:{},...G!==void 0?{y:G}:{},...y!==void 0?{z:y}:{}})}}let O=S.some(w=>w.letter==="G"&&/^0?4(?:\.0)?$/i.test(w.value)),Q=I,te=F;for(let w of S){let X=w.letter,x=w.value,k=wt(x,M);switch(X){case"G":if(/^94(?:\.0)?$/i.test(x))s.feedrateUnit="mm/min";else if(/^95(?:\.0)?$/i.test(x))s.feedrateUnit="mm/rev";else if(/^5[4-9](?:\.0)?$/i.test(x)||/^54\.1$/i.test(x))s.coordinateSystem=`G${x}`,p=void 0;else if(/^4[34](?:\.0)?$/i.test(x)){h=!0,b=!1;let C=S.find(Y=>Y.letter==="H");C&&(v=`H${wt(C.value,M)}`)}else if(/^49(?:\.0)?$/i.test(x))h=!1,v=void 0,b=!0;else if(/^41(?:\.0)?$/i.test(x)){E=!0,$=!1;let C=S.find(Y=>Y.letter==="D");C&&(D=`D${wt(C.value,M)}`)}else if(/^42(?:\.0)?$/i.test(x)){E=!0,$=!1;let C=S.find(Y=>Y.letter==="D");C&&(D=`D${wt(C.value,M)}`)}else/^40(?:\.0)?$/i.test(x)&&(E=!1,D=void 0,$=!0);break;case"P":s.coordinateSystem==="G54.1"&&(p=`P${k}`);break;case"T":d=`T${k}`,m=d;break;case"M":Number(k)===6&&(te=!0);break;case"H":h&&(v=`H${k}`);break;case"D":E&&(D=`D${k}`);break;case"F":s.feedrate=k;break;case"S":s.spindleSpeed=k;break;case"A":Q||(a=k);break;case"B":Q||(o=k);break;case"C":Q||(r=k);break;case"X":!O&&!Q&&(c=at(k));break;case"Y":Q||(u=at(k));break;case"Z":Q||(l=at(k));break}}te&&d&&(m=f,f=d,d=void 0),i.push({...s,axisA:a??"\u672A\u691C\u51FA",axisB:o??"\u672A\u691C\u51FA",axisC:r??"\u672A\u691C\u51FA",axisX:c??"\u672A\u691C\u51FA",axisY:u??"\u672A\u691C\u51FA",axisZ:l??"\u672A\u691C\u51FA",coordinateSystem:(()=>{let w=p?`${s.coordinateSystem} ${p}`:s.coordinateSystem,X=P.get(w);if(!X)return w;let x=at(String(X.x??0)),k=at(String(X.y??0)),C=at(String(X.z??0));return`${w}\uFF08X\uFF1A${x}  Y\uFF1A${k}  Z\uFF1A${C}\uFF09`})(),spindleTool:f??"\u672A\u691C\u51FA",magazineTool:m??"\u672A\u691C\u51FA",toolLengthOffset:h?v??"\u672A\u691C\u51FA":b?"\u306A\u3057":"\u672A\u691C\u51FA",toolDiameterOffset:E?D??"\u672A\u691C\u51FA":$?"\u306A\u3057":"\u672A\u691C\u51FA"})}return i}function oe(e){return e.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}var dt=class{constructor(t,n){this._extensionUri=t;this._context=n;this._programState={...ct}}resolveWebviewView(t,n,s){this._view=t,t.webview.options={enableScripts:!0,localResourceRoots:[this._extensionUri]},t.webview.html=this._getInitialHtml()}updateProgramState(t){try{this._programState=t&&We(t.document)?this.getProgramState(t.document,t.selection.active):{...ct}}catch(n){console.error("[NC Code Helper] Failed to parse the active program state.",n),this._programState={...ct}}this._view&&this._view.webview.postMessage({type:"programState",state:this._programState}).then(void 0,n=>console.error("[NC Code Helper] Failed to send program state to the webview.",n))}updateMachineData(t,n){if(!this._view)return;let s=typeof n=="string"?n:(n==null?void 0:n.machineName)||(n==null?void 0:n.label)||"Unknown",i="";if(t&&t.mCodes&&typeof t.mCodes=="object")for(let[u,l]of Object.entries(t.mCodes))i+=`
                    <tr>
                        <td class="code">${oe(String(u))}</td>
                        <td class="desc">${oe(String(l))}</td>
                    </tr>
                `;else i='<tr><td colspan="2">M\u30B3\u30FC\u30C9\u5B9A\u7FA9\u304C\u898B\u3064\u304B\u308A\u307E\u305B\u3093</td></tr>';let a=t&&typeof t.machine=="string"?t.machine:s,o=t&&typeof t.description=="string"?t.description:"",r=oe(String(a)),c=oe(String(o));this._view.webview.html=`
            <!DOCTYPE html>
            <html lang="ja">
            <head>
                <meta charset="UTF-8">
                <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline';">
                <style>
                    body {
                        font-family: var(--vscode-font-family);
                        margin: 0;
                        padding: 10px 15px;
                        color: var(--vscode-editor-foreground);
                        background-color: var(--vscode-editor-backgroundColor);
                    }
                    h1 {
                        font-size: 1.1em;
                        margin-top: 0;
                        margin-bottom: 4px;
                        border-bottom: 1px solid var(--vscode-panel-border);
                        padding-bottom: 4px;
                    }
                    p.desc {
                        color: var(--vscode-descriptionForeground);
                        margin: 0 0 10px;
                        font-size: 0.9em;
                    }
                    html, body {
                        height: 100%;
                    }
                    body {
                        display: flex;
                        min-height: 0;
                    }
                    .content {
                        display: grid;
                        grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
                        min-height: 150px;
                        width: 100%;
                        height: 100%;
                        min-height: 0;
                    }
                    .definitions {
                        min-width: 0;
                        min-height: 0;
                        padding-right: 12px;
                        overflow-y: auto;
                    }
                    .program-state {
                        border-left: 1px solid var(--vscode-widget-border);
                        padding: 0 0 10px 16px;
                        min-width: 0;
                        min-height: 0;
                        overflow-y: auto;
                    }
                    .program-state .state-row {
                        display: grid;
                        grid-template-columns: repeat(3, minmax(0, 1fr));
                        column-gap: 10px;
                        margin: 0 0 8px;
                    }
                    .program-state .field {
                        display: grid;
                        grid-template-columns: 6.6em 0.6em minmax(0, 1fr);
                        column-gap: 2px;
                        min-width: 0;
                        margin: 0;
                        font-size: 1em;
                    }
                    table {
                        width: 100%;
                        border-collapse: collapse;
                    }
                    th, td {
                        text-align: left;
                        padding: 6px 10px;
                        border-bottom: 1px solid var(--vscode-widget-border);
                        font-size: 0.9em;
                    }
                    th {
                        background-color: var(--vscode-editor-lineHighlightBackground);
                        font-weight: bold;
                    }
                    tr:hover {
                        background-color: var(--vscode-list-hoverBackground);
                    }
                    td.code {
                        font-family: var(--vscode-editor-font-family);
                        font-weight: bold;
                        color: var(--vscode-symbolIcon-keywordForeground, #4ec9b0);
                        width: 100px;
                    }
                    [data-state="coordinateSystem"] {
                        white-space: nowrap;
                    }
                </style>
            </head>
            <body>
                <div class="content">
                    <section class="definitions">
                        <h1>\u8A2D\u5099: ${r}</h1>
                        ${c?`<p class="desc">${c}</p>`:""}
                        <table>
                            <thead>
                                <tr>
                                    <th>M\u30B3\u30FC\u30C9</th>
                                    <th>\u8AAC\u660E</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${i}
                            </tbody>
                        </table>
                    </section>
                    ${this._renderProgramStateHtml()}
                </div>
                <script>
                    window.addEventListener('message', event => {
                        if (event.data.type !== 'programState') return;
                        for (const [key, value] of Object.entries(event.data.state)) {
                            const element = document.querySelector('[data-state="' + key + '"]');
                            if (element) element.textContent = value;
                        }
                    });
                </script>
            </body>
            </html>
        `}_renderProgramStateHtml(){let t=this._programState;return`
            <section class="program-state" aria-label="\u30AB\u30FC\u30BD\u30EB\u4F4D\u7F6E\u306E\u30D7\u30ED\u30B0\u30E9\u30E0\u72B6\u614B">
                <h1>\u52A0\u5DE5\u6761\u4EF6\u30C7\u30FC\u30BF</h1>
                <div class="state-row">
                    <p class="field"><span>\u4F7F\u7528\u5EA7\u6A19\u7CFB</span><span>\uFF1A</span><span data-state="coordinateSystem">${oe(t.coordinateSystem)}</span></p>
                </div>
                <div class="state-row" aria-label="\u56DE\u8EE2\u8EF8">
                    <p class="field"><span>\u56DE\u8EE2\u8EF8A</span><span>\uFF1A</span><span data-state="axisA">${oe(t.axisA)}</span></p>
                    <p class="field"><span>\u56DE\u8EE2\u8EF8B</span><span>\uFF1A</span><span data-state="axisB">${oe(t.axisB)}</span></p>
                    <p class="field"><span>\u56DE\u8EE2\u8EF8C</span><span>\uFF1A</span><span data-state="axisC">${oe(t.axisC)}</span></p>
                </div>
                <div class="state-row" aria-label="\u76F4\u7DDA\u8EF8">
                    <p class="field"><span>\u76F4\u7DDA\u8EF8X</span><span>\uFF1A</span><span data-state="axisX">${oe(t.axisX)}</span></p>
                    <p class="field"><span>\u76F4\u7DDA\u8EF8Y</span><span>\uFF1A</span><span data-state="axisY">${oe(t.axisY)}</span></p>
                    <p class="field"><span>\u76F4\u7DDA\u8EF8Z</span><span>\uFF1A</span><span data-state="axisZ">${oe(t.axisZ)}</span></p>
                </div>
                <div class="state-row">
                    <p class="field"><span>\u4F7F\u7528\u5DE5\u5177</span><span>\uFF1A</span><span data-state="spindleTool">${oe(t.spindleTool)}</span></p>
                </div>
                <div class="state-row" aria-label="\u5DE5\u5177\u88DC\u6B63">
                    <p class="field"><span>\u5DE5\u5177\u9577\u88DC\u6B63</span><span>\uFF1A</span><span data-state="toolLengthOffset">${oe(t.toolLengthOffset)}</span></p>
                    <p class="field"><span>\u5DE5\u5177\u5F84\u88DC\u6B63</span><span>\uFF1A</span><span data-state="toolDiameterOffset">${oe(t.toolDiameterOffset)}</span></p>
                </div>
                <div class="state-row">
                    <p class="field"><span>\u5F85\u6A5F\u5DE5\u5177</span><span>\uFF1A</span><span data-state="magazineTool">${oe(t.magazineTool)}</span></p>
                </div>
                <div class="state-row" aria-label="\u56DE\u8EE2\u30FB\u9001\u308A">
                    <p class="field"><span>\u56DE\u8EE2\u6570S</span><span>\uFF1A</span><span><span data-state="spindleSpeed">${oe(t.spindleSpeed)}</span> min\u207B\xB9</span></p>
                    <p class="field"><span>\u9001\u308A\u901F\u5EA6F</span><span>\uFF1A</span><span><span data-state="feedrate">${oe(t.feedrate)}</span> <span data-state="feedrateUnit">${oe(t.feedrateUnit)}</span></span></p>
                </div>
            </section>
        `}getProgramState(t,n){let s=Ae(Ie(this._context));return vn(t,n,s)}getProgramStates(t,n=t.lineCount-1){let s=Ae(Ie(this._context));return yt(t,n,s)}resetMachineData(){this._view&&(this._view.webview.html=this._getInitialHtml())}_getInitialHtml(){return`
            <!DOCTYPE html>
            <html lang="ja">
            <head>
                <meta charset="UTF-8">
                <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline';">
                <style>
                    body {
                        margin: 0;
                        padding: 10px 15px;
                        color: var(--vscode-editor-foreground);
                        background-color: var(--vscode-editor-backgroundColor);
                        font-family: var(--vscode-font-family);
                    }
                    html, body {
                        height: 100%;
                    }
                    body {
                        display: flex;
                        min-height: 0;
                    }
                    h1 {
                        font-size: 1.1em;
                        margin-top: 0;
                        margin-bottom: 4px;
                        border-bottom: 1px solid var(--vscode-panel-border);
                        padding-bottom: 4px;
                    }
                    .content {
                        display: grid;
                        grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
                        min-height: 150px;
                        width: 100%;
                        height: 100%;
                        min-height: 0;
                    }
                    .message {
                        color: var(--vscode-descriptionForeground);
                    }
                    .program-state {
                        border-left: 1px solid var(--vscode-widget-border);
                        padding: 0 0 10px 16px;
                    }
                    .program-state .state-row {
                        display: grid;
                        grid-template-columns: repeat(3, minmax(0, 1fr));
                        column-gap: 10px;
                        margin: 0 0 8px;
                    }
                    .program-state .field {
                        display: grid;
                        grid-template-columns: 6.6em 0.6em minmax(0, 1fr);
                        column-gap: 2px;
                        min-width: 0;
                        margin: 0;
                        font-size: 1em;
                    }
                    [data-state="coordinateSystem"] {
                        white-space: nowrap;
                    }
                </style>
            </head>
            <body>
                <div class="content">
                    <section class="message">
                        <p>\u8A2D\u5099\u3092\u9078\u629E\u3059\u308B\u3068 M\u30B3\u30FC\u30C9\u4E00\u89A7\u304C\u8868\u793A\u3055\u308C\u307E\u3059\u3002</p>
                    </section>
                    ${this._renderProgramStateHtml()}
                </div>
                <script>
                    window.addEventListener('message', event => {
                        if (event.data.type !== 'programState') return;
                        for (const [key, value] of Object.entries(event.data.state)) {
                            const element = document.querySelector('[data-state="' + key + '"]');
                            if (element) element.textContent = value;
                        }
                    });
                </script>
            </body>
            </html>
        `}};dt.viewType="ncCodeHelperMachineDetailView";var W=J(require("vscode")),bn=J(require("path")),Lt=J(require("fs"));var Mt=class extends W.TreeItem{constructor(n,s,i,a,o,r){super(n,s);this.label=n;this.collapsibleState=s;this.category=i;this.machineName=o;this.isAddButton=r;r?(this.iconPath=new W.ThemeIcon("add"),this.tooltip="\u65B0\u3057\u3044\u8A2D\u5099M\u30B3\u30FC\u30C9\u5B9A\u7FA9(JSON)\u3092\u8FFD\u52A0",this.contextValue="addMachineItem",this.command={command:"ncCodeHelper.addMachineJson",title:"Add Machine JSON"}):i?(this.iconPath=new W.ThemeIcon(i.icon),this.tooltip=`${i.label} \u306E\u30CF\u30A4\u30E9\u30A4\u30C8\u8868\u793A\u5207\u66FF`,this.checkboxState=a?W.TreeItemCheckboxState.Checked:W.TreeItemCheckboxState.Unchecked,this.contextValue="categoryItem"):o&&(this.iconPath=new W.ThemeIcon("wrench"),this.tooltip=`\u30AF\u30EA\u30C3\u30AF\u3057\u3066 ${o} \u306EM\u30B3\u30FC\u30C9\u4E00\u89A7\u3092\u8868\u793A`,this.contextValue="machineItem",this.command={command:"ncCodeHelper.openMachineJson",title:"Open Machine JSON",arguments:[o]})}},Zt=class{constructor(t){this.context=t;this._onDidChangeTreeData=new W.EventEmitter;this.onDidChangeTreeData=this._onDidChangeTreeData.event}refresh(){this._onDidChangeTreeData.fire()}getTreeItem(t){return t}getChildren(t){if(t)return[];let n=Ke(this.context),s=[];if(Lt.existsSync(n)){let i=Lt.readdirSync(n).filter(o=>o.endsWith(".json")),a=this.context.globalState.get("machineDetailOpenMachine","");i.forEach(o=>{let r=bn.basename(o,".json"),c=a===r,u=new Mt(r,W.TreeItemCollapsibleState.None,void 0,void 0,r,!1);c?(u.description="ON",u.iconPath=new W.ThemeIcon("check"),u.tooltip=`\u8A2D\u5099\u300C${r}\u300D\u304C\u9078\u629E\u4E2D\uFF08ON\uFF09\u3067\u3059\u3002\u30AF\u30EA\u30C3\u30AF\u3059\u308B\u3068OFF\u306B\u306A\u308A\u307E\u3059\u3002`):(u.iconPath=new W.ThemeIcon("wrench"),u.tooltip=`\u30AF\u30EA\u30C3\u30AF\u3057\u3066 ${r} \u306EM\u30B3\u30FC\u30C9\u53C2\u7167\u3092ON\u306B\u3059\u308B`),s.push(u)})}return s.push(new Mt("\u65B0\u898F\u8A2D\u5099\u3092\u8FFD\u52A0...",W.TreeItemCollapsibleState.None,void 0,void 0,void 0,!0)),s}},_t=class{constructor(t){this.context=t;this._onDidChangeTreeData=new W.EventEmitter;this.onDidChangeTreeData=this._onDidChangeTreeData.event}refresh(){this._onDidChangeTreeData.fire()}getTreeItem(t){return t}getChildren(t){if(t)return[];let n=W.workspace.getConfiguration("ncCodeHelper");return Oe.map(s=>{let i=n.get(s.key,!0);return new Mt(s.label,W.TreeItemCollapsibleState.None,s,i)})}};function wn(e){let t=new Zt(e),n=new _t(e),s=W.window.createTreeView("ncCodeHelperMachinesView",{treeDataProvider:t,showCollapseAll:!1});e.subscriptions.push(s),e.subscriptions.push(s.onDidChangeCheckboxState(async a=>{let o=e.globalState.get("selectedMachines",[]);for(let[r,c]of a.items)r.machineName&&(c===W.TreeItemCheckboxState.Checked?o.includes(r.machineName)||o.push(r.machineName):o=o.filter(u=>u!==r.machineName));await e.globalState.update("selectedMachines",o),t.refresh()}));let i=W.window.createTreeView("ncCodeHelperCategoryView",{treeDataProvider:n,showCollapseAll:!1});return e.subscriptions.push(i),e.subscriptions.push(i.onDidChangeCheckboxState(async a=>{let o=W.workspace.getConfiguration("ncCodeHelper");for(let[r,c]of a.items)if(r.category){let u=c===W.TreeItemCheckboxState.Checked;await o.update(r.category.key,u,W.ConfigurationTarget.Global)}})),{machineDataProvider:t,colorDataProvider:n}}var Se=J(require("vscode"));var Qe=class{constructor(){this._onDidChange=new Se.EventEmitter;this.onDidChange=this._onDidChange.event;this.contents=new Map}set(t,n){this.contents.set(t.toString(),n),this._onDidChange.fire(t)}provideTextDocumentContent(t){return this.contents.get(t.toString())??""}};Qe.scheme="nc-align-diff";function Cn(e){let t=new Qe;e.subscriptions.push(Se.workspace.registerTextDocumentContentProvider(Qe.scheme,t));let n=Se.commands.registerCommand("ncCodeHelper.alignCncCode",async()=>{let s=Se.window.activeTextEditor;if(!s)return;let i=s.selection,a=i.isEmpty?s.document.getText():s.document.getText(i),o=io(a),r=Se.Uri.parse(`${Qe.scheme}:original?${Date.now()}`),c=Se.Uri.parse(`${Qe.scheme}:formatted?${Date.now()}`);t.set(r,a),t.set(c,o),await Se.commands.executeCommand("vscode.diff",r,c,"CNC\u30B3\u30FC\u30C9\u6574\u5217\u30D7\u30EC\u30D3\u30E5\u30FC (\u5909\u66F4\u524D \u2194 \u6574\u5217\u5F8C)")});e.subscriptions.push(n)}function io(e){let t=e.split(/\r?\n/),n=new Map,s=new Set,i=(o,r)=>{for(let c=r+1;c<t.length;c++){let u=t[c].trim();if(new RegExp(`\\bN0*${o}\\b`,"i").test(u)){for(let d=r+1;d<c;d++)s.add(d);return c}}return-1};for(let o=0;o<t.length;o++){let r=t[o].trim();if(/#\d+\s*=/.test(q(r))){Me(r,n);continue}let c=/IF\s*\[(.*)\]\s*GOTO\s*([0-9A-Z]+)/i.exec(q(r));if(c){let l=c[1],d=0,f;for(let v=0;v<l.length;v++){if(l[v]==="["?d++:l[v]==="]"&&d--,d!==0)continue;let b=/^(EQ|NE|GT|LT|GE|LE)\b/i.exec(l.slice(v));if(b&&!/[A-Z]/i.test(l[v-1]??"")){f={index:v,operator:b[1].toUpperCase()};break}}if(!f)continue;let m=ve(l.slice(0,f.index),n),p=ve(l.slice(f.index+f.operator.length),n);if(m===void 0||p===void 0)continue;let h=!1;switch(f.operator){case"EQ":h=m===p;break;case"NE":h=m!==p;break;case"GT":h=m>p;break;case"LT":h=m<p;break;case"GE":h=m>=p;break;case"LE":h=m<=p;break}if(h){let v=i(c[2],o);v!==-1&&(o=v-1)}continue}let u=/\bGOTO\s*([0-9A-Z]+)/i.exec(r);if(u){let l=i(u[1],o);l!==-1&&(o=l-1)}}let a=[];for(let o=0;o<t.length;o++)s.has(o)||a.push(t[o]);return a.map(o=>o.trim()?o.replace(/\bIF\s*\[/gi,"IF[").replace(/\s*,\s*/g,", "):"").join(`
`)}var ze=J(require("vscode"));var Bt,St;function yn(e){Bt=ze.window.createTextEditorDecorationType({color:"#808080"}),e.subscriptions.push(Bt),e.subscriptions.push({dispose:()=>{St&&clearTimeout(St),Oe.forEach(t=>{var n;return(n=t.decorationType)==null?void 0:n.dispose()})}}),Wt()}function Wt(){let e=ze.workspace.getConfiguration("ncCodeHelper");Oe.forEach(t=>{t.decorationType&&t.decorationType.dispose();let n=e.get(t.colorKey,t.defaultColor);t.decorationType=ze.window.createTextEditorDecorationType({color:n})})}function Mn(e=200){St&&clearTimeout(St),St=setTimeout(()=>{lt()},e)}function lt(){let e=ze.window.activeTextEditor;if(!(!e||e.document.languageId.toLowerCase()!=="gcode"))try{let t=ze.workspace.getConfiguration("ncCodeHelper"),n=e.document.getText(),s=[],i=/\(.*?\)/g,a;for(;(a=i.exec(n))!==null;){let d=e.document.positionAt(a.index),f=e.document.positionAt(a.index+a[0].length);s.push(new ze.Range(d,f))}let o=d=>s.some(f=>f.contains(d)),r=[...s],c=new Map(Oe.map(d=>[d,[]])),u=Oe.find(d=>d.key==="enableMacroColor"),l=[];if(u){let d;for(u.regex.lastIndex=0;(d=u.regex.exec(n))!==null;)l.push({start:d.index,end:d.index+d[0].length})}Oe.forEach(d=>{var p;let f=t.get(d.key,!0),m;for(d.regex.lastIndex=0;(m=d.regex.exec(n))!==null;){let h=m.index,v=h+m[0].length;if(d!==u&&l.some(E=>h<E.end&&E.start<v))continue;let b=new ze.Range(e.document.positionAt(h),e.document.positionAt(v));o(b)||(f?(p=c.get(d))==null||p.push(b):r.push(b))}}),Oe.forEach(d=>{if(d.decorationType){let f=t.get(d.key,!0);e.setDecorations(d.decorationType,f?c.get(d)??[]:[])}}),e.setDecorations(Bt,r)}catch(t){console.error("[NC Code Helper] Failed to update NC decorations.",t)}}var se=J(require("vscode"));function ut(e){return String(e).toUpperCase().replace(/\s+/g,"")}function Xt(e){return e.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")}function ro(e){let n=ut(e).match(/[A-Z]+[0-9.+-]+/g);if(!n||n.length===0)return null;let i=`(?:^|[^A-Z])(${n.map(a=>{let o=a.match(/^([A-Z]+)([0-9.+-]+)$/);if(!o)return Xt(a);let[,r,c]=o;return`${Xt(r)}\\s*${Xt(c)}`}).join("\\s*")})(?=[^0-9.+-]|$)`;return new RegExp(i,"gi")}function ao(e){let t=e.replace(/\([^)]*(?:\)|$)/g,"").split(";",1)[0];return/(?:^|\s)O\d{3,5}(?=\s|$)/i.test(t)}function Sn(e){let t=se.languages.registerHoverProvider(["gcode","nc"],{provideHover(n,s,i){let a=n.lineAt(s.line).text,o=s.character,r=e.globalState.get("machineDetailOpenMachine","");if(r){let u=Vt(e,r),l=(u==null?void 0:u.machine)||r,d=u==null?void 0:u.mCodes,f=d&&typeof d=="object"?Object.entries(d):[],m=Ae(u),p=new Set(m.map(ut)),h=/M\d+/gi,v;for(;(v=h.exec(a))!==null;){let E=v.index,D=E+v[0].length;if(o>=E&&o<D){let $=v[0].toUpperCase(),M=new se.Range(new se.Position(s.line,E),new se.Position(s.line,D)),P=$.match(/^M(\d+)$/i),A=[$];if(P){let N=parseInt(P[1],10);for(let L of[`M${N.toString()}`,`M${N.toString().padStart(2,"0")}`])A.includes(L)||A.push(L)}let T=[];for(let N of A){let L=ut(N),U=f.find(([H])=>ut(H)===L);if(U&&typeof U[1]=="string"&&U[1].length>0){T.push(`**${l}**: ${U[1]}`);break}}if(T.length>0){let N=new se.MarkdownString;return N.appendMarkdown(`**${$}**

`),N.appendMarkdown(T.join(`

`)),new se.Hover(N,M)}}}let b=Array.from(new Set([...f.map(([E])=>E),...m]));for(let E of b){let D=ro(E);if(!D)continue;D.lastIndex=0;let $;for(;($=D.exec(a))!==null;){let M=$[1];if(!M)continue;let P=$.index+$[0].indexOf(M),A=P+M.length;if(o<P||o>=A)continue;let T=ut(M),N=f.find(([R])=>ut(R)===T),U=(N&&typeof N[1]=="string"&&N[1].length>0?N[1]:void 0)??(p.has(T)?"\u5DE5\u5177\u4EA4\u63DB\uFF08M06\u76F8\u5F53\uFF09":void 0);if(!U)return;let H=new se.Range(new se.Position(s.line,P),new se.Position(s.line,A)),F=new se.MarkdownString;return F.appendMarkdown(`**${T}**

`),F.appendMarkdown(`**${l}**: ${U}`),new se.Hover(F,H)}}}let c=n.getWordRangeAtPosition(s,/#\d+/);if(c){let u=n.getText(c),l=s.line,d=0;for(let v=l;v>=0;v--){let b=n.lineAt(v).text;if(ao(b)){d=v;break}}let f,m,p=new Map;for(let v=d;v<=l;v++){let b=n.lineAt(v).text,E=b.replace(/\([^)]*(?:\)|$)/g,"").split(";",1)[0];Me(b,p);let D=E.match(new RegExp(`${u.replace("#","\\#")}\\s*=\\s*(.+)`,"i"));D&&(f=D[1].trim(),m=v+1)}let h=new se.MarkdownString;if(h.appendMarkdown(`**\u30DE\u30AF\u30ED\u5909\u6570** ${u}

`),f!==void 0&&m!==void 0){let v=p.get(Number(u.slice(1))),b=v===void 0?f:String(v);h.appendMarkdown(`**\u5024**: \`${b}\` *(L${m} \u884C\u76EE\u3067\u8A2D\u5B9A)*`)}else h.appendMarkdown("*NULL*");return new se.Hover(h,c)}}});e.subscriptions.push(t)}var Ne=J(require("vscode"));function Pn(e){let t=Ne.languages.registerDocumentSymbolProvider({language:"gcode"},{provideDocumentSymbols(n){let s=n.getText(),i=/^([Oo]\d+|[Nn]\d+)(.*)/gm,a=[],o;for(;(o=i.exec(s))!==null;){let u=o[1],l=o[2].trim(),d=n.lineAt(n.positionAt(o.index).line),f=u.toUpperCase().startsWith("O"),m=l?`${u} ${l}`:u;a.push({name:m,isO:f,lineIndex:d.lineNumber,lineRange:d.range})}let r=[],c=null;for(let u=0;u<a.length;u++){let l=a[u],d=n.lineCount-1;u+1<a.length&&(d=a[u+1].lineIndex-1,d<l.lineIndex&&(d=l.lineIndex));let f=l.lineRange.start,m=n.lineAt(d).range.end,p=new Ne.Range(f,m),h=new Ne.DocumentSymbol(l.name,"NC Block",l.isO?Ne.SymbolKind.Class:Ne.SymbolKind.Method,p,l.lineRange);l.isO?(r.push(h),c=h):c?(c.children||(c.children=[]),c.children.push(h),h.range.end.isAfter(c.range.end)&&(c.range=new Ne.Range(c.range.start,h.range.end))):r.push(h)}return r}});e.subscriptions.push(t)}var g=J(require("vscode")),kn=J(require("path"));var pe=J(require("path")),Pe=J(require("fs"));function $t(e,t){return`(=== [SUBPROGRAM O${e}] ${t} ===)`}function jt(e){return`(=== [/SUBPROGRAM O${e}] ===)`}function ge(e){let t=/^\(\s*===\s*\[SUBPROGRAM O(\d+)\]\s*(.*?)\s*===\s*\)$/i.exec(e.trim());return t?{isStart:!0,programNumber:t[1],source:t[2]}:{isStart:!1}}function ft(e){let t=/^\(\s*===\s*\[\/SUBPROGRAM O(\d+)\]\s*===\s*\)$/i.exec(e.trim());return t?{isEnd:!0,programNumber:t[1]}:{isEnd:!1}}function Xe(e){let t=q(e);return/(?<![A-Z])G0*65(?![\d.])/i.test(t)}function Ve(e){let t=q(e);return/(?<![A-Z])G0*66(?![\d.])/i.test(t)}function Tn(e){let t=q(e);return/(?<![A-Z])G0*67(?![\d.])/i.test(t)}function je(e){let t=q(e),n=/(?:^|[^A-Z])P\s*0*(\d+)/i.exec(t);return n?n[1]:void 0}function En(e,t){let n=e.split(/\r?\n/),s=new RegExp(`^[ \\t]*O0*${t}(?:\\b|[^0-9])`,"i"),i=/^[ \\t]*(?:M0*(?:99|30|02)|%)(?:\b|[^0-9])/i,a=/^[ \\t]*O\d+/i,o=!1,r=[];for(let c=0;c<n.length;c++){let u=n[c],l=q(u);if(o){if(r.push(u),i.test(l))break;if(a.test(l)){r.pop();break}}else if(s.test(l)&&(o=!0,r.push(u),i.test(l)))break}return o?r:n.filter(c=>c.trim()!=="%")}function co(e,t,n){let s=parseInt(t,10);if(isNaN(s))return;let i=new RegExp(`^[ \\t]*O0*${s}(?:\\b|[^0-9])`,"i"),a=/^[ \\t]*(?:M0*(?:99|30|02)|%)(?:\b|[^0-9])/i,o=/^[ \\t]*O\d+/i;for(let r=0;r<e.length;r++){if(n&&n.some(l=>r>=l.start&&r<=l.end))continue;let c=e[r],u=q(c);if(i.test(u)){let l=[c],d=r;for(let f=r+1;f<e.length;f++){if(n&&n.some(h=>f>=h.start&&f<=h.end))continue;let m=e[f],p=q(m);if(l.push(m),d=f,a.test(p))break;if(o.test(p)){l.pop(),d=f-1;break}}return{programNumber:t,sourceType:"same-file",sourceDescription:`\u540C\u4E00\u30D5\u30A1\u30A4\u30EB (\u884C ${r+1})`,sourceLine:r,lines:l}}}}function lo(e,t){if(!e)return;let n=e,s=!1;try{Pe.existsSync(e)?Pe.statSync(e).isFile()&&(n=pe.dirname(e),s=!0):(n=pe.dirname(e),s=!0)}catch{n=pe.dirname(e),s=!0}if(!Pe.existsSync(n))return;let i=parseInt(t,10);if(isNaN(i))return;let a=String(i).padStart(4,"0"),o=[`O${i}`,`O${a}`,`o${i}`,`o${a}`,`${i}`,`${a}`],r=[".nc",".gcode",".nd1",".all",".txt",""];try{let c=Pe.readdirSync(n),u=new Map;for(let f of c)u.set(f.toLowerCase(),f);for(let f of o)for(let m of r){let p=`${f}${m}`.toLowerCase(),h=u.get(p);if(h){let v=pe.join(n,h);if(s&&pe.resolve(v).toLowerCase()===pe.resolve(e).toLowerCase())continue;if(Pe.statSync(v).isFile()){let E=Pe.readFileSync(v,"utf-8"),D=En(E,i);return{programNumber:t,sourceType:"same-directory",sourceDescription:`\u30D5\u30A1\u30A4\u30EB: ${h}`,sourceFilePath:v,lines:D}}}}let l=[".nc",".gcode",".nd1",".all",".txt"],d=new RegExp(`^[ \\t]*O0*${i}(?:\\b|[^0-9])`,"im");for(let f of c){let m=pe.extname(f).toLowerCase();if(l.includes(m)||m===""){let p=pe.join(n,f);if(s&&pe.resolve(p).toLowerCase()===pe.resolve(e).toLowerCase())continue;try{let h=Pe.statSync(p);if(h.isFile()&&h.size<10*1024*1024){let v=Pe.readFileSync(p,"utf-8");if(d.test(v)){let b=En(v,i);return{programNumber:t,sourceType:"same-directory",sourceDescription:`\u30D5\u30A1\u30A4\u30EB: ${f}`,sourceFilePath:p,lines:b}}}}catch{}}}}catch(c){console.error("[NC Code Helper] Error searching subprogram in directory:",c)}}function Dn(e,t,n,s){let i=co(e,n,s);if(i)return i;if(t){let a=lo(t,n);if(a)return a}return{programNumber:n,sourceType:"not-found",sourceDescription:"\u672A\u691C\u51FA",lines:[]}}function An(e,t){let s=e.lineAt(t).text,i=/(?:^|[^A-Z])(P\s*0*(\d+))/i.exec(s);if(!i)return;let a=i.index+(i[0].length-i[1].length),o=a+i[1].length;return new g.Range(t,a,t,o)}function zt(e,t,n){let s=[];for(let r=0;r<e.lineCount;r++)s.push(e.lineAt(r).text);let i=e.uri.scheme==="file"?e.uri.fsPath:void 0;!i&&g.workspace.workspaceFolders&&g.workspace.workspaceFolders.length>0&&(i=g.workspace.workspaceFolders[0].uri.fsPath);let a=Dn(s,i,t,n),o;return a.sourceType==="same-file"?o=e.uri:a.sourceFilePath&&(o=g.Uri.file(a.sourceFilePath)),{...a,sourceUri:o}}function Pt(e){let t=[],n=null,s="";for(let i=0;i<e.lineCount;i++){let a=e.lineAt(i).text,o=ge(a);if(o.isStart){if(n!==null&&t.push({start:n,end:n,programNumber:s}),n=i,s=o.programNumber||"",o.source==="\u672A\u691C\u51FA"){let c=i+1<e.lineCount?e.lineAt(i+1).text:"";ft(c).isEnd||(t.push({start:i,end:i,programNumber:s}),n=null,s="")}continue}ft(a).isEnd&&n!==null&&(t.push({start:n,end:i,programNumber:s}),n=null,s="")}return n!==null&&t.push({start:n,end:n,programNumber:s}),t}var qt=class{provideFoldingRanges(t,n,s){let i=[],a=t.lineCount,o=null,r=null,c=null;for(let u=0;u<a;u++){if(s.isCancellationRequested)return i;let d=t.lineAt(u).text,f=d.trim();if(ge(f).isStart){r=u;continue}if(ft(f).isEnd&&r!==null){i.push(new g.FoldingRange(r,u,g.FoldingRangeKind.Region)),r=null;continue}if(r!==null)continue;let h=q(d);Ve(h)&&(o=u),Tn(h)&&o!==null&&(i.push(new g.FoldingRange(o,u,g.FoldingRangeKind.Region)),o=null),/^[ \t]*O\d+/i.test(h)&&(c!==null&&u>c&&i.push(new g.FoldingRange(c,u-1,g.FoldingRangeKind.Region)),c=u),/^[ \t]*M0*(?:99|30|02)(?:\b|[^0-9])/i.test(h)&&c!==null&&(i.push(new g.FoldingRange(c,u,g.FoldingRangeKind.Region)),c=null)}return o!==null&&o<a-1&&i.push(new g.FoldingRange(o,a-1,g.FoldingRangeKind.Region)),c!==null&&c<a-1&&i.push(new g.FoldingRange(c,a-1,g.FoldingRangeKind.Region)),i}},Yt=class{constructor(){this._onDidChangeCodeLenses=new g.EventEmitter;this.onDidChangeCodeLenses=this._onDidChangeCodeLenses.event}refresh(){this._onDidChangeCodeLenses.fire()}provideCodeLenses(t,n){if(!g.workspace.getConfiguration("ncCodeHelper.macroFolding").get("enableCodeLens",!0))return[];let i=[],a=t.lineCount;for(let o=0;o<a;o++){if(n.isCancellationRequested)return i;let r=t.lineAt(o),c=q(r.text),u=Xe(c),l=Ve(c);if(u||l){let d=je(c);if(!d)continue;let f=!1;if(o+1<a){let h=t.lineAt(o+1).text;ge(h).isStart&&(f=!0)}let m=new g.Range(o,0,o,r.text.length),p=u?"G65":"G66";f?i.push(new g.CodeLens(m,{title:`$(chevron-down) [${p}] \u30B5\u30D6\u30D7\u30ED\u30B0\u30E9\u30E0 O${d} \u3092\u9589\u3058\u308B`,command:"ncCodeHelper.collapseMacroAtLine",arguments:[o]})):i.push(new g.CodeLens(m,{title:`$(chevron-right) [${p}] \u30B5\u30D6\u30D7\u30ED\u30B0\u30E9\u30E0 O${d} \u3092\u5C55\u958B (\u30B3\u30FC\u30C9\u30D5\u30A9\u30FC\u30EB\u30C7\u30A3\u30F3\u30B0)`,command:"ncCodeHelper.expandMacroAtLine",arguments:[o]}))}}return i}},Kt=class{provideCodeActions(t,n,s,i){let a=n.start.line,o=t.lineAt(a).text,r=q(o),c=Xe(r),u=Ve(r);if(!c&&!u){if(ge(o).isStart){let m=new g.CodeAction("\u30DE\u30AF\u30ED\u30B5\u30D6\u30D7\u30ED\u30B0\u30E9\u30E0\u3092\u9589\u3058\u308B",g.CodeActionKind.Empty);return m.command={title:"\u30DE\u30AF\u30ED\u30B5\u30D6\u30D7\u30ED\u30B0\u30E9\u30E0\u3092\u9589\u3058\u308B",command:"ncCodeHelper.collapseMacroAtLine",arguments:[a]},[m]}return[]}let l=je(r);if(!l)return[];let d=a+1<t.lineCount&&ge(t.lineAt(a+1).text).isStart,f=[];if(d){let m=new g.CodeAction(`$(chevron-down) \u30B5\u30D6\u30D7\u30ED\u30B0\u30E9\u30E0 O${l} \u3092\u9589\u3058\u308B`,g.CodeActionKind.Empty);m.command={title:`\u30B5\u30D6\u30D7\u30ED\u30B0\u30E9\u30E0 O${l} \u3092\u9589\u3058\u308B`,command:"ncCodeHelper.collapseMacroAtLine",arguments:[a]},m.isPreferred=!0,f.push(m)}else{let m=new g.CodeAction(`$(chevron-right) \u30B5\u30D6\u30D7\u30ED\u30B0\u30E9\u30E0 O${l} \u3092\u5C55\u958B (\u30B3\u30FC\u30C9\u30D5\u30A9\u30FC\u30EB\u30C7\u30A3\u30F3\u30B0)`,g.CodeActionKind.Empty);m.command={title:`\u30B5\u30D6\u30D7\u30ED\u30B0\u30E9\u30E0 O${l} \u3092\u5C55\u958B (\u30B3\u30FC\u30C9\u30D5\u30A9\u30FC\u30EB\u30C7\u30A3\u30F3\u30B0)`,command:"ncCodeHelper.expandMacroAtLine",arguments:[a]},m.isPreferred=!0,f.push(m)}return f}},Jt=class{provideHover(t,n,s){let i=t.lineAt(n.line).text,a=q(i),o=Xe(a),r=Ve(a);if(!o&&!r)return;let c=An(t,n.line);if(!c||!c.contains(n))return;let u=je(a);if(!u)return;let l=Pt(t),d=zt(t,u,l),f=new g.MarkdownString,m=o?"G65 \u30DE\u30AF\u30ED\u547C\u3073\u51FA\u3057":"G66 \u30E2\u30FC\u30C0\u30EB\u30DE\u30AF\u30ED\u547C\u3073\u51FA\u3057";if(f.appendMarkdown(`**${m} (O${u})**

`),f.appendMarkdown(`- \u63A2\u7D22\u5143: \`${d.sourceDescription}\`
`),f.appendMarkdown(`- \u512A\u5148\u9806\u4F4D: \u2460\u540C\u4E00\u30D5\u30A1\u30A4\u30EB \u2461\u540C\u968E\u5C64\u306E\u30D5\u30A1\u30A4\u30EB

`),d.sourceType==="not-found")f.appendMarkdown(`*(\u30B5\u30D6\u30D7\u30ED\u30B0\u30E9\u30E0 O${u} \u306F\u898B\u3064\u304B\u308A\u307E\u305B\u3093\u3067\u3057\u305F)*
`);else{f.appendMarkdown("```gcode\n");let p=d.lines.slice(0,15);f.appendMarkdown(p.join(`
`)),d.lines.length>15&&f.appendMarkdown(`
... (${d.lines.length-15} \u884C\u7701\u7565)`),f.appendMarkdown("\n```")}return new g.Hover(f,c)}},Qt=class{provideDefinition(t,n,s){let i=t.lineAt(n.line).text,a=q(i);if(!Xe(a)&&!Ve(a))return;let o=An(t,n.line);if(!o||!o.contains(n))return;let r=je(a);if(!r)return;let c=Pt(t),u=zt(t,r,c);if(u.sourceUri){let l=u.sourceLine??0;return new g.Location(u.sourceUri,new g.Position(l,0))}}};async function en(e,t){var D;let n=e.document,s=t??e.selection.active.line;if(s<0||s>=n.lineCount)return;let i=n.lineAt(s).text,a=q(i);if(!Xe(a)&&!Ve(a)){g.window.showInformationMessage("\u30AB\u30FC\u30BD\u30EB\u884C\u306B G65 \u307E\u305F\u306F G66 \u30DE\u30AF\u30ED\u547C\u3073\u51FA\u3057\u304C\u3042\u308A\u307E\u305B\u3093\u3002");return}let o=je(a);if(!o){g.window.showWarningMessage("\u30D7\u30ED\u30B0\u30E9\u30E0\u756A\u53F7 (P\u30B3\u30FC\u30C9) \u304C\u6307\u5B9A\u3055\u308C\u3066\u3044\u307E\u305B\u3093\u3002");return}if(s+1<n.lineCount){let $=n.lineAt(s+1).text;if(ge($).isStart){g.window.showInformationMessage(`\u30B5\u30D6\u30D7\u30ED\u30B0\u30E9\u30E0 O${o} \u306F\u65E2\u306B\u5C55\u958B\u3055\u308C\u3066\u3044\u307E\u3059\u3002`);return}}let r=Pt(n),c=zt(n,o,r);c.sourceType==="not-found"&&g.window.showWarningMessage(`\u30B5\u30D6\u30D7\u30ED\u30B0\u30E9\u30E0 O${o} \u304C\u898B\u3064\u304B\u308A\u307E\u305B\u3093\u3067\u3057\u305F\u3002\u2460\u540C\u4E00\u30D5\u30A1\u30A4\u30EB\u5185\u306B\u300CO${o}\u300D\u304C\u8A18\u8FF0\u3055\u308C\u3066\u3044\u308B\u304B\u3001\u2461\u73FE\u5728\u8AAD\u3093\u3067\u3044\u308B\u30D5\u30A1\u30A4\u30EB\u3068\u540C\u3058\u30D5\u30A9\u30EB\u30C0\u306B\u300CO${o}.nc\u300D\u7B49\u306E\u30D5\u30A1\u30A4\u30EB\u304C\u3042\u308B\u304B\u3054\u78BA\u8A8D\u304F\u3060\u3055\u3044\u3002`);let u=g.workspace.getConfiguration("ncCodeHelper.macroFolding"),l=u.get("indentSize",2),d=" ".repeat(Math.max(1,l)),m=(((D=/^[ \t]*/.exec(i))==null?void 0:D[0])??"")+d,p=`${m}${$t(o,c.sourceDescription)}`,h;if(c.sourceType==="not-found")h=[p];else{let $=`${m}${jt(o)}`,M=c.lines.map(P=>P.trim().length>0?`${m}${P}`:P);h=[p,...M,$]}let v=`
`+h.join(`
`),b=n.lineAt(s).range.end;if(await e.edit($=>{$.insert(b,v)})&&u.get("autoFoldOnExpand",!1)){let M=s+1;e.selection=new g.Selection(M,0,M,0),await g.commands.executeCommand("editor.fold",{levels:1,direction:"up",selectionLines:[M]})}}async function Rn(e,t){let n=e.document,s=t??e.selection.active.line;if(s<0||s>=n.lineCount)return;let i=-1,a=-1;if(s+1<n.lineCount&&ge(n.lineAt(s+1).text).isStart)i=s+1;else if(ge(n.lineAt(s).text).isStart)i=s;else for(let c=s;c>=0;c--){if(ge(n.lineAt(c).text).isStart){i=c;break}if(c<s&&ft(n.lineAt(c).text).isEnd)break}if(i===-1){g.window.showInformationMessage("\u9589\u3058\u308B\u5BFE\u8C61\u306E\u5C55\u958B\u6E08\u307F\u30DE\u30AF\u30ED\u304C\u898B\u3064\u304B\u308A\u307E\u305B\u3093\u3002");return}for(let c=i;c<n.lineCount;c++){if(ft(n.lineAt(c).text).isEnd){a=c;break}if(c>i&&ge(n.lineAt(c).text).isStart)break}a===-1&&(a=i);let o=n.lineAt(i-1).range.end,r=new g.Range(o,n.lineAt(a).range.end);await e.edit(c=>{c.delete(r)})}async function uo(e){let t=e.document,n=[];for(let a=0;a<t.lineCount;a++){let o=q(t.lineAt(a).text);if(Xe(o)||Ve(o)){if(!je(o)||a+1<t.lineCount&&ge(t.lineAt(a+1).text).isStart)continue;n.push(a)}}if(n.length===0){g.window.showInformationMessage("\u5C55\u958B\u53EF\u80FD\u306A\u672A\u5C55\u958B\u30DE\u30AF\u30ED\u547C\u3073\u51FA\u3057\u304C\u898B\u3064\u304B\u308A\u307E\u305B\u3093\u3067\u3057\u305F\u3002");return}n.sort((a,o)=>o-a);let i=g.workspace.getConfiguration("ncCodeHelper.macroFolding").get("autoFoldOnExpand",!1);for(let a of n)await en(e,a);i&&await g.commands.executeCommand("editor.foldAllMarkerRegions"),g.window.showInformationMessage(`${n.length} \u4EF6\u306E\u30DE\u30AF\u30ED\u30B5\u30D6\u30D7\u30ED\u30B0\u30E9\u30E0\u3092\u5C55\u958B\u3057\u307E\u3057\u305F\u3002`)}async function fo(e){let t=e.document,n=Pt(t);if(n.length===0){g.window.showInformationMessage("\u5C55\u958B\u3055\u308C\u305F\u30DE\u30AF\u30ED\u30B5\u30D6\u30D7\u30ED\u30B0\u30E9\u30E0\u306F\u3042\u308A\u307E\u305B\u3093\u3002");return}n.sort((s,i)=>i.start-s.start),await e.edit(s=>{for(let i of n){let a=i.start>0?t.lineAt(i.start-1).range.end:t.lineAt(0).range.start,o=new g.Range(a,t.lineAt(i.end).range.end);s.delete(o)}}),g.window.showInformationMessage(`${n.length} \u4EF6\u306E\u5C55\u958B\u6E08\u307F\u30DE\u30AF\u30ED\u3092\u9589\u3058\u307E\u3057\u305F\u3002`)}var mt=class{constructor(){this._onDidChange=new g.EventEmitter;this.onDidChange=this._onDidChange.event}update(t){this._onDidChange.fire(t)}provideTextDocumentContent(t){var o;let n=g.Uri.parse(t.query),s=g.workspace.textDocuments.find(r=>r.uri.toString()===n.toString());if(!s)return`(\u5143\u30C9\u30AD\u30E5\u30E1\u30F3\u30C8\u304C\u898B\u3064\u304B\u308A\u307E\u305B\u3093: ${n.toString()})`;let i=[],a=s.lineCount;for(let r=0;r<a;r++){let c=s.lineAt(r);i.push(c.text);let u=q(c.text);if(Xe(u)||Ve(u)){let l=je(u);if(l){let d=zt(s,l),m=(((o=/^[ \t]*/.exec(c.text))==null?void 0:o[0])??"")+"  ";if(d.sourceType==="not-found")i.push(`${m}${$t(l,d.sourceDescription)}`);else{i.push(`${m}${$t(l,d.sourceDescription)}`);for(let p of d.lines)i.push(p.trim().length>0?`${m}${p}`:p);i.push(`${m}${jt(l)}`)}}}}return i.join(`
`)}};mt.scheme="nc-macro-preview";async function mo(e){let t=g.window.activeTextEditor;if(!t){g.window.showErrorMessage("\u30A2\u30AF\u30C6\u30A3\u30D6\u306A\u30A8\u30C7\u30A3\u30BF\u304C\u3042\u308A\u307E\u305B\u3093\u3002");return}let n=t.document,s=g.Uri.parse(`${mt.scheme}://preview/${kn.basename(n.fileName)}?${encodeURIComponent(n.uri.toString())}`),i=await g.workspace.openTextDocument(s);await g.languages.setTextDocumentLanguage(i,"gcode"),await g.window.showTextDocument(i,{viewColumn:g.ViewColumn.Beside,preview:!0}),await g.commands.executeCommand("editor.foldAllMarkerRegions")}function Ln(e){let t=new qt,n=new Yt,s=new Kt,i=new Jt,a=new Qt,o=new mt;return e.subscriptions.push(g.languages.registerFoldingRangeProvider({language:"gcode"},t),g.languages.registerFoldingRangeProvider({language:"nc"},t),g.languages.registerCodeLensProvider({language:"gcode"},n),g.languages.registerCodeLensProvider({language:"nc"},n),g.languages.registerCodeActionsProvider({language:"gcode"},s),g.languages.registerCodeActionsProvider({language:"nc"},s),g.languages.registerHoverProvider({language:"gcode"},i),g.languages.registerHoverProvider({language:"nc"},i),g.languages.registerDefinitionProvider({language:"gcode"},a),g.languages.registerDefinitionProvider({language:"nc"},a),g.workspace.registerTextDocumentContentProvider(mt.scheme,o)),e.subscriptions.push(g.commands.registerCommand("ncCodeHelper.expandMacroAtLine",async r=>{let c=g.window.activeTextEditor;c&&(await en(c,r),n.refresh())}),g.commands.registerCommand("ncCodeHelper.collapseMacroAtLine",async r=>{let c=g.window.activeTextEditor;c&&(await Rn(c,r),n.refresh())}),g.commands.registerCommand("ncCodeHelper.toggleMacroAtCursor",async()=>{let r=g.window.activeTextEditor;if(!r)return;let c=r.selection.active.line,u=r.document,l=c+1<u.lineCount?u.lineAt(c+1).text:"",d=u.lineAt(c).text;ge(l).isStart||ge(d).isStart?await Rn(r,c):await en(r,c),n.refresh()}),g.commands.registerCommand("ncCodeHelper.expandAllMacros",async()=>{let r=g.window.activeTextEditor;r&&(await uo(r),n.refresh())}),g.commands.registerCommand("ncCodeHelper.collapseAllMacros",async()=>{let r=g.window.activeTextEditor;r&&(await fo(r),n.refresh())}),g.commands.registerCommand("ncCodeHelper.openMacroExpandedPreview",async()=>{await mo(e)})),e.subscriptions.push(g.workspace.onWillSaveTextDocument(r=>{if(!g.workspace.getConfiguration("ncCodeHelper.macroFolding").get("removeOnSave",!0))return;let l=r.document;if(l.languageId!=="gcode"&&l.languageId!=="nc")return;let d=Pt(l);if(d.length===0)return;d.sort((m,p)=>p.start-m.start);let f=[];for(let m of d){let p=m.start>0?l.lineAt(m.start-1).range.end:l.lineAt(0).range.start,h=new g.Range(p,l.lineAt(m.end).range.end);f.push(g.TextEdit.delete(h))}r.waitUntil(Promise.resolve(f)),setTimeout(()=>n.refresh(),100)})),{codeLensProvider:n}}var ie=J(require("vscode")),et=J(require("path")),Ee=J(require("fs"));function $n(e,t,n){let s=ie.commands.registerCommand("ncCodeHelper.openMachineJson",async o=>{let r="";if(typeof o=="string"?r=o:o&&typeof o=="object"&&(r=o.machineName||o.label||""),!r){ie.window.showErrorMessage("\u8A2D\u5099\u540D\u3092\u53D6\u5F97\u3067\u304D\u307E\u305B\u3093\u3067\u3057\u305F\u3002");return}let c=e.globalState.get("machineDetailOpenMachine","");if(c&&c===r){await ie.commands.executeCommand("ncCodeHelperMachineDetailView.focus"),n.resetMachineData(),await e.globalState.update("machineDetailOpenMachine",""),t.refresh();return}let u=Ke(e),l=et.join(u,`${r}.json`);if(!Ee.existsSync(l)){ie.window.showErrorMessage(`\u8A2D\u5B9A\u30D5\u30A1\u30A4\u30EB\u304C\u898B\u3064\u304B\u308A\u307E\u305B\u3093: ${l}`);return}try{let d=Ee.readFileSync(l,"utf8"),f=JSON.parse(d);await e.globalState.update("activeMachine",r),await ie.commands.executeCommand("ncCodeHelperMachineDetailView.focus"),n.updateMachineData(f,r),await e.globalState.update("machineDetailOpenMachine",r),t.refresh()}catch(d){ie.window.showErrorMessage(`JSON\u30D5\u30A1\u30A4\u30EB\u306E\u8AAD\u307F\u8FBC\u307F\u30A8\u30E9\u30FC: ${d}`)}}),i=ie.commands.registerCommand("ncCodeHelper.addMachineJson",async()=>{let o=await ie.window.showOpenDialog({canSelectFiles:!0,canSelectFolders:!1,canSelectMany:!1,openLabel:"\u8A2D\u5099JSON\u3068\u3057\u3066\u8FFD\u52A0",filters:{"JSON Files":["json"]}});if(!o||o.length===0)return;let r=o[0],c=et.basename(r.fsPath),u=et.parse(c).name,l=Ke(e);Ee.existsSync(l)||Ee.mkdirSync(l,{recursive:!0});let d=et.join(l,c);Ee.existsSync(d)&&await ie.window.showWarningMessage(`\u300C${c}\u300D\u306F\u65E2\u306B\u5B58\u5728\u3057\u307E\u3059\u3002\u4E0A\u66F8\u304D\u3057\u307E\u3059\u304B\uFF1F`,"\u4E0A\u66F8\u304D","\u30AD\u30E3\u30F3\u30BB\u30EB")!=="\u4E0A\u66F8\u304D"||(Ee.copyFileSync(r.fsPath,d),ie.window.showInformationMessage(`\u8A2D\u5099\u300C${u}\u300D\u3092\u8FFD\u52A0\u3057\u307E\u3057\u305F\u3002`),t.refresh(),await ie.commands.executeCommand("ncCodeHelper.openMachineJson",u))}),a=ie.commands.registerCommand("ncCodeHelper.openStorageFolder",async()=>{let o=Ke(e);Ee.existsSync(o)||Ee.mkdirSync(o,{recursive:!0});let r=ie.Uri.file(o);await ie.env.openExternal(r)});e.subscriptions.push(s,i,a)}var z=J(require("vscode"));function tn(e,t,n){var a,o;let s=Number((a=e.match(/^T(\d+)$/i))==null?void 0:a[1]),i=Number((o=t.match(new RegExp(`^${n}(\\d+)$`,"i")))==null?void 0:o[1]);return Number.isFinite(s)&&Number.isFinite(i)&&s!==i}function Nn(e){let t=z.languages.createDiagnosticCollection("ncCodeChecks");e.subscriptions.push(t);let n=new Map,s=(i,a=300)=>{let o=i.uri.toString(),r=n.get(o);r&&clearTimeout(r);let c=setTimeout(()=>{n.delete(o),zn(i,t,e)},a);n.set(o,c)};z.window.activeTextEditor&&zn(z.window.activeTextEditor.document,t,e),e.subscriptions.push(z.window.onDidChangeActiveTextEditor(i=>{i&&s(i.document,100)}),z.workspace.onDidChangeTextDocument(i=>{s(i.document,300)}),z.workspace.onDidCloseTextDocument(i=>{let a=i.uri.toString(),o=n.get(a);o&&(clearTimeout(o),n.delete(a)),t.delete(i.uri)}),{dispose:()=>{n.forEach(i=>clearTimeout(i)),n.clear()}})}function zn(e,t,n){if(!We(e)){t.delete(e.uri);return}let s=[],i=Ae(Ie(n)),a=rt(i),o=yt(e,e.lineCount-1,i),r=!1,c=!1,u=!1,l=!1,d=!1,f=!1,m=null;for(let p=0;p<e.lineCount;p++){let h=e.lineAt(p),v=h.text.replace(/\([^)]*(?:\)|$)/g,R=>" ".repeat(R.length)).split(";",1)[0];a(v)&&(u=!0,l=!1,d=!1,f=!1,m=null),/(?<![A-Z])G40(?![0-9.]|$)/i.test(v)&&(m=null);let b=Je(v,"DFSH"),E=b.find(R=>R.letter==="D");E&&(m=`${E.letter}${E.value}`);let D=b.some(R=>R.letter==="F"),$=b.some(R=>R.letter==="S");l||=D,d||=$;let M=/(?<![A-Z])G(?:0?[123]|73|81|83|84|85)(?![\d.])/i.test(v);if(u&&M&&!f){f=!0;let R=[...l?[]:["\u3010\u8B66\u544A\u3011\u9001\u308A\u901F\u5EA6\uFF1AF\u304C\u6307\u4EE4\u3055\u308C\u3066\u3044\u307E\u305B\u3093"],...d?[]:["\u3010\u8B66\u544A\u3011\u4E3B\u8EF8\u56DE\u8EE2\u6570\uFF1AS\u304C\u6307\u4EE4\u3055\u308C\u3066\u3044\u307E\u305B\u3093"]];for(let S of R){let I=new z.Diagnostic(new z.Range(new z.Position(p,0),new z.Position(p,h.text.length)),S,z.DiagnosticSeverity.Warning);I.source="NC Code Helper",s.push(I)}}let A=/(?<![A-Z])G0?4(?![0-9.])/i.test(v)?"ABCYZ":"ABCXYZ";for(let R of Je(v,A)){let S=R.value,O=R.index+1+S.length;if(/^#\d+$/.test(S)||S.startsWith("[")||/^(?:SQRT|ABS|SIN|COS|TAN|ATAN|EXP|LN|ROUND|FIX|FUP|BIN|BCD)\b/i.test(S))continue;let Q=new z.Range(new z.Position(p,R.index),new z.Position(p,O));if(!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(S)||!Number.isFinite(Number(S))){let w=new z.Diagnostic(Q,`\u3010\u30A8\u30E9\u30FC\u3011${R.letter} \u306E\u5024\u300C${S}\u300D\u3092\u6570\u5024\u3068\u3057\u3066\u8A8D\u8B58\u3067\u304D\u307E\u305B\u3093\u3002`,z.DiagnosticSeverity.Error);w.source="NC Code Helper",s.push(w);continue}if(Number(S)!==0&&!S.includes(".")){let w=new z.Diagnostic(Q,`\u3010\u6CE8\u610F\u3011${R.letter} \u306E\u5024\u300C${S}\u300D\u306B\u5C0F\u6570\u70B9\u304C\u3042\u308A\u307E\u305B\u3093\u3002`,z.DiagnosticSeverity.Warning);w.source="NC Code Helper",s.push(w)}}let T=o[p],N=/(?<![A-Z])G4[34](?:\.0)?(?=[^0-9.]|$)/i.exec(v);if(N&&!b.some(S=>S.letter==="H")&&T.spindleTool&&T.spindleTool!=="\u672A\u691C\u51FA"){let S=T.spindleTool.toUpperCase().startsWith("T")?T.spindleTool.replace(/^T/i,"H"):"H",I=N.index,O=I+N[0].length,Q=new z.Range(new z.Position(p,I),new z.Position(p,O)),te=new z.Diagnostic(Q,`\u3010\u6CE8\u610F\u3011\u5DE5\u5177\u9577\u88DC\u6B63 (${S}) \u3092\u6307\u4EE4\u3057\u3066\u3044\u307E\u305B\u3093\u3002`,z.DiagnosticSeverity.Warning);te.source="NC Code Helper",s.push(te)}let L=/(?<![A-Z])G4[12](?:\.0)?(?=[^0-9.]|$)/i.exec(v);if(L&&!(E!==void 0)&&!m&&T.spindleTool&&T.spindleTool!=="\u672A\u691C\u51FA"){let S=T.spindleTool.toUpperCase().startsWith("T")?T.spindleTool.replace(/^T/i,"D"):"D",I=L.index,O=I+L[0].length,Q=new z.Range(new z.Position(p,I),new z.Position(p,O)),te=new z.Diagnostic(Q,`\u3010\u6CE8\u610F\u3011\u5DE5\u5177\u5F84\u88DC\u6B63 (${S}) \u3092\u6307\u4EE4\u3057\u3066\u3044\u307E\u305B\u3093\u3002`,z.DiagnosticSeverity.Warning);te.source="NC Code Helper",s.push(te)}let U=tn(T.spindleTool,T.toolLengthOffset,"H"),H=tn(T.spindleTool,T.toolDiameterOffset,"D"),F=(R,S,I,O,Q,te)=>{if(!O)return;let w=new RegExp(`(?<![A-Z])${R}(?:\\[[^\\]]+\\]|#[0-9]+|[+-]?(?:\\d+(?:\\.\\d*)?|\\.\\d+))`,"i").exec(v);if(!w&&!te.test(v))return;let X=w;if(!X)return;let x=X.index,k=x+X[0].length,C=new z.Range(new z.Position(p,x),new z.Position(p,k)),Y=new z.Diagnostic(C,`\u3010\u6CE8\u610F\u3011\u4F7F\u7528\u5DE5\u5177\u3068${S} (${I}) \u304C\u4E00\u81F4\u3057\u3066\u3044\u307E\u305B\u3093\u3002`,z.DiagnosticSeverity.Warning);Y.source="NC Code Helper",s.push(Y)};F("H","\u5DE5\u5177\u9577\u88DC\u6B63",T.toolLengthOffset,U,r,/(?<![A-Z])G4[34](?:\.0)?(?=[^0-9.]|$)/i),F("D","\u5DE5\u5177\u5F84\u88DC\u6B63",T.toolDiameterOffset,H,c,/(?<![A-Z])G4[12](?:\.0)?(?=[^0-9.]|$)/i),r=U,c=H}t.set(e.uri,s)}var Gn=J(require("vscode"));function po(e,t,n,s,i,a){let o={17:["x","y","z"],18:["z","x","y"],19:["y","z","x"]},r={17:["I","J"],18:["K","I"],19:["J","K"]},c=o[s],u=r[s];if(!c||!u)return;let[l,d,f]=c,m=n.get(u[0]),p=n.get(u[1]),h=n.get("R"),v,b;if(m!==void 0||p!==void 0)v=e[l]+(m??0)*a,b=e[d]+(p??0)*a;else if(h!==void 0){let T=t[l]-e[l],N=t[d]-e[d],L=Math.hypot(T,N),U=Math.abs(h*a);if(L===0||L>2*U)return;let H=(e[l]+t[l])/2,F=(e[d]+t[d])/2,R=Math.sqrt(Math.max(0,U*U-L*L/4)),S=-N/L,I=T/L,O=[{x:H+S*R,y:F+I*R},{x:H-S*R,y:F-I*R}],Q=X=>{let x=Math.atan2(e.y-X.y,e.x-X.x),C=Math.atan2(t.y-X.y,t.x-X.x)-x;return i&&C>=0&&(C-=2*Math.PI),!i&&C<=0&&(C+=2*Math.PI),C},te=h<0,w=O.find(X=>Math.abs(Q(X))>Math.PI===te)??O[0];v=w.x,b=w.y}else return;let E=Math.hypot(e[l]-v,e[d]-b),D=Math.hypot(t[l]-v,t[d]-b);if(E===0||!Number.isFinite(E)||!Number.isFinite(D))return;let $=Math.atan2(e[d]-b,e[l]-v),P=Math.atan2(t[d]-b,t[l]-v)-$;i&&P>=0&&(P-=2*Math.PI),!i&&P<=0&&(P+=2*Math.PI),e[l]===t[l]&&e[d]===t[d]&&(m!==void 0||p!==void 0)&&(P=i?-2*Math.PI:2*Math.PI);let A=Math.abs(P)*(E+D)/2;return Math.hypot(A,t[f]-e[f])}function Ge(e,t,n,s,i,a,o,r){if(!e||t<=0)return;let c=s===void 0?void 0:s*o*(i?a!==void 0?a:Number.NaN:1),u=n?r:c;if(u===void 0||u<=0||!Number.isFinite(u)){n?e.rapidUnknown=!0:e.cuttingUnknown=!0;return}let l=t/u*60;n?e.rapidSeconds+=l:e.cuttingSeconds+=l,e.totalSeconds+=l}function nn(e,t,n,s){return t===void 0?e:n?t*s:e+t*s}function Hn(e,t=["M06","M6"]){let s=Gn.workspace.getConfiguration("ncCodeHelper").get("rapidTraverseRate",1e4),i=[],a,o={x:0,y:0,z:0},r=0,c=17,u=!0,l=!0,d=!1,f,m,p,h,v=98,b,E,D,$,M=1,P=new Map,A=rt(t),T="",N=new Map,L="G54",U={G54:{x:0,y:0,z:0},G55:{x:0,y:0,z:0},G56:{x:0,y:0,z:0},G57:{x:0,y:0,z:0},G58:{x:0,y:0,z:0},G59:{x:0,y:0,z:0}};for(let H=0;H<e.lineCount;H++){let F=e.lineAt(H).text,R=F.trim(),S=/^[Oo]\s*([0-9A-Z]+)/.exec(R);S&&(T="O"+S[1].toUpperCase(),N.has(T)&&(L=N.get(T)));let I=At(F),O=I?q(F):Me(F,P),Q=/[Nn]\d+/g,te;for(;(te=Q.exec(O))!==null;)a={line:H,character:te.index+te[0].length,rapidSeconds:0,cuttingSeconds:0,totalSeconds:0,rapidUnknown:!1,cuttingUnknown:!1,diameterCompensation:void 0},i.push(a);if(I){if(A(O)){let Z=l?1:25.4,G=U[L]||{x:0,y:0,z:0},y={x:o.x+G.x,y:o.y+G.y,z:o.z+G.z},j={x:0,y:0,z:0},ae=Math.hypot(j.x-y.x,j.y-y.y,j.z-y.z);ae>0&&a&&Ge(a,ae,!0,f,d,m,Z,s)}continue}let w=new Map;for(let ee of Je(O)){let Z=ee.letter,G=ee.value,y=ve(G,P);if(!(y===void 0||!Number.isFinite(y)))if(w.set(Z,y),Z==="G"){if(y>=0&&y<=3)r=y;else if(y===20)l=!1;else if(y===21)l=!0;else if(y===90)u=!0;else if(y===91)u=!1;else if(y===94)d=!1;else if(y===95)d=!0;else if(y===17||y===18||y===19)c=y;else if([73,74,76,81,82,83,84,85,86,87,88,89].includes(y))h=y;else if(y===80)h=void 0;else if(y===98||y===99)v=y;else if(y===40)p=void 0;else if(y===41||y===42)p=`G${y} ${w.has("D")?`D${w.get("D")}`:"D\u756A\u53F7\u672A\u6307\u5B9A"}`;else if(y>=54&&y<=59){let j=`G${y}`;L=j,T&&(N.has(T)||N.set(T,j))}}else Z==="F"?f=y:Z==="S"?m=y:Z==="D"&&p&&(p=`${p.split(" ")[0]} D${y}`)}let X=/\bG10\s*L2\s*P([1-6])/i.exec(O);if(X){let Z=`G${53+Number(X[1])}`,G=U[Z]||{x:0,y:0,z:0},y=l?1:25.4;w.has("X")&&(G.x=w.get("X")*y),w.has("Y")&&(G.y=w.get("Y")*y),w.has("Z")&&(G.z=w.get("Z")*y),U[Z]=G}if(A(O)){let ee=l?1:25.4,Z=U[L]||{x:0,y:0,z:0},G={x:o.x+Z.x,y:o.y+Z.y,z:o.z+Z.z},y={x:0,y:0,z:0},j=Math.hypot(y.x-G.x,y.y-G.y,y.z-G.z);j>0&&a&&Ge(a,j,!0,f,d,m,ee,s)}if(w.get("G")===4||/(?<![A-Z])G0?4(?![0-9.])/i.test(O)){if(a){let ee=w.has("X")?w.get("X"):void 0,Z=w.has("P")?w.get("P"):void 0,G=ee??Z;if(G!==void 0){let y=O.match(/X([\d.+-]+)/i),j=O.match(/P([\d.+-]+)/i),Te=(ee!==void 0?y?y[1]:String(G):j?j[1]:String(G)).includes(".")?G:G/1e3;r===0&&h===void 0?a.rapidSeconds+=Te:a.cuttingSeconds+=Te,a.totalSeconds+=Te}}continue}w.has("R")&&(b=w.get("R")),w.has("Z")&&(E=w.get("Z")),w.has("Q")&&(D=w.get("Q")),w.has("P")&&($=w.get("P")),M=Math.max(1,Math.floor(w.get("K")??1)),p&&a&&r!==0&&(a.diameterCompensation=p);let C=l?1:25.4,Y=["X","Y","Z"].some(ee=>w.has(ee));if(h!==void 0&&Y){let ee=o,Z={x:nn(o.x,w.get("X"),u,C),y:nn(o.y,w.get("Y"),u,C),z:o.z};if(b===void 0||E===void 0){a&&(a.cuttingUnknown=!0);continue}let G=nn(ee.z,b,u,C),y=u?E*C:G+E*C,j=v===98?ee.z:G,ae=D===void 0?void 0:Math.abs(D*C),He=Math.abs(y-G),Te=(h===73||h===83)&&ae&&ae>0?Math.max(1,Math.ceil(He/ae)):1;(h===73||h===83)&&(!ae||ae<=0)&&a&&(a.cuttingUnknown=!0);for(let gt=0;gt<M;gt++){let Ue={x:Z.x,y:Z.y,z:ee.z};Ge(a,Math.hypot(Ue.x-o.x,Ue.y-o.y,Ue.z-o.z),!0,f,d,m,C,s);let V={...Ue,z:G};if(Ge(a,Math.abs(V.z-Ue.z),!0,f,d,m,C,s),(h===73||h===83)&&Te>1&&ae){let ce=Math.sign(y-G);for(let fe=0;fe<Te;fe++){let Fe=G+ce*Math.min(He,fe*ae),De=G+ce*Math.min(He,(fe+1)*ae);h===83&&Ge(a,Math.abs(Fe-G),!0,f,d,m,C,s),Ge(a,Math.abs(De-Fe),!1,f,d,m,C,s),h===83&&fe<Te-1&&Ge(a,Math.abs(De-G),!0,f,d,m,C,s)}}else Ge(a,He,!1,f,d,m,C,s);let K=[74,84,89].includes(h);if(Ge(a,Math.abs(y-j),!K,f,d,m,C,s),$!==void 0&&$>0&&a){let ce=$/1e3;a.cuttingSeconds+=ce,a.totalSeconds+=ce}}o={...Z,z:j};continue}if(!Y||r<0||r>3)continue;let re=o,ue={...o};for(let ee of["X","Y","Z"]){let Z=w.get(ee);Z!==void 0&&(ue[ee.toLowerCase()]=u?Z*C:o[ee.toLowerCase()]+Z*C)}let Le;r===2||r===3?Le=po(re,ue,w,c,r===2,C)??Math.hypot(ue.x-re.x,ue.y-re.y,ue.z-re.z):Le=Math.hypot(ue.x-re.x,ue.y-re.y,ue.z-re.z),o=ue,!(!a||Le===0)&&(Ge(a,Le,r===0,f,d,m,C,s),r!==0&&p&&(a.diameterCompensation=p))}return i}function Fn(e,t){let n=[];for(let i=0;i<e.lineCount;i++){let a=e.lineAt(i).text.trim(),o=/^[Oo]\s*([0-9A-Z]+)/.exec(a);o&&n.push({programNumber:"O"+o[1].toUpperCase(),line:i})}let s=[];for(let i=0;i<n.length;i++){let a=n[i],o=a.line,r=i+1<n.length?n[i+1].line:e.lineCount,c=t.filter(p=>p.line>=o&&p.line<r),u=0,l=0,d=0,f=!1,m=!1;for(let p of c)u+=p.rapidSeconds,l+=p.cuttingSeconds,d+=p.totalSeconds,p.rapidUnknown&&(f=!0),p.cuttingUnknown&&(m=!0);s.push({programNumber:a.programNumber,line:o,rapidSeconds:u,cuttingSeconds:l,totalSeconds:d,rapidUnknown:f,cuttingUnknown:m})}return s}var le=J(require("vscode"));function pt(e,t){return t?"\u2014":e>=60?`${Math.floor(e/60)}\u5206${(e%60).toFixed(1)}\u79D2`:`${e.toFixed(1)}\u79D2`}var on=class{constructor(t){this.context=t;this.changeEmitter=new le.EventEmitter;this.onDidChangeInlayHints=this.changeEmitter.event;this.cache=new Map}provideInlayHints(t,n){if(!We(t))return[];let s=t.uri.toString(),i=this.cache.get(s),a,o;if(i&&i.version===t.version)a=i.sequences,o=i.programSummaries;else{let c=Ae(Ie(this.context));a=Hn(t,c),o=Fn(t,a),this.cache.set(s,{version:t.version,sequences:a,programSummaries:o})}let r=[];for(let c of a)if(c.line>=n.start.line&&c.line<=n.end.line){let u=`\u65E9\u9001\u308A ${pt(c.rapidSeconds,c.rapidUnknown)} / \u5207\u524A ${pt(c.cuttingSeconds,c.cuttingUnknown)} / \u5408\u8A08 ${pt(c.totalSeconds,c.rapidUnknown||c.cuttingUnknown)}`,l=new le.InlayHint(new le.Position(c.line,t.lineAt(c.line).text.length),u,le.InlayHintKind.Type);l.paddingLeft=!0,r.push(l)}for(let c of o)if(c.line>=n.start.line&&c.line<=n.end.line){let u=`\u3010${c.programNumber} \u7DCF\u5408\u3011\u65E9\u9001\u308A ${pt(c.rapidSeconds,c.rapidUnknown)} / \u5207\u524A ${pt(c.cuttingSeconds,c.cuttingUnknown)} / \u5408\u8A08 ${pt(c.totalSeconds,c.rapidUnknown||c.cuttingUnknown)}`,l=new le.InlayHint(new le.Position(c.line,t.lineAt(c.line).text.length),u,le.InlayHintKind.Parameter);l.paddingLeft=!0,r.push(l)}return r}dispose(){this.cache.clear(),this.changeEmitter.dispose()}refresh(){this.cache.clear(),this.changeEmitter.fire()}clearDocumentCache(t){this.cache.delete(t.toString())}};function On(e){let t=new on(e);e.subscriptions.push(le.languages.registerInlayHintsProvider([{language:"gcode"},{language:"nc"}],t),t,le.workspace.onDidChangeConfiguration(n=>{n.affectsConfiguration("ncCodeHelper.rapidTraverseRate")&&t.refresh()}),le.workspace.onDidCloseTextDocument(n=>{t.clearDocumentCache(n.uri)}))}var he=J(require("vscode"));function go(e,t,n,s,i,a,o,r,c,u){let l,d,f;if(r!==null||c!==null){let M=r!==null?r:0,P=c!==null?c:0;l=e+M,d=t+P,f=Math.sqrt(M*M+P*P)}else if(o!==null){f=Math.abs(o);let M=s-e,P=i-t,A=Math.sqrt(M*M+P*P);if(A===0)return null;f<A/2&&(f=A/2);let T=(e+s)/2,N=(t+i)/2,L=Math.sqrt(Math.max(0,f*f-A/2*(A/2))),U=M/A,H=P/A,F=u?H:-H,R=u?-U:U,S=o<0?-1:1;l=T+F*L*S,d=N+R*L*S}else{let M=s-e,P=i-t,A=Math.sqrt(M*M+P*P);if(A===0)return null;f=A*.75;let T=(e+s)/2,N=(t+i)/2,L=Math.sqrt(Math.max(0,f*f-A/2*(A/2))),U=M/A,H=P/A,F=u?H:-H,R=u?-U:U;l=T+F*L,d=N+R*L}let m=Math.atan2(t-d,e-l),h=Math.atan2(i-d,s-l)-m;if(u){for(;h>=0;)h-=2*Math.PI;Math.abs(h)<1e-5&&(e!==s||t!==i)&&(h=-2*Math.PI)}else{for(;h<=0;)h+=2*Math.PI;Math.abs(h)<1e-5&&(e!==s||t!==i)&&(h=2*Math.PI)}let v=Math.max(1,Math.ceil(Math.abs(h)/(Math.PI/2))),b=Math.max(1,Math.ceil(Math.abs(h)/(Math.PI/36))),E=[],D=[],$=[];for(let M=1;M<=b;M++){let P=M/b,A=m+h*P,T=l+f*Math.cos(A),N=d+f*Math.sin(A),L=n+(a-n)*P;E.push({x:T,y:L,z:-N})}for(let M=1;M<=v;M++){let P=M/v,A=m+h*P,T=l+f*Math.cos(A),N=d+f*Math.sin(A),L=n+(a-n)*P;$.push({x:T,y:N,z:L}),D.push({x:T,y:L,z:-N})}return{linePoints:E,points:D,coords:$}}function ho(e){return String(e).toUpperCase().replace(/\s+/g,"")}function sn(e){return e.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")}function xo(e){let n=ho(e).match(/[A-Z]+[0-9.+-]+/g);if(!n||n.length===0)return null;let i=`(?:^|[^A-Z0-9])(${n.map(a=>{let o=a.match(/^([A-Z]+)([0-9.+-]+)$/);if(!o)return sn(a);let[,r,c]=o;return`${sn(r)}\\s*${sn(c)}`}).join("\\s*")})(?=[^0-9.+-]|$)`;return new RegExp(i,"i")}function Nt(e,t){let n=e.trim();if(n.startsWith("#")){let i=Number(n.slice(1)),a=t.get(i);if(a===void 0)return;let o=parseFloat(String(a));return Number.isFinite(o)?o:void 0}let s=parseFloat(n);return Number.isFinite(s)?s:void 0}function tt(e,t){let n=e.trim();if(n.startsWith("[")&&n.endsWith("]")){let i=n.slice(1,-1),a=new Map(t),o=i.matchAll(/#(\d+)/g);for(let r of o){let c=Number(r[1]);a.has(c)||a.set(c,0)}return ve(i,a)??0}let s=Nt(n,t);return s===void 0&&n.startsWith("#")?0:s}function an(e,t){let n=e.match(/(?:^|[^A-Z])G(5[4-9])(?:\.0)?(?=[A-Z\s]|$)/i);if(n)return`G${n[1]}`;if(e.match(/(?:^|[^A-Z])G54\.1(?=[A-Z\s]|$)/i)){let i=e.match(/P\s*([+-]?(?:\d+(?:\.\d+)?)|#\d+)/i),a=i?Nt(i[1],t):void 0,o=a!==void 0?Math.trunc(a):void 0;return o!==void 0&&o>0?`G54.1 P${o}`:"G54.1"}}function cn(e,t){if(!/(?:^|[^A-Z])G10(?:\.0)?(?=[A-Z\s]|$)/i.test(e))return;let s=e.match(/L\s*([+-]?(?:\d+(?:\.\d+)?)|#\d+)/i),i=e.match(/P\s*([+-]?(?:\d+(?:\.\d+)?)|#\d+)/i),a=s?Nt(s[1],t):void 0,o=i?Nt(i[1],t):void 0,r=o!==void 0?Math.trunc(o):void 0;if(!(r===void 0||r<=0)){if(a!==void 0&&Math.abs(a-2)<1e-9)return r>=1&&r<=6?`G${53+r}`:`G54.1 P${r}`;if(a!==void 0&&Math.abs(a-20)<1e-9)return`G54.1 P${r}`}}function rn(e){return{x:e.x,y:e.z,z:-e.y}}function dn(e,t={}){let n=Array.isArray(t.toolChangeCodes)&&t.toolChangeCodes.length>0?t.toolChangeCodes:["M06","M6"],s=(t.firstOriginCoordinateSystem??"G54").trim(),i=n.map(x=>xo(x)).filter(x=>!!x),a=e.replace(/\([^)]*\)/g,x=>x.replace(/[^\r\n]/g,"")).replace(/;[^\r\n]*/g,"").split(/\r?\n/).flatMap((x,k)=>x.split(/\s{2,}|(?=G\d+(?:\.\d+)?(?=[A-Z\s]|$))/i).filter(C=>C.trim().length>0).map(C=>({text:C,sourceLine:k}))),o=[],r=new Set,c=new Map(t.initialMacroVariables??[]),u=new Map,l="__default__",d=u.get(l)??new Map;t.initialOffsets&&t.initialOffsets.forEach((x,k)=>d.set(k,{...x})),u.has(l)||u.set(l,d);let f=t.initialCoordinateSystem??"G54",m=t.initialCoordinateSystem??void 0,p=x=>{let k=d.get(x);return k?{x:k.x??0,y:k.y??0,z:k.z??0}:{x:0,y:0,z:0}},h=x=>{let k=p(x);return{x:-k.x,y:-k.y,z:-k.z}},v=(x,k)=>{let C=p(k),Y=p(m??k);return{x:x.x+(C.x-Y.x),y:x.y+(C.y-Y.y),z:x.z+(C.z-Y.z)}},b={x:0,y:0,z:0},E={x:0,y:0,z:0},D="G01",$="G90",M="G98",P="G40",A,T=null,N=null,L=null,U=0,H=1/0,F=-1/0,R=1/0,S=-1/0,I=1/0,O=-1/0,Q=!1,te={x:0,y:0,z:0},w={x:0,y:0,z:0},X=x=>{if(Q)return;m||(m=f),b={...h(m)},te={...b},w=rn(te);let C=p(f),Y=p(m);E={x:b.x-(C.x-Y.x),y:b.y-(C.y-Y.y),z:b.z-(C.z-Y.z)},H=Math.min(H,w.x),F=Math.max(F,w.x),R=Math.min(R,w.y),S=Math.max(S,w.y),I=Math.min(I,w.z),O=Math.max(O,w.z),o.push({linePoints:[],markerPoints:[w],ncCoords:[{...te}],sourceLine:x,motionMode:"G00"}),Q=!0};return a.forEach(({text:x,sourceLine:k})=>{let C=x.match(/(?:^|[^A-Z])O(\d{3,5})(?=[^0-9]|$)/i);if(C){l=`O${C[1]}`;let V=u.get(l);V||(V=new Map,u.set(l,V)),d=V}Me(x,c);let Y=an(x,c);if(Y){f=Y,m||(m=f);let V=p(f),K=p(m);E={x:b.x-(V.x-K.x),y:b.y-(V.y-K.y),z:b.z-(V.z-K.z)}}let re=cn(x,c);if(re){let V=d.get(re)??{x:0,y:0,z:0},K=x.match(/X\s*(\[[^\]]+\]|[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[Ee][+-]?\d+)?|#\d+)/i),ce=x.match(/Y\s*(\[[^\]]+\]|[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[Ee][+-]?\d+)?|#\d+)/i),fe=x.match(/Z\s*(\[[^\]]+\]|[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[Ee][+-]?\d+)?|#\d+)/i),Fe=K?tt(K[1],c):void 0,De=ce?tt(ce[1],c):void 0,be=fe?tt(fe[1],c):void 0;d.set(re,{x:Fe!==void 0?Fe:V.x,y:De!==void 0?De:V.y,z:be!==void 0?be:V.z}),m||(m=f)}m||(m=f);let ue=i.some(V=>V.test(x));if(ue)if(!Q)X(k);else{let V=m??f,K=h(V),ce=b.x-K.x,fe=b.y-K.y,Fe=b.z-K.z,De=1e-9;if(Math.abs(ce)>De||Math.abs(fe)>De||Math.abs(Fe)>De){let be=rn(b),we=rn(K);o.push({linePoints:[we],markerPoints:[we],ncCoords:[{...K}],sourceLine:k,motionMode:"G00"}),H=Math.min(H,be.x,we.x),F=Math.max(F,be.x,we.x),R=Math.min(R,be.y,we.y),S=Math.max(S,be.y,we.y),I=Math.min(I,be.z,we.z),O=Math.max(O,be.z,we.z),b={...K};let _=p(f),B=p(V);E={x:b.x-(_.x-B.x),y:b.y-(_.y-B.y),z:b.z-(_.z-B.z)}}}if(ue)return;let Le=x.match(/D\s*(#?\d+)/gi);if(Le&&Le.forEach(V=>{let K=V.replace(/\s+/g,"").toUpperCase(),ce=K.match(/D#(\d+)/);if(ce){let fe=c.get(Number(ce[1]));fe!==void 0&&(K="D"+Math.trunc(fe).toString())}r.add(K),A=K}),/G41(?=[A-Z\s]|$)/i.test(x)&&(P="G41"),/G42(?=[A-Z\s]|$)/i.test(x)&&(P="G42"),/G40(?=[A-Z\s]|$)/i.test(x)&&(P="G40",A=void 0),/(?:^|[^A-Z])G0?4(?![0-9.])/i.test(x))return;/G0?0(?=[A-Z\s]|$)/i.test(x)&&(D="G00"),/G0?1(?=[A-Z\s]|$)/i.test(x)&&(D="G01"),/G0?2(?=[A-Z\s]|$)/i.test(x)&&(D="G02"),/G0?3(?=[A-Z\s]|$)/i.test(x)&&(D="G03"),/G80(?=[A-Z\s]|$)/i.test(x)&&(D="G80"),/G98(?=[A-Z\s]|$)/i.test(x)&&(M="G98"),/G99(?=[A-Z\s]|$)/i.test(x)&&(M="G99");let Z=x.match(/(G8[1-9]|G7[346])/i);Z&&(D=Z[1].toUpperCase(),U=b.z),/G90(?=[A-Z\s]|$)/i.test(x)&&($="G90"),/G91(?=[A-Z\s]|$)/i.test(x)&&($="G91");let G=x.match(/X([\d.-]+)/i),y=x.match(/Y([\d.-]+)/i),j=x.match(/Z([\d.-]+)/i),ae=x.match(/R([\d.-]+)/i),He=x.match(/I([\d.-]+)/i),Te=x.match(/J([\\d.-]+)/i),gt=x.match(/Q([\d.-]+)/i);if(gt&&(L=Math.abs(parseFloat(gt[1]))),j){let V=parseFloat(j[1]);T=$==="G91"?E.z+V:V}if(ae){let V=parseFloat(ae[1]);N=$==="G91"?E.z+V:V}let Ue=D==="G02"||D==="G03";if(G||y||j||Ue&&(He||Te)){X(k);let V=G?parseFloat(G[1]):null,K=y?parseFloat(y[1]):null,ce=j?parseFloat(j[1]):null,fe=V!==null?$==="G91"?E.x+V:V:E.x,Fe=K!==null?$==="G91"?E.y+K:K:E.y,De=ce!==null?$==="G91"?E.z+ce:ce:T!==null?T:E.z,be={x:fe,y:Fe,z:De},we=v(be,f),_=we.x,B=we.y,Ye=we.z,Un=ae?parseFloat(ae[1]):null,Zn=He?parseFloat(He[1]):null,_n=Te?parseFloat(Te[1]):null,Ht=[],Ft=[],Ot=[],fn=(ht,Ze,xe,nt,ot,$e)=>{let st={x:nt,y:ot,z:$e},Re={x:ht,y:xe,z:-Ze};Ht.push(Re),Ft.push(Re),Ot.push(st),H=Math.min(H,Re.x),F=Math.max(F,Re.x),R=Math.min(R,Re.y),S=Math.max(S,Re.y),I=Math.min(I,Re.z),O=Math.max(O,Re.z)},Bn=/^G(7[346]|8[1-9])$/.test(D),mn=!1;if(Bn&&T!==null){let ht=m??f,Ze=p(f),xe=p(ht),nt=Ze.z-xe.z,ot=T+nt,$e=N!==null?N+nt:b.z,st=M==="G99"?$e:U,Re=x.match(/Q([\\d.-]+)/i),It=Re?Math.abs(parseFloat(Re[1])):L,Wn=(D==="G83"||D==="G73")&&It!==null&&It>0,_e=ne=>{let Ce=[],xt=[],vt=[];return{stepMotionMode:ne,add:(Et,it,bt)=>{let ke={x:Et,y:bt,z:-it};Ce.push(ke),xt.push(ke),vt.push({x:Et,y:it,z:bt}),H=Math.min(H,ke.x),F=Math.max(F,ke.x),R=Math.min(R,ke.y),S=Math.max(S,ke.y),I=Math.min(I,ke.z),O=Math.max(O,ke.z)},linePoints:Ce,markerPoints:xt,ncCoords:vt}},Be=ne=>{ne.linePoints.length!==0&&o.push({linePoints:ne.linePoints,markerPoints:ne.markerPoints,ncCoords:ne.ncCoords,sourceLine:k,motionMode:ne.stepMotionMode,compensationMode:P!=="G40"?P:void 0,dCode:A})},me={...b};if(me.x!==_||me.y!==B){let ne=_e("G00");ne.add(_,B,me.z),Be(ne),me={x:_,y:B,z:me.z}}if(me.z!==$e){let ne=_e("G00");ne.add(_,B,$e),Be(ne),me={x:_,y:B,z:$e}}if(Wn){let ne=ot<$e?-1:1,Ce=$e,xt=ot;for(;;){let pn=Math.abs(xt-Ce),Et=Math.min(pn,It),it=Ce+ne*Et,bt=_e("G01");if(bt.add(_,B,it),Be(bt),me={x:_,y:B,z:it},Ce=it,Math.abs(xt-Ce)<1e-9)break;let ke=_e("G00");ke.add(_,B,$e),Be(ke),me={x:_,y:B,z:$e};let gn=_e("G00");gn.add(_,B,Ce),Be(gn),me={x:_,y:B,z:Ce}}let vt=_e("G00");vt.add(_,B,st),Be(vt),me={x:_,y:B,z:st},b=me}else{let ne=_e("G01");ne.add(_,B,ot),Be(ne),me={x:_,y:B,z:ot};let Ce=_e("G00");Ce.add(_,B,st),Be(Ce),me={x:_,y:B,z:st},b=me}mn=!0}else if(Ue){let ht=D==="G02",Ze=go(b.x,b.y,b.z,_,B,Ye,Un,Zn,_n,ht);Ze?(Ze.linePoints.forEach(xe=>{Ht.push(xe),H=Math.min(H,xe.x),F=Math.max(F,xe.x),R=Math.min(R,xe.y),S=Math.max(S,xe.y),I=Math.min(I,xe.z),O=Math.max(O,xe.z)}),Ze.points.forEach((xe,nt)=>{Ft.push(xe),Ot.push(Ze.coords[nt])})):fn(_,B,Ye,_,B,Ye),b={x:_,y:B,z:Ye}}else fn(_,B,Ye,_,B,Ye),b={x:_,y:B,z:Ye};E=be,mn||o.push({linePoints:Ht,markerPoints:Ft,ncCoords:Ot,sourceLine:k,motionMode:D,compensationMode:P!=="G40"?P:void 0,dCode:A})}}),Q||X(0),{steps:o,initialRenderPoint:w??{x:0,y:0,z:0},initialNcCoord:te??{x:0,y:0,z:0},minX:H,maxX:F,minY:R,maxY:S,minZ:I,maxZ:O,dValues:Array.from(r)}}var ln=J(require("vscode"));function un(e,t,n){let s=t&&n?t.asWebviewUri(ln.Uri.joinPath(n,"media","three.min.js")):"https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js",i=t&&n?t.asWebviewUri(ln.Uri.joinPath(n,"media","OrbitControls.js")):"https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/controls/OrbitControls.js",a=t?t.cspSource:"",o=JSON.stringify(e).replace(/</g,"\\u003c");return`<!DOCTYPE html>
    <html lang="ja">
    <head>
        <meta charset="UTF-8">
        <meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src ${a} data:; script-src 'unsafe-inline' ${a} https://cdnjs.cloudflare.com https://cdn.jsdelivr.net; style-src 'unsafe-inline' ${a};">
        <title>NC 3D Viewer</title>
        <style>
            body { margin: 0; overflow: hidden; background-color: var(--vscode-editor-background, #1e1e1e); }
            #info { position: absolute; top: 10px; left: 10px; color: var(--vscode-editor-foreground, #fff); font-family: sans-serif; font-size: 12px; pointer-events: none; z-index: 10; }
            
            /* \u30B3\u30F3\u30D1\u30AF\u30C8\u5316\u3055\u308C\u305FD\u88DC\u6B63\u5024\u5165\u529B\u30D1\u30CD\u30EB\u306E\u30B9\u30BF\u30A4\u30EB */
            #d-offset-panel {
                position: absolute;
                top: 95px;
                left: 10px;
                background: rgba(40, 40, 40, 0.85);
                padding: 5px 6px;
                border-radius: 4px;
                border: 1px solid rgba(255, 255, 255, 0.15);
                font-family: sans-serif;
                font-size: 11px;
                color: var(--vscode-editor-foreground, #fff);
                z-index: 20;
                display: none;
                max-width: 180px;
                box-shadow: 0 4px 10px rgba(0,0,0,0.4);
            }
            .d-row {
                display: flex;
                align-items: center;
                gap: 4px;
                margin-top: 3px;
            }
            .d-row:first-child {
                margin-top: 0;
            }
            .d-label {
                width: 35px;
                font-weight: bold;
            }
            .d-input {
                width: 50px;
                background: #222;
                color: #fff;
                border: 1px solid #555;
                padding: 2px 3px;
                border-radius: 2px;
                font-size: 11px;
            }
            /* \u6570\u5024\u5165\u529B\u6B04\u306E\u4E0A\u4E0B\u77E2\u5370\uFF08\u30B9\u30D4\u30F3\u30DC\u30BF\u30F3\uFF09\u3092\u975E\u8868\u793A\u306B\u3059\u308B\u8A2D\u5B9A */
            .d-input::-webkit-inner-spin-button,
            .d-input::-webkit-outer-spin-button {
                -webkit-appearance: none;
                margin: 0;
            }
            .d-input {
                -moz-appearance: textfield; /* Firefox\u7528 */
            }

            .d-btn {
                background: #333;
                color: #fff;
                border: 1px solid #555;
                padding: 2px 5px;
                border-radius: 2px;
                cursor: pointer;
                font-size: 11px;
                font-weight: bold;
                transition: background 0.2s;
            }
            .d-btn:hover {
                background: #505050;
            }

            #axes { position: absolute; top: 10px; right: 10px; width: 100px; height: 100px; z-index: 10; pointer-events: none; }
            
            #playback-controls {
                position: absolute;
                bottom: 20px;
                left: 50%;
                transform: translateX(-50%);
                display: flex;
                gap: 6px;
                background: rgba(40, 40, 40, 0.85);
                padding: 6px 10px;
                border-radius: 6px;
                border: 1px solid rgba(255, 255, 255, 0.15);
                z-index: 20;
                box-shadow: 0 4px 10px rgba(0,0,0,0.4);
            }
            #playback-controls button {
                background: #333;
                color: #fff;
                border: 1px solid #555;
                padding: 6px 12px;
                border-radius: 4px;
                cursor: pointer;
                font-size: 14px;
                font-weight: bold;
                transition: background 0.2s;
            }
            #playback-controls button:hover {
                background: #505050;
            }
            #playback-controls button:active {
                background: #222;
            }

            #tooltip {
                position: absolute;
                display: none;
                background: var(--vscode-editorWidget-background, var(--vscode-editor-background, #1e1e1e));
                color: var(--vscode-textLink-foreground, var(--vscode-focusBorder, #00ffcc));
                padding: 8px 12px;
                border-radius: 4px;
                font-family: sans-serif;
                font-size: 12px;
                pointer-events: none;
                border: 1px solid var(--vscode-focusBorder, var(--vscode-textLink-foreground, #00ffcc));
                z-index: 100;
                box-shadow: 0 4px 6px rgba(0,0,0,0.3);
            }
        </style>
        <script src="${s}"></script>
        <script src="${i}"></script>
    </head>
    <body>
        <div id="info">NC 3D Viewer (\u4E3B\u5E73\u9762: XY)<br>\u30FB\u56DE\u8EE2: \u5DE6\u30C9\u30E9\u30C3\u30B0<br>\u30FB\u62E1\u5927\u7E2E\u5C0F: \u30DB\u30A4\u30FC\u30EB<br>\u30FB\u79FB\u52D5: \u53F3\u30C9\u30E9\u30C3\u30B0</div>
        
        <div id="d-offset-panel">
            <div style="font-weight: bold; margin-bottom: 3px; border-bottom: 1px solid #555; padding-bottom: 2px; font-size: 10px;">D\u88DC\u6B63\u5024\u8A2D\u5B9A</div>
            <div id="d-rows-container"></div>
        </div>

        <div id="axes"></div>
        <div id="tooltip"></div>
        
        <div id="playback-controls">
            <button id="btn-first" title="\u6700\u521D\u306E\u70B9\u306E\u307F\u3092\u8868\u793A">|&lt;</button>
            <button id="btn-prev" title="1\u884C\u623B\u308B">&lt;</button>
            <button id="btn-next" title="1\u884C\u9032\u3080">&gt;</button>
            <button id="btn-last" title="1\u884C\u76EE\u304B\u3089\u6700\u7D42\u884C\u307E\u3067\u63CF\u753B">&gt;|</button>
        </div>

        <script>
            try {
                const vscode = acquireVsCodeApi();
                const parsedData = ${o};
                const steps = parsedData.steps || [];
                const dValues = parsedData.dValues || [];

                const dOffsets = {};
                const dPanel = document.getElementById('d-offset-panel');
                const dRowsContainer = document.getElementById('d-rows-container');

                if (dValues.length > 0) {
                    dPanel.style.display = 'block';

                    dValues.forEach((dName) => {
                        const row = document.createElement('div');
                        row.className = 'd-row';

                        const label = document.createElement('span');
                        label.className = 'd-label';
                        label.textContent = dName; 

                        const input = document.createElement('input');
                        input.type = 'number';
                        input.step = '0.001';
                        input.className = 'd-input';
                        input.value = '0.000';

                        const btn = document.createElement('button');
                        btn.className = 'd-btn';
                        btn.textContent = '\u53CD\u6620';
                        btn.onclick = () => {
                            const offsetValue = parseFloat(input.value) || 0;
                            dOffsets[dName] = offsetValue;

                            if (dName.includes('45')) {
                                dOffsets['D#900'] = offsetValue;
                            }

                            redrawSteps();
                        };

                        row.appendChild(label);
                        row.appendChild(input);
                        row.appendChild(btn);
                        dRowsContainer.appendChild(row);
                    });
                }
                
                const scene = new THREE.Scene();
                const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.001, 10000);
                const renderer = new THREE.WebGLRenderer({ antialias: true, logarithmicDepthBuffer: true });
                renderer.setSize(window.innerWidth, window.innerHeight);
                renderer.autoClear = false;
                document.body.appendChild(renderer.domElement);

                let gridHelper;
                const axesHelperMain = new THREE.AxesHelper(100);
                scene.add(axesHelperMain);
                const rapidLineMaterial = new THREE.LineBasicMaterial({ color: 0x8a8a8a });
                const cuttingLineMaterial = new THREE.LineBasicMaterial({ color: 0x04fd19 });
                const rapidPointsMaterial = new THREE.PointsMaterial({ size: 5, sizeAttenuation: false, color: 0x8a8a8a });
                const cuttingPointsMaterial = new THREE.PointsMaterial({ size: 5, sizeAttenuation: false, color: 0x04fd19 });
                const raycastPointsMaterial = new THREE.PointsMaterial({ size: 5, sizeAttenuation: false, color: 0xffffff, transparent: true, opacity: 0, depthWrite: false });
                
                function updateThemeColors() {
                    const styles = getComputedStyle(document.body);
                    const background = new THREE.Color(styles.getPropertyValue('--vscode-editor-background').trim() || '#1e1e1e');
                    const foreground = new THREE.Color(styles.getPropertyValue('--vscode-editor-foreground').trim() || '#ffffff');
                    const accent = new THREE.Color(styles.getPropertyValue('--vscode-textLink-foreground').trim()
                        || styles.getPropertyValue('--vscode-focusBorder').trim()
                        || '#3700ff');
                    const subtleGrid = foreground.clone().lerp(background, 0.8);

                    renderer.setClearColor(background, 1);
                    rapidLineMaterial.color.setHex(0x8a8a8a);
                    cuttingLineMaterial.color.setHex(0x04fd19);
                    rapidPointsMaterial.color.setHex(0x8a8a8a);
                    cuttingPointsMaterial.color.setHex(0x04fd19);
                    const axesColors = axesHelperMain.geometry.getAttribute('color');
                    if (axesColors) {
                        for (let i = 0; i < axesColors.count; i++) {
                            axesColors.setXYZ(i, accent.r, accent.g, accent.b);
                        }
                        axesColors.needsUpdate = true;
                    }

                    if (gridHelper) {
                        scene.remove(gridHelper);
                        gridHelper.geometry.dispose();
                        gridHelper.material.dispose();
                    }
                    gridHelper = new THREE.GridHelper(500, 50, accent.getHex(), subtleGrid.getHex());
                    scene.add(gridHelper);
                }

                const controls = new THREE.OrbitControls(camera, renderer.domElement);
                controls.enableDamping = true;
                controls.dampingFactor = 0.05;
                controls.maxDistance = 1e7;
                controls.enableZoom = false;

                updateThemeColors();

                let currentStepIndex = steps.length - 1;
                let currentLineMesh = null;
                let currentPointsMesh = null;
                let activeNcCoords = [];

                function getAdjustedPoint(pt, step) {
                    if (!step || !step.compensationMode || !step.dCode) {
                        return pt;
                    }

                    let radius = dOffsets[step.dCode] || 0;
                    if (radius === 0) return pt;

                    if (step.compensationMode === 'G42') {
                        radius = -radius;
                    }

                    return {
                        x: pt.x + radius,
                        y: pt.y,
                        z: pt.z
                    };
                }
                function redrawSteps() {
                    const disposeGeometry = (obj) => {
                        obj.traverse((child) => {
                            if (child.geometry) child.geometry.dispose();
                        });
                    };

                    if (currentLineMesh) {
                        scene.remove(currentLineMesh);
                        disposeGeometry(currentLineMesh);
                        currentLineMesh = null;
                    }
                    if (currentPointsMesh) {
                        scene.remove(currentPointsMesh);
                        if (currentPointsMesh.geometry) currentPointsMesh.geometry.dispose();
                        currentPointsMesh = null;
                    }

                    const rapidSegmentVecs = [];
                    const cuttingSegmentVecs = [];
                    const rapidMarkerVecs = [];
                    const cuttingMarkerVecs = [];
                    const raycastMarkerVecs = [];
                    activeNcCoords = [];

                    const maxIdx = Math.min(currentStepIndex, steps.length - 1);

                    if (maxIdx >= 0) {
                        vscode.postMessage({
                            type: 'displayedLines',
                            startLine: steps[0].sourceLine,
                            endLine: steps[maxIdx].sourceLine
                        });
                    }

                    const startPt = parsedData.initialRenderPoint || { x: 0, y: 0, z: 0 };
                    let lastLineVec = new THREE.Vector3(startPt.x, startPt.y, startPt.z);
                    let lastIsRapid = null;

                    for (let i = 0; i <= maxIdx && i < steps.length; i++) {
                        const step = steps[i];
                        const isRapid = (step && step.motionMode === 'G00');

                        const targetSegmentVecs = isRapid ? rapidSegmentVecs : cuttingSegmentVecs;
                        const targetMarkerVecs = isRapid ? rapidMarkerVecs : cuttingMarkerVecs;

                        // \u65E9\u9001\u308A\u21D4\u5207\u524A\u9001\u308A\u3067\u8272\u304C\u5207\u308A\u66FF\u308F\u308B\u77AC\u9593\u306B\u3001\u30B8\u30AA\u30E1\u30C8\u30EA\u304C\u5206\u304B\u308C\u3066\u3044\u3066\u3082\u7DDA\u304C\u9014\u5207\u308C\u306A\u3044\u3088\u3046\u306B
                        // \u73FE\u5728\u4F4D\u7F6E\u3092\u65B0\u3057\u3044\u8272\u5074\u306B\u300C\u63A5\u7D9A\u70B9\u300D\u3068\u3057\u3066\u5165\u308C\u3066\u304A\u304F\uFF08\u30BC\u30ED\u9577\u30BB\u30B0\u30E1\u30F3\u30C8\uFF09\u3002
                        if (lastIsRapid !== null && lastIsRapid !== isRapid) {
                            targetSegmentVecs.push(lastLineVec.clone());
                            targetSegmentVecs.push(lastLineVec.clone());
                        }

                        if (currentStepIndex === 0 && i === 0) {
                            if (step.markerPoints && step.markerPoints.length > 0) {
                                const rawPt = step.markerPoints[0];
                                const pt = getAdjustedPoint(rawPt, step);
                                const vec = new THREE.Vector3(pt.x, pt.y, pt.z);
                                targetMarkerVecs.push(vec);
                                raycastMarkerVecs.push(vec);
                                if (step.ncCoords && step.ncCoords[0]) activeNcCoords.push(step.ncCoords[0]);
                            }
                            break;
                        }

                        if (step.linePoints) {
                            step.linePoints.forEach(p => {
                                const pt = getAdjustedPoint(p, step);
                                const vec = new THREE.Vector3(pt.x, pt.y, pt.z);
                                targetSegmentVecs.push(lastLineVec.clone());
                                targetSegmentVecs.push(vec);
                                lastLineVec = vec;
                            });
                        }

                        if (step.markerPoints) {
                            step.markerPoints.forEach(p => {
                                const pt = getAdjustedPoint(p, step);
                                const vec = new THREE.Vector3(pt.x, pt.y, pt.z);
                                targetMarkerVecs.push(vec);
                                raycastMarkerVecs.push(vec);
                            });
                        }

                        if (step.ncCoords) {
                            activeNcCoords.push(...step.ncCoords);
                        }

                        lastIsRapid = isRapid;
                    }

                    currentLineMesh = new THREE.Group();

                    if (rapidSegmentVecs.length > 0) {
                        const rapidLineGeo = new THREE.BufferGeometry().setFromPoints(rapidSegmentVecs);
                        const rapidLineMesh = new THREE.LineSegments(rapidLineGeo, rapidLineMaterial);
                        currentLineMesh.add(rapidLineMesh);
                    }

                    if (cuttingSegmentVecs.length > 0) {
                        const cuttingLineGeo = new THREE.BufferGeometry().setFromPoints(cuttingSegmentVecs);
                        const cuttingLineMesh = new THREE.LineSegments(cuttingLineGeo, cuttingLineMaterial);
                        currentLineMesh.add(cuttingLineMesh);
                    }

                    if (rapidMarkerVecs.length > 0) {
                        const rapidPointsGeo = new THREE.BufferGeometry().setFromPoints(rapidMarkerVecs);
                        const rapidPointsMesh = new THREE.Points(rapidPointsGeo, rapidPointsMaterial);
                        currentLineMesh.add(rapidPointsMesh);
                    }

                    if (cuttingMarkerVecs.length > 0) {
                        const cuttingPointsGeo = new THREE.BufferGeometry().setFromPoints(cuttingMarkerVecs);
                        const cuttingPointsMesh = new THREE.Points(cuttingPointsGeo, cuttingPointsMaterial);
                        currentLineMesh.add(cuttingPointsMesh);
                    }

                    scene.add(currentLineMesh);

                    if (raycastMarkerVecs.length > 0) {
                        const raycastPointsGeo = new THREE.BufferGeometry().setFromPoints(raycastMarkerVecs);
                        currentPointsMesh = new THREE.Points(raycastPointsGeo, raycastPointsMaterial);
                        scene.add(currentPointsMesh);
                    }
                }

                redrawSteps();

                document.getElementById('btn-first').addEventListener('click', () => {
                    if (steps.length > 0) {
                        currentStepIndex = 0;
                        redrawSteps();
                    }
                });

                document.getElementById('btn-prev').addEventListener('click', () => {
                    if (currentStepIndex > 0) {
                        currentStepIndex--;
                        redrawSteps();
                    }
                });

                document.getElementById('btn-next').addEventListener('click', () => {
                    if (currentStepIndex < steps.length - 1) {
                        currentStepIndex++;
                        redrawSteps();
                    }
                });

                document.getElementById('btn-last').addEventListener('click', () => {
                    if (steps.length > 0) {
                        currentStepIndex = steps.length - 1;
                        redrawSteps();
                    }
                });

                const center = new THREE.Vector3(0, 0, 0);
                let maxDim = 200;
                if (parsedData.minX !== undefined && parsedData.minX !== Infinity) {
                    center.set(
                        (parsedData.minX + parsedData.maxX) / 2,
                        (parsedData.minY + parsedData.maxY) / 2,
                        (parsedData.minZ + parsedData.maxZ) / 2
                    );
                    const sizeX = parsedData.maxX - parsedData.minX;
                    const sizeY = parsedData.maxY - parsedData.minY;
                    const sizeZ = parsedData.maxZ - parsedData.minZ;
                    maxDim = Math.max(sizeX, sizeY, sizeZ, 100);
                }

                const coordinatePrecision = Math.max(
                    Math.abs(center.x),
                    Math.abs(center.y),
                    Math.abs(center.z)
                ) * Number.EPSILON * 16;
                controls.minDistance = Math.max(maxDim * 1e-7, coordinatePrecision * 4);
                const sceneRadius = center.length() + maxDim * 2 + 500;

                camera.position.set(center.x - maxDim * 1.3, center.y + maxDim * 1.5, center.z + maxDim * 1.3);
                camera.far = camera.position.distanceTo(center) + sceneRadius;
                camera.updateProjectionMatrix();
                controls.target.copy(center);
                controls.update();

                const referencePanDistance = camera.position.distanceTo(controls.target);
                function updatePanSpeed() {
                    const distance = camera.position.distanceTo(controls.target);
                    controls.panSpeed = Math.min(
                        referencePanDistance / Math.max(distance, controls.minDistance),
                        1e8
                    );
                }
                updatePanSpeed();

                const zoomDirection = new THREE.Vector3().subVectors(camera.position, controls.target).normalize();
                renderer.domElement.addEventListener('wheel', (event) => {
                    event.preventDefault();

                    let delta = event.deltaY;
                    if (event.deltaMode === 1) delta *= 40;
                    else if (event.deltaMode === 2) delta *= 800;

                    if (!Number.isFinite(delta) || delta === 0) return;

                    const offset = new THREE.Vector3().subVectors(camera.position, controls.target);
                    const distance = offset.length();
                    if (distance > 0) zoomDirection.copy(offset).divideScalar(distance);
                    else offset.copy(zoomDirection);

                    const zoomSpeed = maxDim * 0.001;
                    const newDistance = THREE.MathUtils.clamp(
                        distance + delta * zoomSpeed,
                        controls.minDistance,
                        controls.maxDistance
                    );

                    offset.copy(zoomDirection).multiplyScalar(newDistance);
                    camera.position.copy(controls.target).add(offset);
                    camera.near = Math.max(controls.minDistance * 0.1, Math.min(0.1, newDistance * 0.01));
                    camera.far = newDistance + sceneRadius;
                    camera.updateProjectionMatrix();
                    updatePanSpeed();
                    controls.update();
                }, { passive: false });

                const raycaster = new THREE.Raycaster();
                if (!raycaster.params.points) raycaster.params.points = {};
                raycaster.params.points.threshold = 40;

                const mouse = new THREE.Vector2();
                const tooltip = document.getElementById('tooltip');

                window.addEventListener('mousemove', (event) => {
                    if (!currentPointsMesh) return;

                    const rect = renderer.domElement.getBoundingClientRect();
                    mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
                    mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

                    raycaster.setFromCamera(mouse, camera);
                    const intersects = raycaster.intersectObject(currentPointsMesh);

                    if (intersects.length > 0) {
                        const index = intersects[0].index;
                        if (index !== undefined && activeNcCoords[index]) {
                            const coord = activeNcCoords[index];
                            tooltip.style.display = 'block';
                            tooltip.style.left = (event.clientX + 15) + 'px';
                            tooltip.style.top = (event.clientY + 15) + 'px';
                            tooltip.innerHTML = '<b>Step [ ' + index + ' ]</b><br>X: ' + coord.x.toFixed(3) + '<br>Y: ' + coord.y.toFixed(3) + '<br>Z: ' + coord.z.toFixed(3);
                        }
                    } else {
                        tooltip.style.display = 'none';
                    }
                });

                const axesScene = new THREE.Scene();
                const axesCamera = new THREE.OrthographicCamera(-50, 50, 50, -50, 1, 1000);
                axesCamera.position.set(0, 0, 100);

                const axisLength = 30;
                const xGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0,0,0), new THREE.Vector3(axisLength, 0, 0)]);
                axesScene.add(new THREE.Line(xGeo, new THREE.LineBasicMaterial({ color: 0xff0000 })));

                const yGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0,0,0), new THREE.Vector3(0, 0, -axisLength)]);
                axesScene.add(new THREE.Line(yGeo, new THREE.LineBasicMaterial({ color: 0x00ff00 })));

                const zGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0,0,0), new THREE.Vector3(0, axisLength, 0)]);
                axesScene.add(new THREE.Line(zGeo, new THREE.LineBasicMaterial({ color: 0x0000ff })));

                function createLabel(text, color, pos) {
                    const canvas = document.createElement('canvas');
                    canvas.width = 64;
                    canvas.height = 64;
                    const ctx = canvas.getContext('2d');
                    ctx.font = 'bold 48px sans-serif';
                    ctx.fillStyle = color;
                    ctx.textAlign = 'center';
                    ctx.fillText(text, 32, 48);
                    const texture = new THREE.CanvasTexture(canvas);
                    const spriteMaterial = new THREE.SpriteMaterial({ map: texture });
                    const sprite = new THREE.Sprite(spriteMaterial);
                    sprite.position.copy(pos);
                    sprite.scale.set(20, 20, 1);
                    return sprite;
                }

                axesScene.add(createLabel('X', 'red', new THREE.Vector3(38, 0, 0)));
                axesScene.add(createLabel('Y', 'green', new THREE.Vector3(0, 0, -38)));
                axesScene.add(createLabel('Z', 'blue', new THREE.Vector3(0, 38, 0)));

                window.addEventListener('resize', () => {
                    camera.aspect = window.innerWidth / window.innerHeight;
                    camera.updateProjectionMatrix();
                    renderer.setSize(window.innerWidth, window.innerHeight);
                });

                function animate() {
                    requestAnimationFrame(animate);
                    updatePanSpeed();
                    controls.update();

                    renderer.clear();
                    renderer.render(scene, camera);

                    renderer.clearDepth();

                    axesCamera.quaternion.copy(camera.quaternion);
                    const axesDist = 100;
                    const cameraDir = new THREE.Vector3().subVectors(camera.position, controls.target).normalize();
                    axesCamera.position.copy(cameraDir.multiplyScalar(axesDist));
                    axesCamera.lookAt(0, 0, 0);

                    const axesSize = 100;
                    renderer.setViewport(window.innerWidth - axesSize - 10, window.innerHeight - axesSize - 10, axesSize, axesSize);
                    renderer.render(axesScene, axesCamera);

                    renderer.setViewport(0, 0, window.innerWidth, window.innerHeight);
                }
                animate();

            } catch (err) {
                console.error("Error in Webview script:", err);
                document.body.innerHTML = '<div style="color:red; padding:20px;">Error: ' + err.message + '</div>';
            }
        </script>
    </body>
    </html>`}var Gt=class e{constructor(t,n,s,i,a,o,r){this._disposables=[];this._sourceLineDecoration=he.window.createTextEditorDecorationType({backgroundColor:new he.ThemeColor("editor.selectionBackground"),isWholeLine:!0});this._panel=t,this._sourceEditor=i,this._sourceLineOffset=a,this._toolChangeCodes=o,this._contextOptions=r,this._panel.onDidDispose(()=>this.dispose(),null,this._disposables),this._panel.webview.onDidReceiveMessage(u=>{u.type!=="displayedLines"||typeof u.startLine!="number"||typeof u.endLine!="number"||!Number.isInteger(u.startLine)||!Number.isInteger(u.endLine)||this._revealSourceLines(u.startLine,u.endLine)},null,this._disposables);let c=dn(s,{toolChangeCodes:this._toolChangeCodes,initialOffsets:r==null?void 0:r.initialOffsets,initialMacroVariables:r==null?void 0:r.initialMacroVariables,initialCoordinateSystem:r==null?void 0:r.initialCoordinateSystem});this._panel.webview.html=un(c,this._panel.webview,n)}static createOrShow(t,n,s,i,a,o){let r=he.ViewColumn.Two;if(e.currentPanel){let u=e.currentPanel;u._panel.reveal(r),u._sourceEditor=s,u._sourceLineOffset=i,u._toolChangeCodes=a,u._contextOptions=o;let l=dn(n,{toolChangeCodes:a,initialOffsets:o==null?void 0:o.initialOffsets,initialMacroVariables:o==null?void 0:o.initialMacroVariables,initialCoordinateSystem:o==null?void 0:o.initialCoordinateSystem});u._panel.webview.html=un(l,u._panel.webview,t);return}let c=he.window.createWebviewPanel("nc3DViewer","NC\u30B3\u30FC\u30C9 3D\u30D3\u30E5\u30EF\u30FC",r,{enableScripts:!0,localResourceRoots:[he.Uri.joinPath(t,"media")]});e.currentPanel=new e(c,t,n,s,i,a,o)}_revealSourceLines(t,n){let s=he.window.visibleTextEditors.find(c=>c.document.uri.toString()===this._sourceEditor.document.uri.toString())??this._sourceEditor,i=s.document,a=Math.max(0,Math.min(t+this._sourceLineOffset,i.lineCount-1)),o=Math.max(a,Math.min(n+this._sourceLineOffset,i.lineCount-1)),r=new he.Range(a,0,o,i.lineAt(o).text.length);try{s.setDecorations(this._sourceLineDecoration,[r]),s.revealRange(r,he.TextEditorRevealType.InCenterIfOutsideViewport)}catch(c){console.error("[NC Code Helper] Failed to reveal source lines.",c)}}dispose(){e.currentPanel=void 0;try{this._sourceEditor.setDecorations(this._sourceLineDecoration,[])}catch{}for(this._sourceLineDecoration.dispose(),this._panel.dispose();this._disposables.length;){let t=this._disposables.pop();t&&t.dispose()}}};var qe=J(require("vscode"));function vo(e,t){let n=new Map,s=new Map,i;for(let a=0;a<t;a++){let o=e.lineAt(a).text;/(?:^|[^A-Z])O\d+/i.test(o.replace(/\([^)]*(?:\)|$)/g,"").split(";",1)[0])&&(n.clear(),s.clear()),Me(o,n);let r=an(o,n);r&&(i=r);let c=cn(o,n);if(c){let u=s.get(c)??{x:0,y:0,z:0},l=o.match(/X\s*(\[[^\]]+\]|[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[Ee][+-]?\d+)?|#\d+)/i),d=o.match(/Y\s*(\[[^\]]+\]|[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[Ee][+-]?\d+)?|#\d+)/i),f=o.match(/Z\s*(\[[^\]]+\]|[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[Ee][+-]?\d+)?|#\d+)/i),m=l?tt(l[1],n):void 0,p=d?tt(d[1],n):void 0,h=f?tt(f[1],n):void 0;s.set(c,{x:m!==void 0?m:u.x,y:p!==void 0?p:u.y,z:h!==void 0?h:u.z})}}return{initialOffsets:s,initialMacroVariables:n,initialCoordinateSystem:i}}function In(e){let t=()=>{let n=qe.window.activeTextEditor;if(!n){qe.window.showWarningMessage("\u30A2\u30AF\u30C6\u30A3\u30D6\u306A\u30A8\u30C7\u30A3\u30BF\u304C\u3042\u308A\u307E\u305B\u3093\u3002");return}let s=n.selection,i=s.isEmpty?n.document.getText():n.document.getText(s);if(!i||i.trim()===""){qe.window.showWarningMessage("\u8ECC\u8DE1\u3092\u63CF\u753B\u3057\u305F\u3044NC\u30B3\u30FC\u30C9\u3092\u7BC4\u56F2\u9078\u629E\u3057\u3066\u304F\u3060\u3055\u3044\u3002");return}let a=Ie(e),o=Ae(a),r=s.isEmpty?void 0:vo(n.document,s.start.line);Gt.createOrShow(e.extensionUri,i,n,s.isEmpty?0:s.start.line,o,r)};e.subscriptions.push(qe.commands.registerCommand("ncCodeHelper.openViewer",t),qe.commands.registerCommand("nc-visualizer.openViewer",t),qe.commands.registerCommand("nc-code-helper-v1.openViewer",t))}function Vn(e){if(!(!e||e.languageId==="gcode"||e.languageId==="nc"))try{We(e)&&de.languages.setTextDocumentLanguage(e,"gcode").then(t=>{let n=de.window.activeTextEditor;(n==null?void 0:n.document)===t&&lt()},t=>console.error("[NC Code Helper] Failed to set document language.",t))}catch(t){console.error("[NC Code Helper] Failed to detect or set document language.",t)}}function bo(e){e.globalState.update("machineDetailOpenMachine",""),e.subscriptions.push(de.workspace.onDidOpenTextDocument(o=>{Vn(o)})),de.window.activeTextEditor&&Vn(de.window.activeTextEditor.document);let{machineDataProvider:t,colorDataProvider:n}=wn(e),s=new dt(e.extensionUri,e);e.subscriptions.push(de.window.registerWebviewViewProvider(dt.viewType,s)),yn(e),Pn(e),On(e),Sn(e),Ln(e),$n(e,t,s),Nn(e);let i,a=(o,r=50)=>{i&&clearTimeout(i),i=setTimeout(()=>{s.updateProgramState(o)},r)};e.subscriptions.push({dispose:()=>{i&&clearTimeout(i)}}),de.window.onDidChangeActiveTextEditor(o=>{try{s.updateProgramState(o),o&&lt()}catch(r){console.error("[NC Code Helper] Failed to update active editor state.",r)}},null,e.subscriptions),de.window.onDidChangeTextEditorSelection(o=>{try{a(o.textEditor,50)}catch(r){console.error("[NC Code Helper] Failed to update state after cursor movement.",r)}},null,e.subscriptions),de.workspace.onDidChangeTextDocument(o=>{try{de.window.activeTextEditor&&o.document===de.window.activeTextEditor.document&&(Mn(200),a(de.window.activeTextEditor,100))}catch(r){console.error("[NC Code Helper] Failed to update after document change.",r)}},null,e.subscriptions),de.workspace.onDidChangeConfiguration(o=>{o.affectsConfiguration("ncCodeHelper")&&(Wt(),lt(),n.refresh())},null,e.subscriptions),Cn(e),In(e),s.updateProgramState(de.window.activeTextEditor),lt()}function wo(){}0&&(module.exports={activate,deactivate});
