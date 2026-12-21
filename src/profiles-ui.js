import {$,element,button,image,note,tabs} from './workshop.js';
import {readSave} from './profiles.js';
import {backupLimit} from './backups.js';
import {balanceText} from './developer.js';

const when=new Intl.DateTimeFormat(undefined,{dateStyle:'medium',timeStyle:'short'});
const sectionIds=['profileTab','saveTab'];
const activeOf=save=>save.profiles.find(p=>p.id===save.active);
const count=save=>save.profiles.length+(save.profiles.length===1?' profile':' profiles');
const money=p=>balanceText(p.progress)+' BC';
const paragraph=text=>element('p','labNote',text);
const label=text=>element('span','labSub',text);
function row(...children){
  const node=element('div','labRow');
  node.append(...children);return node;
}
function download(save){
  const link=element('a');
  const url=URL.createObjectURL(new Blob([JSON.stringify(save)],{type:'application/json'}));
  link.href=url;link.download='BirdFight3Web-'+new Date().toISOString().slice(0,10)+'.json';
  link.click();
  setTimeout(()=>URL.revokeObjectURL(url),30000);
}

export function setupProfiles(store){
  const dialog=$('profiles'),body=$('profileBody'),file=$('saveFile'),opener=$('openProfiles');
  const status=text=>note('profileAlert',text);
  let save,section,subpage=false,busy=false,startupWarning='';
  function brand(){
    $('profileName').textContent=store.active.name;
    opener.title=store.active.name+' · Profiles and Save Tools';
  }
  brand();
  const startup=store.backup('Startup').catch(()=>{
    startupWarning='Startup backup unavailable. Check browser storage before replacing progress.';
  });
  async function run(work){
    if(busy)return;
    busy=true;dialog.setAttribute('aria-busy','true');status('');
    try{await work();}
    catch(e){
      status(e.name==='QuotaExceededError'?'Storage is full. Free space and try again. Your previous save is intact.':
        e.message||'Could not access browser storage.');
    }finally{busy=false;dialog.removeAttribute('aria-busy');}
  }
  function show(...content){
    body.replaceChildren(...content);body.scrollTop=0;
  }
  function title(text,...actions){
    const node=element('div','labTitle');
    node.append(element('h2','',text),...actions);return node;
  }
  function prompt(titleText,detail,action,accept,input=null){
    status('');subpage=true;
    const cancel=button('Cancel',()=>open(section));
    const confirm=button(action,()=>run(accept),true);
    const card=element('div','profilePrompt');
    card.append(title(titleText),paragraph(detail));
    if(input){
      card.append(input);
      input.onkeydown=event=>{
        if(event.key==='Enter'&&!event.isComposing){event.preventDefault();confirm.click();}
      };
    }
    card.append(row(cancel,confirm));show(card);
    (input||cancel).focus();
    input?.select();
  }
  async function edit(action,profile,name){
    const reload=['create','switch'].includes(action)||(['reset','delete'].includes(action)&&profile.id===save.active);
    await store.edit(action,profile?.id,name);
    if(reload){location.reload();return;}
    save=await store.snapshot();brand();renderProfiles();
  }
  function nameEditor(profile){
    const input=element('input');
    input.type='text';input.autocomplete='off';input.maxLength=40;
    input.setAttribute('aria-label','Profile name');
    input.value=profile?.name||'';
    input.placeholder='Profile '+(profile?save.profiles.indexOf(profile)+1:save.profiles.length+1);
    prompt(profile?'Rename profile':'Create profile',
      profile?'Choose a new name for '+profile.name+'. Progress stays with this profile.':
        'Start fresh with shared settings and controls. The game will reload with the new profile.',
      profile?'Save name':'Create and play',()=>edit(profile?'rename':'create',profile,input.value),input);
  }
  function confirmEdit(action,p){
    const verb=action==='delete'?'Delete':'Reset';
    let detail='This removes all progress, coins, unlocks, badges and recent results for '+p.name+'. ';
    if(action==='delete'&&p.id===save.active)detail+='You’ll switch to '+save.profiles.find(o=>o!==p).name+'. ';
    prompt(verb+' '+p.name+'?',detail+'A backup of all profiles will be made first.',verb+' profile',()=>edit(action,p));
  }
  function renderProfiles(){
    subpage=false;
    show(title('Profiles',button('New profile',()=>nameEditor(),true)),
      paragraph('Each profile keeps its own progress and match history. Settings, controls and replay files are shared.'));
    for(const p of save.profiles){
      const active=p.id===save.active;
      const card=element('article','profileCard'+(active?' current':''));
      const info=element('div','profileInfo'),{vault,story,classic}=p.progress;
      const art=element('div','profileArt');
      art.append(image('icons/'+classic.last+'.png'));
      info.append(label(active?'Playing now':'Last played · '+when.format(p.updated)),
        element('h3','',p.name),row(element('strong','',money(p)),element('span','',vault.birds.length+' birds'),
        element('span','',vault.stages.length+' stages'),element('span','',story.cleared.length+'/40 Story')),
        element('small','','Created '+when.format(p.created)));
      const actions=row();
      if(!active)actions.append(button('Switch',()=>run(()=>edit('switch',p)),true));
      const del=button('Delete',()=>confirmEdit('delete',p));
      del.classList.add('profileDanger');del.disabled=save.profiles.length===1;
      if(del.disabled)del.title='Keep at least one profile';
      actions.append(button('Rename',()=>nameEditor(p)),button('Reset',()=>confirmEdit('reset',p)),del);
      card.append(art,info,actions);body.append(card);
    }
  }
  function confirmReplace(action,incoming){
    const p=activeOf(incoming);
    const verb=action==='restore'?'Restore':'Import';
    prompt(verb+' '+count(incoming)+'?',
      'You’ll play as '+p.name+' with '+money(p)+'. This replaces all profiles, progress and settings in this browser. '+
      'A backup will be made first. Replay files stay on this device.',verb+' save',async()=>{
        await store.replace(JSON.stringify(incoming),action);location.reload();
      });
  }
  async function renderTools(){
    subpage=false;
    let copies;
    try{copies=await store.shelf.list();}
    catch{status('Backup storage is unavailable. You can still export your current save.');}
    show(title('Save Tools'),paragraph('Back up all profiles, progress, match history and settings. Replay files and backups stay in this browser.'),
      row(button('Back up now',()=>run(async()=>{
        await store.backup('Manual');await renderTools();status('Backup saved in this browser.');
      }),true),button('Export save',()=>run(async()=>download(await store.snapshot()))),
      button('Import save',()=>file.click())),
      paragraph('Export a web save as a JSON file before clearing browser data or moving to another device.'));
    if(!copies)return;
    body.append(label('Backups  ·  '+copies.length+' / '+backupLimit),
      paragraph('The newest 12 are kept. The game backs up changed saves at startup and before replacing progress.'));
    for(const copy of copies){
      const p=activeOf(copy.save);
      const card=element('article','backupCard'),info=element('div');
      info.append(label(copy.reason),element('b','',when.format(copy.created)),
        element('small','',count(copy.save)+' · '+p.name+' · '+money(p)));
      const del=button('Delete',()=>prompt('Delete backup?',
        'Permanently remove the '+copy.reason.toLowerCase()+' backup from '+when.format(copy.created)+'? Your current game will stay as it is.',
        'Delete backup',async()=>{await store.shelf.remove(copy.id);await renderTools();}));
      del.classList.add('profileDanger');
      card.append(info,row(button('Restore',()=>confirmReplace('restore',copy.save)),
        button('Download',()=>download(copy.save)),del));
      body.append(card);
    }
  }
  function open(id){
    run(async()=>{
      section=id;subpage=false;tabs(sectionIds,id);
      show(paragraph('Reading saves…'));
      await startup;
      if(id==='profileTab'){
        try{save=await store.snapshot();renderProfiles();}
        catch(e){
          show(title('Profiles'),paragraph('Your current save could not be loaded. Open Save Tools to download a previous backup.'));
          throw e;
        }
      }else await renderTools();
      if(startupWarning)status(startupWarning);
    });
  }
  file.onchange=()=>{
    const selected=file.files[0];file.value='';
    if(selected)run(async()=>{
      if(selected.size>16*1024*1024)throw Error('This file is too large for a web save.');
      confirmReplace('import',readSave(await selected.text()));
    });
  };
  opener.onclick=()=>{dialog.showModal();open('profileTab');};
  for(const id of sectionIds)$(id).onclick=()=>open(id);
  $('exitProfiles').onclick=()=>{if(!busy)dialog.close();};
  dialog.addEventListener('cancel',event=>{
    if(busy||subpage)event.preventDefault();
    if(subpage)open(section);
  });
}
