"use strict";
// Public Supabase publishable key only. No credentials/secrets stored in this page.
// Host as https://infrared158.github.io/firalto/delete-account.html after separate approval.
const base="https://fvtrpjyqngbykpbpzmgo.supabase.co",key="sb_publishable_wSEWvpd4URDWGPHXvtwaJA_JOi5WhhH",redirect="https://infrared158.github.io/firalto/delete-account.html";
let token=null,busy=false;
const $=id=>document.getElementById(id),msg=t=>{$("status").textContent=t;};
const call=async(path,body,access)=>{const response=await fetch(base+path,{method:body===undefined?"GET":"POST",headers:{apikey:key,"content-type":"application/json",...(access?{authorization:"Bearer "+access}:{})},...(body===undefined?{}:{body:JSON.stringify(body)}),cache:"no-store",redirect:"error",referrerPolicy:"no-referrer"});if(!response.ok)throw Error("Cererea nu a fost confirmată. Conectează-te din nou sau încearcă mai târziu.");return response.json();};
const clear=()=>{token=null;$("password").value="";$("confirmation").value="";$("delete").hidden=true;$("login").hidden=false;$("identity").textContent="";$("execute").disabled=true;};
function run(fn){if(busy)return;busy=true;msg("Se verifică…");void Promise.resolve().then(fn).catch(e=>{msg(e.message);}).finally(()=>{busy=false;});}
async function setSession(s){if(typeof s.access_token!=="string")throw Error("Conectarea nu a fost confirmată.");const u=await call("/auth/v1/user",undefined,s.access_token);if(!u.id||!u.email)throw Error("Cont necunoscut.");token=s.access_token;$("identity").textContent="Cont confirmat: "+u.email;$("login").hidden=true;$("delete").hidden=false;msg("");}
$("credentials").addEventListener("submit",e=>{e.preventDefault();run(async()=>{try{await setSession(await call("/auth/v1/token?grant_type=password",{email:$("email").value.trim(),password:$("password").value}));}finally{$("password").value="";}});});
$("google").addEventListener("click",()=>run(async()=>{
 if(location.origin!=="https://infrared158.github.io")throw Error("Pagina de distribuție nu este configurată.");
 const b64=bytes=>btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/g,"");
 const verifier=b64(crypto.getRandomValues(new Uint8Array(48))),challenge=b64(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(verifier)));
 sessionStorage.setItem("firalto-delete-pkce",verifier);
 location.assign(base+"/auth/v1/authorize?"+new URLSearchParams({provider:"google",redirect_to:redirect,code_challenge:challenge,code_challenge_method:"s256"}));
}));
$("confirmation").addEventListener("input",()=>{$("execute").disabled=$("confirmation").value.trim().toUpperCase()!=="STERGE CONTUL";});
$("cancel").addEventListener("click",()=>{clear();msg("Cererea a fost anulată.");});
$("execute").addEventListener("click",()=>{if(!token||$("confirmation").value.trim().toUpperCase()!=="STERGE CONTUL")return;run(async()=>{const r=await call("/functions/v1/firalto-delete-account",{confirmation:"STERGE CONTUL"},token);if(!r.deleted)throw Error("Ștergerea nu a fost confirmată.");clear();$("login").hidden=true;msg("Contul FIRALTO și datele online au fost șterse. Copiile personale din Drive și dispozitivele offline se gestionează separat.");});});
const code=new URLSearchParams(location.search).get("code");
if(code){const verifier=sessionStorage.getItem("firalto-delete-pkce");sessionStorage.removeItem("firalto-delete-pkce");history.replaceState(null,"",location.pathname);if(verifier)run(async()=>setSession(await call("/auth/v1/token?grant_type=pkce",{auth_code:code,code_verifier:verifier})));else msg("Reconectează-te pentru a confirma identitatea.");}
