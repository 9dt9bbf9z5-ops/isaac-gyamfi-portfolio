const cfg=window.PORTFOLIO_CONFIG||{};
const configured=cfg.supabaseUrl?.startsWith("https://")&&cfg.supabaseAnonKey&& !cfg.supabaseAnonKey.startsWith("YOUR_");
const client=configured?window.supabase.createClient(cfg.supabaseUrl,cfg.supabaseAnonKey):null;
let artworks=[],category="All";
const $=id=>document.getElementById(id);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
$("year").textContent=new Date().getFullYear();
if(cfg.contactEmail&&cfg.contactEmail.includes("@"))$("contactLink").href="mailto:"+cfg.contactEmail;
function message(s){$("formMessage").textContent=s;}
function render(){
 const list=artworks.filter(a=>category==="All"||a.category===category);
 $("gallery").innerHTML=list.length?list.map(a=>`<article class="card" data-id="${a.id}" tabindex="0"><img loading="lazy" src="${esc(a.image_url)}" alt="${esc(a.title)}"><h3>${esc(a.title)}</h3><p class="meta">${esc(a.category)}${a.year?" · "+esc(a.year):""}</p></article>`).join(""):`<div class="empty"><p class="eyebrow">${category==="All"?"PORTFOLIO":"COLLECTION"} / ${category.toUpperCase()}</p><h3>${category==="All"?"Your next artwork belongs here.":"This collection is waiting to grow."}</h3><p class="muted">New work will appear here as it is published.</p></div>`;
 document.querySelectorAll(".card").forEach(el=>{const open=()=>detail(el.dataset.id);el.onclick=open;el.onkeydown=e=>{if(e.key==="Enter")open();};});
}
function detail(id){const a=artworks.find(x=>x.id===id);if(!a)return;$("detailContent").innerHTML=`<div class="detail-grid"><img src="${esc(a.image_url)}" alt="${esc(a.title)}"><div class="detail-copy"><p class="eyebrow">${esc(a.category)}</p><h2>${esc(a.title)}</h2><p class="meta">${[a.year,a.medium,a.dimensions].filter(Boolean).map(esc).join(" · ")}</p><p>${esc(a.description||"")}</p></div></div>`;$("detailDialog").showModal();}
async function loadArtworks(){
 if(!client){$("gallery").innerHTML=`<div class="empty"><p class="eyebrow">SETUP REQUIRED</p><h3>Your portfolio is ready to connect.</h3><p class="muted">Complete the Supabase setup in README.md to publish and manage work online.</p></div>`;return;}
 const {data,error}=await client.from("artworks").select("*").order("created_at",{ascending:false});
 if(error){$("gallery").innerHTML=`<div class="empty"><h3>We couldn't load the gallery.</h3><p class="muted">${esc(error.message)}</p></div>`;return;}
 artworks=data||[];render();
}
function renderManage(){
 $("manageList").innerHTML=artworks.length?artworks.map(a=>`<div class="manage-row"><img src="${esc(a.image_url)}" alt=""><div><strong>${esc(a.title)}</strong><small>${esc(a.category)}${a.year?" · "+esc(a.year):""}</small></div><button class="delete" data-id="${a.id}">Delete</button></div>`).join(""):`<p class="hint">No published work yet.</p>`;
 document.querySelectorAll(".delete").forEach(b=>b.onclick=()=>removeArtwork(b.dataset.id));
}
async function refreshSession(){
 if(!client){$("setupNotice").classList.remove("hidden");$("loginForm").classList.add("hidden");return;}
 const {data}=await client.auth.getSession();showSession(data.session);
}
function showSession(session){
 $("loginForm").classList.toggle("hidden",!!session);
 $("dashboard").classList.toggle("hidden",!session);
 if(session){$("signedInAs").textContent="Signed in as "+session.user.email;renderManage();}
}
$("adminOpen").onclick=async()=>{$("adminDialog").showModal();await refreshSession();};
$("closeAdmin").onclick=()=>$("adminDialog").close();
$("closeDetail").onclick=()=>$("detailDialog").close();
$("filters").onclick=e=>{const b=e.target.closest("[data-cat]");if(!b)return;category=b.dataset.cat;document.querySelectorAll(".filter").forEach(x=>x.classList.toggle("active",x===b));render();};
$("loginForm").onsubmit=async e=>{e.preventDefault();if(!client)return;const {data,error}=await client.auth.signInWithPassword({email:$("loginEmail").value,password:$("loginPassword").value});if(error){alert(error.message);return;}showSession(data.session);};
$("logout").onclick=async()=>{await client.auth.signOut();showSession(null);};
$("artForm").onsubmit=async e=>{
 e.preventDefault();if(!client)return;
 const btn=$("publishBtn");btn.disabled=true;btn.textContent="Publishing…";message("");
 try{
  const file=$("artImage").files[0];if(!file)throw new Error("Choose an image first.");
  if(!["image/jpeg","image/png","image/webp"].includes(file.type))throw new Error("Use a JPG, PNG or WebP image.");
  if(file.size>12*1024*1024)throw new Error("Please choose an image smaller than 12 MB.");
  const ext=file.name.split(".").pop().toLowerCase();const path=`${crypto.randomUUID()}.${ext}`;
  const upload=await client.storage.from("artworks").upload(path,file,{cacheControl:"3600",upsert:false,contentType:file.type});
  if(upload.error)throw upload.error;
  const {data:urlData}=client.storage.from("artworks").getPublicUrl(path);
  const row={title:$("artTitle").value.trim(),category:$("artCategory").value,year:$("artYear").value?Number($("artYear").value):null,medium:$("artMedium").value.trim(),dimensions:$("artDimensions").value.trim(),description:$("artDescription").value.trim(),image_url:urlData.publicUrl,storage_path:path};
  const result=await client.from("artworks").insert(row).select().single();
  if(result.error){await client.storage.from("artworks").remove([path]);throw result.error;}
  $("artForm").reset();message("Artwork published successfully.");await loadArtworks();renderManage();
 }catch(err){message("Could not publish: "+(err.message||"Please try again."));}
 finally{btn.disabled=false;btn.textContent="Publish artwork";}
};
async function removeArtwork(id){
 if(!confirm("Delete this artwork from your public portfolio?"))return;
 const a=artworks.find(x=>x.id===id);if(!a)return;
 const {error}=await client.from("artworks").delete().eq("id",id);
 if(error){alert(error.message);return;}
 if(a.storage_path)await client.storage.from("artworks").remove([a.storage_path]);
 await loadArtworks();renderManage();
}
loadArtworks();
