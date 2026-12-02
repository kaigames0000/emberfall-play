function deliver(value) {
 if(typeof window.emberfallReceiveLegacy==='function')window.emberfallReceiveLegacy(JSON.stringify(value));
}
async function validatedProfile(raw) {
 const model=await import('./model.js?v=158');
 const profile=model.importSave(raw);
 if(!profile)throw new Error('存檔格式無效，請使用遊戲設定匯出的角色備份。');
 for(const hero of Object.values(profile.characters??{})){
  if(!model.isRingHero(hero)&&!model.convertToRing(hero))throw new Error('這位舊角色需要先在原版整理背包並轉入燼脈圖。');
 }
 return profile;
}
async function chooseBackup() {
 const input=document.createElement('input');
 input.type='file';
 input.accept='.json,.gz,.gzip,application/json,application/gzip';
 input.hidden=true;
 document.body.append(input);
 input.addEventListener('change',async()=>{
  try {
   const file=input.files?.[0];
   if(!file)return;
   const {decodeProfileBackup}=await import('./profile-storage.js?v=158');
   deliver(await validatedProfile(await decodeProfileBackup(file)));
  }catch(error){deliver({error:error.message||'無法讀取存檔。'});}
  finally{input.remove();}
 },{once:true});
 input.addEventListener('cancel',()=>input.remove(),{once:true});
 input.click();
}
window.emberfallImportLegacy=async()=>{
 try {
  const {openProfileStore}=await import('./profile-storage.js?v=158');
  const store=await openProfileStore();
  try {
   const profile=await store.load();
   if(Object.keys(profile.characters??{}).length){
    deliver(await validatedProfile(JSON.stringify(profile)));
    return;
   }
  }finally{store.close();}
  await chooseBackup();
 }catch(error){
  deliver({error:error.message||'無法讀取既有存檔。'});
 }
};
