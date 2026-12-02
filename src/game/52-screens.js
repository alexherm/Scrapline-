let NAV=[];
const backEl = () => document.getElementById('vback');
const topEl  = () => document.getElementById('vtop');
function paintNav(){
  const b=backEl(), t=topEl();
  const here=NAV[NAV.length-1]||'home';
  const hide = here==='home' || here==='login';
  if(b && b.classList) b.classList.toggle('on', !hide);
  // the TOP button only shows up on a screen long enough to need it
  if(t && t.classList){
    let tall=false;
    try{ tall = veilEl.scrollHeight > veilEl.clientHeight + 120; }catch(e){}
    t.classList.toggle('on', tall);
  }
}
function goBack(){
  NAV.pop();                               // the screen we are looking at
  const to = NAV.pop() || 'home';          // the one before it
  screen(to);
}
function screen(name){
  if(name==='home' || name==='login') NAV=[name];
  else if(NAV[NAV.length-1]!==name) NAV.push(name);
  screenRaw(name);
  try{ veilEl.scrollTop=0; }catch(e){}
  try{ veilEl.classList.toggle('login', name==='login'); }catch(e){}
  paintNav();
}
function screenRaw(name){
  if(name==='home')
    menu('<h1>SCRAPLINE</h1><p>fight the raiders, clear contracts, climb the levels</p>'+
      '<div class="mrow"><button class="mbtn go" data-start="solo">PLAY SOLO</button></div>'+
      '<div class="mrow"><button class="mbtn" data-go="maps">MAP \u00b7 '+M0.name+'</button>'+
      '<button class="mbtn" data-tv="1">TV MODE \u00b7 '+(TVMODE?'ON':'OFF')+'</button></div>'+
      '<div class="mrow"><button class="mbtn" data-go="garage">GARAGE</button>'+
      '<button class="mbtn" data-go="code" style="font-size:10px">CODE</button>'+
      '<button class="mbtn" data-go="access" style="font-size:10px">ACCESS</button>'+
      '<button class="mbtn" data-go="rescue" style="font-size:10px">GET IT BACK</button>'+
      '<button class="mbtn" data-go="shop">PET SHOP</button>'+
      '<button class="mbtn" data-go="kennel">UPGRADES</button></div>'+
      '<div class="mrow"><button class="mbtn" data-go="priv">PRIVATE GAME</button>'+
      '<button class="mbtn" data-go="pub">PUBLIC GAME</button></div>'+
      '<div class="mrow"><button class="mbtn" data-go="credits" style="font-size:10px">'+
      'CREDITS \u00b7 v'+VERSION+'</button>'+
      '<button class="mbtn" data-logout="1" style="font-size:10px">'+
      esc(USER||'GUEST')+' \u00b7 SIGN OUT</button></div>'+
      '<p style="font-size:9px;color:#4f5a66">'+NOTICE+'</p>'+
      '<p style="font-size:10px;color:#c9a86a">level '+SAVE.level+
      ' &nbsp;\u00b7&nbsp; bank '+SAVE.bank+' scrap &nbsp;\u00b7&nbsp; '+
      'best '+SAVE.best+' &nbsp;\u00b7&nbsp; top level '+SAVE.bestLv+
      ' &nbsp;\u00b7&nbsp; '+SAVE.runs+' runs</p>'+
      '<p style="margin-top:16px;font-size:10px">'+
      '<kbd>WASD</kbd> move &nbsp;\u00b7&nbsp; arrows or mouse to look &nbsp;\u00b7&nbsp; '+
      '<kbd>space</kbd> fire<br><kbd>E</kbd> chest or trader &nbsp;\u00b7&nbsp; '+
      '<kbd>Q</kbd> patch &nbsp;\u00b7&nbsp; <kbd>C</kbd> kit &nbsp;\u00b7&nbsp; '+
      '<kbd>F</kbd> spread the squad &nbsp;\u00b7&nbsp; <kbd>M</kbd> mute'+
      '<br>controller: sticks move and aim, RT fires, A use, B patch, Y kit, X squad'+
      '<br>flying: <kbd>W</kbd> throttle &nbsp;<kbd>A</kbd><kbd>D</kbd> turn &nbsp;'+
      '<kbd>Q</kbd> up &nbsp;<kbd>Z</kbd> down &nbsp;<kbd>F</kbd> bomb &nbsp;'+
      'click to fire &nbsp;<kbd>E</kbd> get out (on the ground)'+
      ' &nbsp;\u00b7&nbsp; <kbd>esc</kbd> pause and quit</p>');
  else if(name==='priv')
    menu('<h1>PRIVATE GAME</h1>'+
      '<p>a code builds an island. share yours and you both get the same one.</p>'+
      '<div class="mrow"><button class="mbtn" data-go="host">CREATE PRIVATE GAME</button>'+
      '<button class="mbtn" data-go="enter">JOIN PRIVATE GAME</button></div>'+
      '<div class="mrow"><button class="mbtn" data-go="home">BACK</button></div>');
  else if(name==='pub')
    menu('<h1>PUBLIC GAME</h1><p>public games show up in the list for anyone</p>'+
      '<div class="mrow"><button class="mbtn" data-go="host">CREATE PUBLIC GAME</button>'+
      '<button class="mbtn" data-go="browse">JOIN PUBLIC GAME</button></div>'+
      '<div class="mrow"><button class="mbtn" data-go="pub2">BACK</button></div>');
  else if(name==='pub2') screen('home');
  else if(name==='login'){
    const u=users(), names=Object.keys(u);
    const last=lsGet('scraplineLast');
    const stay=staysOn();
    const wide = innerWidth > 560;

    // a ring that fills up with how far through the level you are
    const ring=(lv, col)=>{
      const f=Math.max(0.06, Math.min(1, lv/20));
      const r=17, c=2*Math.PI*r;
      return '<svg width="44" height="44" viewBox="0 0 44 44" style="display:block">'+
        '<circle cx="22" cy="22" r="'+r+'" fill="none" stroke="rgba(255,255,255,.10)" '+
          'stroke-width="3.4"/>'+
        '<circle cx="22" cy="22" r="'+r+'" fill="none" stroke="'+col+'" '+
          'stroke-width="3.4" stroke-linecap="round" '+
          'stroke-dasharray="'+(c*f).toFixed(1)+' '+c.toFixed(1)+'" '+
          'transform="rotate(-90 22 22)"/>'+
        '<text x="22" y="26.5" text-anchor="middle" font-size="13" fill="'+col+'" '+
          'style="font-family:inherit">'+lv+'</text></svg>';
    };

    // one row per player: the ring, the name, what they have, and a way in
    const card=(nm, k, isLast, action, sub, col)=>{
      const lv=k?k.level:1;
      return '<div class="slot" style="align-items:center;gap:12px;'+
        (isLast?'border-color:rgba(255,210,63,.45);background:rgba(255,210,63,.055)':'')+
        '"><span style="flex:0 0 auto">'+ring(lv, col)+'</span>'+
        '<span style="flex:1;min-width:0">'+
          '<span style="font-size:16px;letter-spacing:.1em;color:'+col+'">'+nm+'</span>'+
          (isLast?'<span class="gsub" style="color:#c9a86a">last played here</span>':'')+
          '<div class="gsub">'+sub+'</div></span>'+
        action+'</div>';
    };

    const money=n=>n>=1000000 ? (n/1000000).toFixed(n>=10000000?0:1)+'m'
               : n>=1000 ? Math.round(n/1000)+'k' : String(n);

    let list='';
    for(const n2 of names){
      const k=peekSave(n2);
      const isLast = n2===last;
      const sub = k
        ? money(k.bank)+' scrap &nbsp;·&nbsp; '+k.pets+' pets &nbsp;·&nbsp; '+
          k.cars+' vehicles'+(k.runs?' &nbsp;·&nbsp; '+k.runs+' runs':'')
        : 'nothing saved yet';
      list += card(esc(n2), k, isLast,
        '<button class="mbtn'+(isLast?' go':'')+'" data-pick="'+esc(n2)+'" '+
        'style="padding:8px 16px;font-size:11px">PLAY</button>',
        sub, isLast?'#ffd23f':'#efe6d6');
    }
    // whatever you built up before you ever made a player is still here
    const gk=peekSave('guest');
    if(gk && (gk.runs || gk.level>1 || gk.pets>1)){
      list += card('GUEST', gk, false,
        '<button class="mbtn" data-guest="1" style="padding:8px 16px;font-size:11px">'+
        'PLAY</button>',
        money(gk.bank)+' scrap &nbsp;·&nbsp; '+gk.pets+' pets &nbsp;·&nbsp; '+
        gk.cars+' vehicles &nbsp;·&nbsp; no password', '#9fb6c8');
    }
    if(list) list='<div style="margin:18px 0 8px;text-align:left">'+list+'</div>';

    // what is in the game today, rather than a version number nobody reads
    const tile=(big,small)=>
      '<div style="flex:1 1 0;min-width:68px;padding:9px 4px;text-align:center;'+
      'border:1px solid rgba(255,255,255,.09);background:rgba(0,0,0,.22)">'+
      '<div style="font-size:17px;color:#ffd23f;line-height:1.15">'+big+'</div>'+
      '<div style="font-size:8px;letter-spacing:.22em;color:#8a8372;margin-top:3px">'+
      small+'</div></div>';
    const outNow = PETS.filter(petOut).length;
    const strip='<div style="display:flex;gap:6px;margin:14px 0 2px">'+
      tile(VEHICLES.length,'VEHICLES')+
      tile(outNow+'<span style="font-size:10px;color:#8a8372">/'+PETS.length+'</span>','PETS OUT')+
      tile('4','MAPS')+
      tile(Math.max(1,Math.min(90,dropDay())),'DAY')+
      '</div>'+
      '<div style="font-size:9px;color:#6c7a8c;letter-spacing:.06em;margin-bottom:2px">'+
      (petsToCome()
        ? 'a new pet turns up every day · '+petsToCome()+' still to come'
        : 'every pet has come out')+
      ' &nbsp;·&nbsp; '+dayLabel().toLowerCase()+' on the island</div>';

    menu(
      '<div style="margin:2px 0 4px">'+logoMark(wide?64:52, wide)+'</div>'+
      '<div style="font-size:9px;letter-spacing:.3em;color:#6c7a8c;margin-top:8px">'+
        'VERSION '+VERSION+'</div>'+
      (names.length
        ? '<p style="margin-top:12px">pick your player. you stay signed in from now on.</p>'
        : '<p style="margin-top:12px">a fresh copy starts you on '+
          '<b style="color:#ffd23f">level 9</b> with '+
          '<b style="color:#ffd23f">1,200,000 scrap</b>, every vehicle and every pet '+
          'that has come out. nothing to unlock.</p>')+
      list+
      strip+
      (names.length
        ? '<div class="mrow"><button class="mbtn go" data-go="newuser">NEW PLAYER</button>'+
          '<button class="mbtn" data-guest="1" style="font-size:10px">PLAY AS GUEST</button></div>'
        : '<div class="mrow"><button class="mbtn go" data-guest="1" '+
          'style="font-size:16px;padding:13px 30px">PLAY NOW</button></div>'+
          '<div class="mrow"><button class="mbtn" data-go="newuser" style="font-size:10px">'+
          'MAKE A PLAYER WITH A PASSWORD</button></div>')+
      '<div class="mrow"><button class="mbtn" data-stay="1" style="font-size:10px">'+
        'STAY SIGNED IN · '+(stay?'ON':'OFF')+'</button></div>'+
      '<p style="font-size:9px;color:#6c7a8c;line-height:1.9;margin-top:14px">'+
        (stay ? 'the game opens straight into your player. sign out from the menu to '+
                'come back here.'
              : 'you will be asked for your password every time you open the game.')+
        '<br>a player keeps saves apart on a shared computer. it is not real security, '+
        'so use a password you use nowhere else.</p>'+
      '<p style="font-size:9px;color:#4f5a66;margin-top:10px">'+NOTICE+'</p>');
  }
  else if(name==='pass'){
    menu('<h1>'+esc(PENDING)+'</h1><p>password</p>'+
      '<div class="mrow"><input id="pwbox" type="password" autocomplete="off" '+
      'style="font:inherit;font-size:16px;letter-spacing:.2em;text-align:center;'+
      'background:rgba(0,0,0,.4);border:1px solid rgba(255,255,255,.25);'+
      'color:#efe6d6;padding:10px 14px;width:220px"></div>'+
      '<div class="mrow"><button class="mbtn go" data-signin="1">SIGN IN</button>'+
      '<button class="mbtn" data-go="login">BACK</button></div>'+
      '<p id="pwmsg" style="font-size:10px;color:#ff5f6d;min-height:14px"></p>');
    const b=document.getElementById('pwbox');
    if(b){
      if(b.focus) b.focus();
      b.onkeydown=ev2=>{ if(ev2.key==='Enter'){
        const go=veilEl.querySelector('[data-signin]'); if(go) go.click(); } };
    }
  }
  else if(name==='newuser'){
    menu('<h1>NEW PLAYER</h1><p>a name and a password</p>'+
      '<div class="mrow"><input id="nmbox" maxlength="14" autocomplete="off" '+
      'placeholder="NAME" style="font:inherit;font-size:15px;letter-spacing:.14em;'+
      'text-align:center;background:rgba(0,0,0,.4);border:1px solid rgba(255,255,255,.25);'+
      'color:#efe6d6;padding:10px 14px;width:220px"></div>'+
      '<div class="mrow"><input id="pwbox" type="password" autocomplete="off" '+
      'placeholder="PASSWORD" style="font:inherit;font-size:15px;letter-spacing:.14em;'+
      'text-align:center;background:rgba(0,0,0,.4);border:1px solid rgba(255,255,255,.25);'+
      'color:#efe6d6;padding:10px 14px;width:220px"></div>'+
      '<div class="mrow"><button class="mbtn go" data-create="1">CREATE</button>'+
      '<button class="mbtn" data-go="login">BACK</button></div>'+
      '<p id="pwmsg" style="font-size:10px;color:#ff5f6d;min-height:14px"></p>'+
      '<p style="font-size:9px;color:#6c7a8c;line-height:1.8">'+
      'pick something you use nowhere else. this is a game, not a bank.</p>');
    const b=document.getElementById('nmbox'); if(b && b.focus) b.focus();
  }
  else if(name==='credits'){
    menu('<h1>CREDITS</h1>'+
      '<p>'+MARK+'\u2122 &nbsp;\u00b7&nbsp; version '+VERSION+'</p>'+
      '<p style="font-size:10px;color:#9a8f7c">'+NOTICE+'</p>'+
      '<div style="text-align:left;font-size:11px;line-height:2;margin:14px 0;color:#9a8f7c">'+
      '<div style="color:#efe6d6">Everything you can see</div>'+
      'Every model, texture, sound and animation in this game is generated by code '+
      'at the moment it runs. No artwork, audio or model files are used.'+
      '<div style="color:#efe6d6;margin-top:12px">Midtown map data</div>'+
      'Building footprints and roof heights from NYC Open Data, published by the '+
      'New York City Department of Information Technology and Telecommunications. '+
      'Used under the NYC Open Data terms of use. The layout is real: every building '+
      'on that map stands where it stands in Manhattan, at the height it actually is.'+
      '<div style="color:#efe6d6;margin-top:12px">three.js</div>'+
      'Copyright 2010-2021 three.js authors. Used under the MIT licence.<br>'+
      'Permission is hereby granted, free of charge, to any person obtaining a copy of '+
      'this software and associated documentation files (the "Software"), to deal in the '+
      'Software without restriction, including without limitation the rights to use, copy, '+
      'modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, '+
      'and to permit persons to whom the Software is furnished to do so, subject to the '+
      'following conditions: the above copyright notice and this permission notice shall be '+
      'included in all copies or substantial portions of the Software. '+
      'THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND.'+
      '</div>'+
      '<div class="mrow"><button class="mbtn" data-go="home">BACK</button></div>');
  }
  else if(name==='rescue'){
    const bak=readBackup();
    menu('<h1>GET IT BACK</h1>'+
      '<p>signed in as '+esc(USER||'guest')+' &nbsp;\u00b7&nbsp; version '+VERSION+'</p>'+
      '<div class="caps">RIGHT NOW</div>'+
      '<div class="code" style="color:#ffd23f">LEVEL '+(SAVE.level||1)+'</div>'+
      '<p style="font-size:10px">bank '+SAVE.bank+' &nbsp;\u00b7&nbsp; '+
      (SAVE.owned||[]).length+' pets &nbsp;\u00b7&nbsp; '+
      (SAVE.garage||[]).length+' vehicles</p>'+
      (bak
        ? '<div class="caps" style="margin-top:14px">LAST BACKUP</div>'+
          '<div class="code" style="color:#6fd08c">LEVEL '+(bak.level||1)+'</div>'+
          '<p style="font-size:10px">bank '+(bak.bank||0)+' &nbsp;\u00b7&nbsp; '+
          ((bak.owned||[]).length)+' pets &nbsp;\u00b7&nbsp; '+
          ((bak.garage||[]).length)+' vehicles</p>'+
          '<div class="mrow"><button class="mbtn go" data-restore="1">PUT THE BACKUP BACK</button></div>'
        : '<p style="font-size:10px;color:#c9a86a">no backup saved for this player yet</p>')+
      '<div class="mrow"><button class="mbtn" data-giveall="1">'+
      'PUT EVERYTHING BACK</button></div>'+
      '<p style="font-size:9px;color:#6c7a8c">every pet, every vehicle, every '+
      'upgrade, and the scrap to go with it</p>'+
      '<div class="caps" style="margin-top:14px">CARRY IT TO A NEW COPY</div>'+
      '<p style="font-size:9px;color:#6c7a8c">your save lives inside this one file. '+
      'copy this out before you open a newer one, then paste it in there.</p>'+
      '<div class="mrow"><textarea id="svbox" readonly rows="2" '+
      'style="font:inherit;font-size:9px;width:260px;background:rgba(0,0,0,.4);'+
      'border:1px solid rgba(255,255,255,.25);color:#8fd0ff;padding:6px;'+
      'word-break:break-all">'+esc(exportSave())+'</textarea></div>'+
      '<div class="mrow"><button class="mbtn" data-loadsave="1" '+
      'style="font-size:10px">PASTE ONE IN</button></div>'+
      '<p id="svmsg" style="font-size:10px;min-height:14px"></p>'+
      '<div class="caps" style="margin-top:14px">OR JUST SET IT</div>'+
      '<div class="mrow">'+
      [1,5,9,12,15,20].map(n=>'<button class="mbtn" data-setlvl="'+n+'" '+
        'style="padding:6px 12px;font-size:11px">'+n+'</button>').join('')+
      '</div>'+
      '<p style="font-size:9px;color:#6c7a8c">your hull, patches and the crowd on '+
      'the island all follow your level</p>'+
      '<div class="mrow"><button class="mbtn" data-go="home">BACK</button></div>');
  }
  else if(name==='access'){
    let rows='<div style="margin:12px 0;text-align:left">';
    rows+='<div class="slot"><span style="flex:1">GRAPHICS'+
      '<div class="gsub">FULL adds reflections, surface relief and sharper '+
      'shadows. PLAIN is the fastest. Takes effect next time you open the game.</div>'+
      '</span><button class="mbtn" data-gfx="1" style="padding:5px 12px;font-size:10px;'+
      (GFXN()>=2?'color:#ff7a2f;border-color:#ff7a2f':'')+'">'+
      GFX_NAMES[GFXN()]+'</button></div>';
    for(const o of OPTDEF){
      const v=OPT(o.k);
      rows+='<div class="slot"><span style="flex:1">'+o.name+
        '<div class="gsub">'+o.note+'</div></span>'+
        '<button class="mbtn" data-opt="'+o.k+'" style="padding:5px 12px;font-size:10px;'+
        (v?'color:#ff7a2f;border-color:#ff7a2f':'')+'">'+o.vals[v]+'</button></div>';
    }
    rows+='</div>';
    menu('<h1>ACCESS</h1><p>set it up so it works for you</p>'+rows+
      '<div class="mrow"><button class="mbtn" data-go="home">BACK</button></div>');
  }
  else if(name==='code'){
    menu('<h1>CODE</h1><p>if you know one, type it in</p>'+
      '<div class="mrow"><input id="cdbox" autocomplete="off" maxlength="24" '+
      'style="font:inherit;font-size:15px;letter-spacing:.16em;text-align:center;'+
      'text-transform:uppercase;background:rgba(0,0,0,.4);'+
      'border:1px solid rgba(255,255,255,.25);color:#efe6d6;padding:10px 14px;'+
      'width:240px"></div>'+
      '<div class="mrow"><button class="mbtn go" data-redeem="1">USE IT</button>'+
      '<button class="mbtn" data-go="home">BACK</button></div>'+
      '<p id="cdmsg" style="font-size:11px;min-height:16px"></p>');
    const b=document.getElementById('cdbox');
    if(b){
      if(b.focus) b.focus();
      b.onkeydown=ev3=>{ if(ev3.key==='Enter'){
        const go=veilEl.querySelector('[data-redeem]'); if(go) go.click(); } };
    }
  }
  else if(name==='garage'){
    const own=new Set(SAVE.garage||[]);
    const out=new Set(parkedIds());
    let rows='<div style="margin:12px 0;text-align:left">';
    for(const cls of VCLASSES){
      const list=VEHICLES.filter(v=>VCLASS(v)===cls);
      const mine=list.filter(v=>own.has(v.id)).length;
      rows+='<div class="caps" style="margin:14px 0 4px">'+cls+
            ' &nbsp;'+mine+'/'+list.length+'</div>';
      for(const v of list){
        const have=own.has(v.id), here=out.has(v.id), active=SAVE.car===v.id;
        rows+='<div class="slot"><span style="flex:1">'+
          '<span style="color:'+(active?'#ffd23f':(have?'#efe6d6':'#7f8d9c'))+'">'+v.name+'</span>'+
          '<div class="gsub">'+v.note+'</div>'+
          '<div class="gsub">top '+v.top+' m/s &nbsp;\u00b7&nbsp; '+v.hp+' panel &nbsp;\u00b7&nbsp; '+
          (v.mass>1.4?'heavy':v.mass<.9?'light':'medium')+
          (v.bombs?' &nbsp;\u00b7&nbsp; '+v.bombs+' bombs':'')+'</div></span>'+
          (have
            ? (here ? '<span class="gsub" style="color:#ffd23f">OUT FRONT</span>'
                    : '<button class="mbtn" data-drive="'+v.id+'" '+
                      'style="padding:5px 11px;font-size:10px">BRING OUT</button>')
            : '<button class="mbtn" data-buycar="'+v.id+'" style="padding:5px 11px;font-size:10px"'+
              (SAVE.bank>=v.cost?'':' disabled') + '>'+v.cost+'</button>')+
          '</div>';
      }
    }
    rows+='</div>';
    const allout=!!(SAVE.opts&&SAVE.opts.allout);
    menu('<h1>GARAGE</h1>'+
      '<p>all '+VEHICLES.length+' of them are yours. '+
      (allout
        ? 'every single one is parked at your house right now.'
        : 'the '+PARK_CAP()+' you drove last are parked at your house, and BRING OUT '+
          'swaps any other one in.')+'</p>'+
      '<div class="mrow"><button class="mbtn'+(allout?' go':'')+'" data-allout="1">'+
      'PARK EVERYTHING \u00b7 '+(allout?'ON':'OFF')+'</button></div>'+
      '<p style="font-size:9px;color:#6c7a8c">with this on, all '+VEHICLES.length+
      ' turn up outside at once. it looks brilliant and it may run slow.</p>'+
      '<div class="caps">BANKED SCRAP</div>'+
      '<div class="code" style="color:#ffd23f">'+SAVE.bank+'</div>'+
      '<div class="caps">YOURS</div>'+
      '<div class="code">'+(SAVE.garage||[]).length+' / '+VEHICLES.length+'</div>'+
      rows+
      '<p style="font-size:10px">wreck it and it is back, repaired, on your next drop</p>'+
      '<div class="mrow"><button class="mbtn" data-go="home">BACK</button></div>');
  }
  else if(name==='maps'){
    let rows='<div style="margin:14px 0;text-align:left">';
    for(const id of ['island','grid','depot','nyc']){
      const m=MAPS[id], on=MAP===id;
      rows+='<div class="slot"><span style="flex:1">'+
        '<span style="color:'+(on?'#ff7a2f':'#efe6d6')+'">'+m.name+'</span>'+
        '<div class="gsub">'+m.sub+'</div></span>'+
        (on?'<span class="gsub" style="color:#ff7a2f">HERE NOW</span>'
           :'<button class="mbtn" data-map="'+id+'" style="padding:5px 11px;font-size:10px">GO</button>')+
        '</div>';
    }
    rows+='</div>';
    menu('<h1>MAPS</h1><p>each one builds fresh. your bank and your pets come with you.</p>'+
      rows+'<div class="mrow"><button class="mbtn" data-go="home">BACK</button></div>');
  }
  else if(name==='shop'){ shopScreen(); }
  else if(name==='kennel'){
    let rows='<div style="margin:14px 0;text-align:left">';
    for(const u of KENNEL){
      const own = u.id==='pets' ? SAVE.pets-1 : SAVE[u.id];
      const maxed = own>=u.max, c=kenCost(u), can=!maxed && SAVE.bank>=c;
      rows+='<div class="slot"><span style="flex:1">'+
        '<span style="color:'+(maxed?'#6fd08c':'#efe6d6')+'">'+u.name+
        ' <span class="gsub">'+own+'/'+u.max+'</span></span>'+
        '<div class="gsub">'+u.note+'</div></span>'+
        (maxed ? '<span class="gsub" style="color:#6fd08c">MAXED</span>'
               : '<button class="mbtn" data-buy="'+u.id+'"'+(can?'':' disabled')+
                 ' style="padding:5px 11px;font-size:10px;'+
                 (can?'':'opacity:.35;')+'">'+c+'</button>')+
        '</div>';
    }
    rows+='</div>';
    menu('<h1>KENNEL</h1><div class="caps">BANKED SCRAP</div>'+
      '<div class="code" style="color:#c9a86a">'+SAVE.bank+'</div>'+
      '<p>what you carry out of a run buys what you take into the next one</p>'+
      rows+
      '<div class="mrow"><button class="mbtn" data-go="home">BACK</button>'+
      '<button class="mbtn" data-reset="1" style="font-size:10px">START OVER</button></div>');
  }
  else if(name==='enter'){
    menu('<h1>JOIN PRIVATE</h1><p>type the five character code</p>'+
      '<input id="codeIn" maxlength="5" placeholder="-----" autocomplete="off">'+
      '<div id="jerr" class="caps" style="color:#ff5f6d;margin-top:8px;min-height:12px"></div>'+
      '<div class="mrow"><button class="mbtn go" data-join="1">JOIN</button>'+
      '<button class="mbtn" data-go="priv">BACK</button></div>');
    const el=document.getElementById('codeIn'); if(el) el.focus();
  }
  else if(name==='browse'){
    let rows='<div class="glist">';
    for(const g of pubGames())
      rows+='<div class="grow" data-code="'+g.code+'">'+
        '<span class="gname">'+g.name+'</span>'+
        '<span class="gsub">'+g.players+'/4</span>'+
        '<span class="gsub">'+g.ping+'ms</span>'+
        '<span class="gsub" style="color:#ffd23f">'+g.code+'</span></div>';
    menu('<h1>PUBLIC GAMES</h1><p>pick one to drop into its island</p>'+rows+'</div>'+
      '<div class="mrow"><button class="mbtn" data-go="pub">BACK</button></div>');
  }
  else if(name==='host'){
    let slots='<div style="margin:14px 0;text-align:left">'+
      '<div class="caps" style="margin-bottom:6px">SQUAD</div>'+
      '<div class="slot"><span class="dot" style="background:#ff7a2f"></span>YOU'+
      '<span class="gsub" style="margin-left:auto">host</span></div>';
    for(const n of MATE_NAMES)
      slots+='<div class="slot"><span class="dot" style="background:#7fb6d8"></span>'+n+
        '<span class="gsub" style="margin-left:auto">ready</span></div>';
    slots+='</div>';
    menu('<h1>YOUR LOBBY</h1><div class="caps">GAME CODE</div>'+
      '<div class="code">'+GAMECODE+'</div>'+
      '<p style="margin-top:2px">give that code to a friend and they get this exact island</p>'+
      slots+
      '<div class="mrow"><button class="mbtn go" data-start="squad">DROP IN</button>'+
      '<button class="mbtn" data-go="home">BACK</button></div>');
  }
}