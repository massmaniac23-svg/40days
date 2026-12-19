// 웹 버전: Claude 대신 Firebase(구글 로그인 + Firestore)를 쓴다.
// 앱 코드는 claude.use('db'|'user'|'downloads')를 부르므로, 같은 모양의 창구를 Firebase로 만들어 끼운다.
(function(){
  var cfg={apiKey:"AIzaSyCGCy6oa6NdMfiYsX4hqnhXRygvz7iHD20",authDomain:"days-943a3.firebaseapp.com",projectId:"days-943a3",
    storageBucket:"days-943a3.firebasestorage.app",messagingSenderId:"626620583354",appId:"1:626620583354:web:3677185b341f75be9ce183"};
  var ok=typeof firebase!=='undefined';
  if(ok){try{firebase.initializeApp(cfg)}catch(e){ok=false}}
  var auth=ok?firebase.auth():null,fs=ok?firebase.firestore():null;
  var first=true,authReady=new Promise(function(res){if(!auth)return res(null);
    auth.onAuthStateChanged(function(u){if(first){first=false;window.fbUser=u?{email:u.email||''}:null;res(u);return}location.reload()})});
  if(auth)auth.getRedirectResult().catch(function(e){window.__loginErr=e&&e.code});
  function wrap(s){return {docs:s.docs.map(function(d){return {id:d.id,data:function(){return d.data()}}}),
    metadata:{fromCache:s.metadata.fromCache,hasPendingWrites:s.metadata.hasPendingWrites}}}
  function doc(p){var r=fs.doc(p);return {set:function(v){return r.set(v)},delete:function(){return r.delete()},get:function(){return r.get().then(function(d){return {exists:d.exists,data:function(){return d.data()}}})}}}
  function col(p){var c=fs.collection(p);return {
    get:function(){return c.get().then(wrap)},
    onSnapshot:function(cb,er){return c.onSnapshot({includeMetadataChanges:true},function(s){cb(wrap(s))},er||function(){})},
    doc:function(id){return doc(p+'/'+id)}}}
  window.claude={use:function(n){
    if(n==='db')return authReady.then(function(u){return u?{collection:col,doc:doc}:null});
    if(n==='user')return authReady.then(function(u){return u?{id:function(){return Promise.resolve(u.uid)},isOwner:function(){return Promise.resolve(false)}}:null});
    if(n==='downloads')return Promise.resolve({save:function(o){var a=document.createElement('a');
      a.href=URL.createObjectURL(new Blob([o.data],{type:'application/json'}));a.download=o.filename;document.body.appendChild(a);a.click();
      setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},1000);return Promise.resolve()}});
    return Promise.resolve(null)}};
  function say(m){var n=document.createElement('p');n.className='mtoast';n.textContent=m;document.body.appendChild(n);setTimeout(function(){n.remove()},3500)}
  document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('[data-login="google"],#logout');if(!t)return;
    if(!auth){say('로그인 기능을 불러오지 못했어요. 인터넷 연결을 확인하고 다시 열어 주세요.');return}
    if(t.id==='logout'){if(confirm('로그아웃할까요? 기록은 계정에 남아 있어서 다시 로그인하면 그대로 보여요.'))auth.signOut();return}
    var p=new firebase.auth.GoogleAuthProvider();p.setCustomParameters({prompt:'select_account'});
    auth.signInWithPopup(p).catch(function(err){var c=err&&err.code||'';
      if(c==='auth/popup-blocked'||c==='auth/operation-not-supported-in-this-environment')return auth.signInWithRedirect(p);
      if(c==='auth/popup-closed-by-user'||c==='auth/cancelled-popup-request')return;
      say('로그인하지 못했어요. 잠시 뒤 다시 해 주세요. ('+c+')')})});
  if('serviceWorker' in navigator)addEventListener('load',function(){navigator.serviceWorker.register('sw.js').catch(function(){})});
})();
