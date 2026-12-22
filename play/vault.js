'use strict'
// Named, device-local profiles. No password or derived key is stored.
const Vault=(()=>{
 const prefix='greed.account.v1.',enc=new TextEncoder(),dec=new TextDecoder()
 let active=null,pending=Promise.resolve(),changed=0,fault='',working=false
 function pack(buffer){
 let bytes=new Uint8Array(buffer),s=''
 for(let i=0;i<bytes.length;i+=8192)s+=String.fromCharCode(...bytes.subarray(i,i+8192))
 return btoa(s)
 }
 const unpack=s=>Uint8Array.from(atob(s),x=>x.charCodeAt(0))
 const random=n=>crypto.getRandomValues(new Uint8Array(n))
 async function key(pass,salt){
 const material=await crypto.subtle.importKey('raw',enc.encode(pass),'PBKDF2',false,['deriveKey'])
 return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:600000,hash:'SHA-256'},material,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])
 }
 async function seal(session,plain){
 let iv=random(12)
 let cipher=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:enc.encode(session.id)},session.key,enc.encode(plain))
 return JSON.stringify({v:1,salt:pack(session.salt),iv:pack(iv),data:pack(cipher)})
 }
 async function open(session,raw){
 const box=JSON.parse(raw)
 return dec.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:unpack(box.iv),additionalData:enc.encode(session.id)},session.key,unpack(box.data)))
 }
 function status(){
 let el=document.querySelector('#sync')
 if(el)el.textContent=fault||(!active?'Guest save · This device':changed?'Saving…':'Saved on this device')
 }
 function save(data){
 if(!active){localStorage.setItem('greed6',JSON.stringify(data));return}
 let who=active,version=++changed;status()
 pending=pending.then(async()=>{
 if(version!==changed||active!==who)return
 let box=await seal(who,JSON.stringify(data))
 if(active!==who)return
 if(localStorage.getItem(who.id)!==who.previous)throw Error('Profile changed elsewhere. Close this window and log in again.')
 localStorage.setItem(who.id,box);who.previous=box;fault=''
 if(changed===version)changed=0
 status()
 }).catch(e=>{fault=e.name==='QuotaExceededError'?'Storage full. Free space to save.':e.message||'Could not save';status();toast(fault)})
 }
 function account(create=false){
 let user=active?.name
 modal(user?'Account':create?'Create account':'Log in', user?
 '<h3>'+esc(user)+'</h3><small id="sync"></small><p>Your profile is stored in this installation. Log out before sharing this device.</p>'+btn('v:out','Save and log out','mint')+btn('v:erase','Delete local account','mini bad'):
 '<p>Local account · This device only. No email needed. Losing the password or clearing app storage can permanently lose this profile.</p><label>Username<input id="uname" maxlength="22" autocapitalize="off" spellcheck="false" autocomplete="username" placeholder="3–22 letters, numbers, _ or -"></label><label>Password<input id="pass" autocomplete="'+(create?'new':'current')+'-password" maxlength="128" type="password" placeholder="At least 12 characters"></label>'+(create?'<label>Confirm password<input id="confirm" type="password" maxlength="128" autocomplete="new-password"></label><small>Creating moves your guest progress, settings and linked game alias into this account. Guest play will start fresh. Use a unique password.</small><label class="agree"><input id="accept" type="checkbox"> I agree to the Terms and have read the Privacy Policy.</label><div class="grid">'+btn('c:policy:terms','Terms','mini')+btn('c:policy:privacy','Privacy','mini')+'</div>':'')+'<small id="loginError" role="alert"></small>'+btn(create?'v:create':'v:in',create?'Create & save':'Log in','gold')+btn(create?'v:login':'v:new',create?'Already have a profile?':'Create an account','mini'))
 status()
 }
 async function action(k){
 if(working)return
 if(k==='new'||k==='login')return account(k==='new')
 if(k==='erase')return modal('Delete local account?', '<p>Erase the profile, coins and progress on this device permanently. Online results and any Play purchase remain separate.</p><input id="pass" type="password" placeholder="Re-enter password">'+btn('v:delete','Permanently delete','bad')+btn('close','Cancel'))
 working=true
 let button=$('[data-a="v:'+k+'"]')
 if(button)button.disabled=true
 try{
 if(k==='out'||k==='delete'){
 if(!active)return
 if(k==='out')save(S)
 await pending
 if(fault)throw Error(fault)
 if(k==='delete'){
 let temp=await key($('#pass').value,active.salt)
 await open({...active,key:temp},active.previous)
 if(localStorage.getItem(active.id)!==active.previous)throw Error('Sign in again first.')
 localStorage.removeItem(active.id)
 }
 dlg.replaceChildren();location.reload();return
 }
 if(k!=='create'&&k!=='in'||active||r||turn)return
 if(!crypto.subtle)throw Error('This device needs a secure WebView for login.')
 let name=$('#uname').value.trim(),pass=$('#pass').value,id=prefix+name.toLowerCase()
 if(!/^[a-z0-9_-]{3,22}$/i.test(name))throw Error('Enter a username with 3–22 letters, numbers, _ or -.')
 let raw=localStorage.getItem(id),creating=k==='create'
 if(creating){
 if(raw)throw Error('That username is already on this device.')
 if(pass.length<12||!pass.trim()||pass!==$('#confirm').value)throw Error('Use 12+ characters and confirm the same password.')
 if(!$('#accept').checked)throw Error('Review the terms and privacy notice first.')
 }else if(!raw)throw Error('Check the username and password on this device.')
 let salt=creating?random(16):unpack(JSON.parse(raw).salt),session={id,name,salt,key:await key(pass,salt)}
 if(!dlg.open||!button?.isConnected)return
 if(creating){
 let plain=JSON.stringify({...S,agreements:{version:'2026-12-21',at:Date.now()}})
 raw=await seal(session,plain)
 if(await open(session,raw)!==plain)throw Error('Could not verify save')
 if(!dlg.open||!button.isConnected)return
 if(localStorage.getItem(id))throw Error('Username already taken.')
 localStorage.setItem(id,raw)
 if(localStorage.getItem(id)!==raw)throw Error('Could not save')
 localStorage.removeItem('greed6')
 S.agreements=JSON.parse(plain).agreements
 session.previous=raw;active=session
 }else{
 let next=JSON.parse(await open(session,raw))
 if(!dlg.open||!button.isConnected)return
 if(!next.expansion||!Array.isArray(next.owned))throw Error('Invalid save')
 session.previous=raw;active=session
 switchPlayer(next)
 }
 dlg.close();dlg.replaceChildren();home();toast('Welcome, '+name)
 }catch(e){
 let message=e.name==='OperationError'?'Check your password and username.':e.name==='QuotaExceededError'?'There is not enough space for this save.':e.message
 if($('#loginError'))$('#loginError').textContent=message;else toast(message)
 }finally{if(button)button.disabled=false;working=false}
 }
 return {get user(){return active?.name},get busy(){return working},save,account,action,status,flush:()=>pending}
})()
