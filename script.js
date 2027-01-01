const app = document.querySelector('#app');
const userBox = document.querySelector('#user');
const topLogin = document.querySelector('#top-login');

const SUPABASE_URL = 'https://caintdyewpyvarjtumzf.supabase.co';
const SUPABASE_KEY = 'sb_publishable_pgiyhRwCTbboJpBYfpRZpg_bDA6cpHQ';
const db = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
window.bloxuraSupabase = db;

const games = [
  ['Natural Disaster Survival', '#6598bd'],
  ['Work at a Pizza Place', '#d99b43'],
  ['Speed Run', '#6c9d70'],
  ['Build a Boat', '#4b9eb5'],
  ['Tower of Hell', '#bd6868'],
  ['Classic Obby', '#8d79ad']
];

let me = null;
let authReady = false;
const pageHost = () => document.querySelector('#page-content') || app;

async function run(query) {
  const {data,error} = await query;
  if (error) throw new Error(error.message);
  return data;
}

function escapeHTML(value) {
  return String(value ?? '').replace(/[&<>"']/g, c => ({
    '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'
  })[c]);
}

function toAuthEmail(nick) {
  return nick.toLowerCase() + '@accounts.better18.invalid';
}

async function loadMe(session = null) {
  if (!session) {
    const result = await run(db.auth.getSession());
    session = result.session;
  }

  if (!session) {
    me = null;
    window.bloxuraCurrentUser = null;
    return;
  }

  const profile = await run(
    db.from('profiles').select('*').eq('id',session.user.id).single()
  );

  me = {
    id:profile.id,
    nick:profile.nick,
    colors:{head:profile.head,torso:profile.torso,legs:profile.legs},
    avatarConfig:profile.avatar_config || {},
    birthday:profile.birthday || null,
    gender:profile.gender || null
  };

  window.bloxuraCurrentUser = me;
}

const AVATAR_PRESETS = {
  noob:{
    name:'Classic Noob',
    head:'#F5D328',
    torso:'#1769AA',
    legs:'#278447',
    hair:'',
    hat:'',
    mask:'',
    shirt:'Classic Blue Shirt',
    pants:'Classic Green Pants'
  },
  bacon:{
    name:'Bacon',
    head:'#F2C9A5',
    torso:'#1769AA',
    legs:'#254B2B',
    hair:'Pal Hair',
    hat:'',
    mask:'',
    shirt:'Blue Motorcycle Shirt',
    pants:'Dark Green Jeans'
  },
  classic2016:{
    name:'2016 Classic',
    head:'#F2C9A5',
    torso:'#222222',
    legs:'#171717',
    hair:'Black Shaggy',
    hat:'Green Paper Crown',
    mask:'Face Mask',
    shirt:'Classic Hoodie',
    pants:'Black Jeans'
  }
};

const DEFAULT_AVATAR = {...AVATAR_PRESETS.classic2016};

const avatar = (colors, config={}) => {
  const c={
    ...DEFAULT_AVATAR,
    ...(config||{}),
    ...(colors||{})
  };

  return `<div class="avatar avatar-classic">
    <div class="avatar-hat">${escapeHTML(c.hat||'')}</div>
    <div class="avatar-hair">${escapeHTML(c.hair||'')}</div>
    <div class="head" style="background:${escapeHTML(c.head||'#F2C9A5')}">
      <span class="avatar-eyes">• •</span>
      <span class="avatar-mouth">⌣</span>
    </div>
    <div class="torso" style="background:${escapeHTML(c.torso||'#222')}"></div>
    <div class="legs" style="background:${escapeHTML(c.legs||'#171717')}"></div>
    ${c.mask ? '<div class="avatar-mask">▰</div>' : ''}
  </div>`;
};

function authenticatedShell() {
  app.innerHTML =
    '<div id="sidebar-backdrop" hidden style="position:fixed;inset:58px 0 0;background:#0006;z-index:1000"></div>' +
    '<aside id="classic-sidebar" style="position:fixed;top:58px;bottom:0;left:0;z-index:1001;width:285px;max-width:85vw;overflow-y:auto;padding:16px;background:#f7f7f7;border-right:1px solid #bbb;box-shadow:3px 0 12px #0002;transform:translateX(-105%);transition:transform .2s ease">' +
      '<div style="display:flex;justify-content:space-between;padding-bottom:13px;border-bottom:1px solid #ddd"><b style="font-size:13px;color:#777">BLOXURA MENU</b><button id="sidebar-close">×</button></div>' +
      '<nav style="display:grid;gap:4px;margin:12px 0 20px">' +
        '<a href="#home" class="drawer-link">Home</a>' +
        '<a href="#games" class="drawer-link">Games</a>' +
        '<a href="#catalog" class="drawer-link">Catalog</a>' +
        '<a href="#avatar" class="drawer-link">Avatar</a>' +
        '<a href="#friends" class="drawer-link">Friends</a>' +
      '</nav>' +
    '</aside>' +
    '<div class="site-layout" style="display:grid;grid-template-columns:minmax(0,1fr) 160px;gap:18px;width:min(1400px,97%);margin:16px auto;align-items:start">' +
      '<section id="page-content" style="min-width:0"></section>' +
      '<aside class="ad-column"><div class="ad-panel"><small class="ad-label">ADVERTISEMENT</small><div class="ad-space">Your ad here</div></div></aside>' +
    '</div>';

  document.querySelectorAll('.topbar #sidebar-toggle').forEach(b => b.remove());

  const toggle = document.createElement('button');
  toggle.id = 'sidebar-toggle';
  toggle.type = 'button';
  toggle.setAttribute('aria-label','Open side menu');
  toggle.setAttribute('aria-expanded','false');
  toggle.textContent = '☰';

  const topbar = document.querySelector('.topbar');
  const brand = topbar?.querySelector('.brand');

  if (topbar && brand) {
    topbar.insertBefore(toggle,brand);
  }

  const drawer = app.querySelector('#classic-sidebar');
  const backdrop = app.querySelector('#sidebar-backdrop');

  const close = () => {
    drawer.style.transform = 'translateX(-105%)';
    backdrop.hidden = true;
    toggle.setAttribute('aria-expanded','false');
  };

  toggle.onclick = () => {
    const open = toggle.getAttribute('aria-expanded') === 'true';

    if (open) {
      close();
    } else {
      drawer.style.transform = 'translateX(0)';
      backdrop.hidden = false;
      toggle.setAttribute('aria-expanded','true');
    }
  };

  app.querySelector('#sidebar-close').onclick = close;
  backdrop.onclick = close;

  drawer.querySelectorAll('a').forEach(a => {
    a.addEventListener('click',close);
  });

  document.onkeydown = e => {
    if (e.key === 'Escape') close();
  };

  if (!document.querySelector('#bloxura-shell-responsive')) {
    const style = document.createElement('style');
    style.id = 'bloxura-shell-responsive';

    style.textContent =
      '@media(max-width:760px){.site-layout{grid-template-columns:1fr!important;width:96%!important}.site-layout>.ad-column{display:block!important}.ad-panel{min-height:150px!important}.ad-space{min-height:120px!important}}@media(min-width:761px){.ad-column,.ad-panel{width:160px!important;min-width:0!important;box-sizing:border-box}.ad-panel{padding:6px!important}.ad-space{width:100%!important;height:600px!important;min-height:600px!important}}';

    document.head.appendChild(style);
  }
}

const pages = {
  async avatar() {
    const host=pageHost();
    let config={...DEFAULT_AVATAR,...(me.avatarConfig||{})};

    const items=[
      ['Hair','Black Shaggy','hair'],
      ['Hair','Pal Hair','hair'],
      ['Hair','Brown Spiky Hair','hair'],
      ['Hats','Green Paper Crown','hat'],
      ['Hats','Classic Red Cap','hat'],
      ['Hats','None','hat'],
      ['Masks','Face Mask','mask'],
      ['Masks','None','mask'],
      ['Shirts','Classic Hoodie','shirt'],
      ['Shirts','Blue Motorcycle Shirt','shirt'],
      ['Shirts','Red Graphic Tee','shirt'],
      ['Shirts','White Hoodie','shirt'],
      ['Pants','Black Jeans','pants'],
      ['Pants','Dark Green Jeans','pants'],
      ['Pants','Blue Classic Pants','pants'],
      ['Accessories','Frost Guard','accessory'],
      ['Accessories','Classic Headphones','accessory'],
      ['Accessories','Square Shades','accessory']
    ];

    const categories=[
      'All','Hair','Hats','Masks','Shirts','Pants','Accessories'
    ];

    host.innerHTML=`<style>
      .avatar-editor{font-family:Arial;color:#333}
      .avatar-editor *{box-sizing:border-box}
      .ae-title{font-size:25px;font-weight:400;border-bottom:1px solid #ccc;padding-bottom:10px}
      .ae-layout{display:grid;grid-template-columns:280px 1fr;gap:14px}
      .ae-box{background:#fff;border:1px solid #c8c8c8;padding:13px;margin-bottom:13px}
      .ae-preview{height:320px;background:linear-gradient(#e8f1f8,#fff);display:flex;align-items:center;justify-content:center}
      .avatar-classic{position:relative;width:140px;height:250px;display:flex;align-items:center;flex-direction:column;padding-top:30px}
      .avatar-classic .head{position:relative;width:72px;height:68px;border:2px solid #777;border-radius:3px;display:flex;justify-content:center;align-items:center;color:#222}
      .avatar-eyes{font-size:21px;letter-spacing:8px;margin-left:8px}
      .avatar-mouth{position:absolute;top:37px;font-size:18px}
      .avatar-classic .torso{width:92px;height:82px;border:2px solid #777;margin-top:4px}
      .avatar-classic .legs{width:92px;height:58px;border:2px solid #777;margin-top:3px}
      .avatar-hat,.avatar-hair{position:absolute;top:0;z-index:2;font-size:11px;font-weight:bold;color:#287a36;text-align:center}
      .avatar-hair{top:12px;color:#49301f}
      .avatar-mask{position:absolute;top:63px;z-index:4;background:#333;color:#fff;font-size:8px;padding:3px 8px}
      .ae-tabs{display:flex;gap:5px;flex-wrap:wrap;margin:10px 0}
      .ae-tabs button,.ae-item,.ae-preset{border:1px solid #aaa;background:#f4f4f4;padding:8px;cursor:pointer}
      .ae-tabs button.active{background:#dceeff;border-color:#3986c5}
      .ae-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px}
      .ae-item{text-align:left;min-height:60px}
      .ae-item b{display:block;font-size:12px}
      .ae-item small{color:#777}
      .ae-presets{display:flex;gap:7px;flex-wrap:wrap}
      .ae-save{background:#1683c7;color:#fff;border:0;padding:10px 16px;font-weight:bold;cursor:pointer}
      @media(max-width:650px){
        .ae-layout{grid-template-columns:1fr}
        .ae-grid{grid-template-columns:repeat(2,minmax(0,1fr))}
      }
    </style>

    <div class="avatar-editor">
      <h1 class="ae-title">Avatar Editor</h1>
      <div class="ae-layout">
        <div>
          <section class="ae-box">
            <b>Preview</b>
            <div class="ae-preview" id="ae-preview">
              ${avatar(me.colors,config)}
            </div>
            <p><b id="ae-name">${escapeHTML(config.name||'Custom Avatar')}</b></p>
            <button class="ae-save" id="ae-save">Save Avatar</button>
            <p id="ae-status" aria-live="polite"></p>
          </section>

          <section class="ae-box">
            <b>Classic outfits</b>
            <div class="ae-presets" style="margin-top:9px">
              <button class="ae-preset" data-preset="noob">Classic Noob</button>
              <button class="ae-preset" data-preset="bacon">Bacon</button>
              <button class="ae-preset" data-preset="classic2016">2016 Classic</button>
            </div>
          </section>
        </div>

        <section class="ae-box">
          <b>Marketplace</b>
          <div class="ae-tabs" id="ae-tabs">
            ${categories.map(c=>`<button data-cat="${c}" class="${c==='All'?'active':''}">${c}</button>`).join('')}
          </div>
          <div class="ae-grid" id="ae-grid"></div>
        </section>
      </div>
    </div>`;

    let category='All';

    const preview=()=>{
      host.querySelector('#ae-preview').innerHTML=avatar(me.colors,config);
      host.querySelector('#ae-name').textContent=config.name||'Custom Avatar';
    };

    const renderItems=()=>{
      host.querySelector('#ae-grid').innerHTML=items
        .filter(i=>category==='All'||i[0]===category)
        .map(i=>`
          <button class="ae-item" data-key="${i[2]}" data-name="${escapeHTML(i[1])}">
            <b>${escapeHTML(i[1])}</b>
            <small>${i[0]}</small>
          </button>
        `).join('');
    };

    renderItems();

    host.querySelector('#ae-tabs').onclick=e=>{
      const b=e.target.closest('[data-cat]');
      if(!b)return;

      category=b.dataset.cat;

      host.querySelectorAll('#ae-tabs button').forEach(x=>{
        x.classList.toggle('active',x===b);
      });

      renderItems();
    };

    host.querySelector('#ae-grid').onclick=e=>{
      const b=e.target.closest('[data-key]');
      if(!b)return;

      config[b.dataset.key]=b.dataset.name==='None'?'':b.dataset.name;
      config.name='Custom Avatar';
      preview();
    };

    host.querySelector('.ae-presets').onclick=e=>{
      const b=e.target.closest('[data-preset]');
      if(!b)return;

      config={...AVATAR_PRESETS[b.dataset.preset]};
      preview();
    };

    host.querySelector('#ae-save').onclick=async()=>{
      const status=host.querySelector('#ae-status');
      status.textContent='Saving...';

      try {
        await run(
          db.from('profiles')
            .update({avatar_config:config})
            .eq('id',me.id)
        );

        me.avatarConfig={...config};
        status.textContent='Avatar saved!';
      } catch(err) {
        status.textContent='Could not save: '+err.message;
      }
    };
  },

  async home() {
      // [placeId, nazwa, opis]
      const HOME_FEATURED = [
        [189707, 'Natural Disaster Survival', 'Survive the disasters.'],
        [192800, 'Work at a Pizza Place', 'Cook, deliver and earn.'],
        [183364845, 'Speed Run 4', 'Race through the levels.']
      ];
      const HOME_RECOMMENDED = [
        [537413528, 'Build A Boat For Treasure', 'Build a boat and set sail.'],
        [1962086868, 'Tower of Hell', 'Climb without checkpoints.'],
        [142823291, 'Murder Mystery 2', 'Find the murderer.']
      ];

      function homeGames(list) {
        return `<div class="hm-games">${list.map(([id, name, text]) => `
          <a class="hm-game" href="https://www.roblox.com/games/${id}" target="_blank" rel="noopener noreferrer">
            <div class="hm-thumb">
              <span>${escapeHTML(name)}</span>
              <img src="img/games/${id}.png" alt="" onerror="this.remove()">
            </div>
            <b>${escapeHTML(name)}</b>
          </a>`).join('')}</div>`;
      }

      const homeBox = (title, body, link = '') => `
        <section class="hm-section">
          <div class="hm-head"><h2>${title}</h2>${link}</div>
          <div class="hm-body">${body}</div>
        </section>`;

      const host = pageHost();
      let friends = [];
      let failed = false;
      host.innerHTML = '<p>Loading...</p>';

      try {
        const rows = await run(
          db.from('friend_requests').select('sender_id,receiver_id')
            .eq('status', 'accepted')
            .or(`sender_id.eq.${me.id},receiver_id.eq.${me.id}`)
        );
        const ids = [...new Set(rows.map(r =>
          r.sender_id === me.id ? r.receiver_id : r.sender_id
        ))];
        if (ids.length) {
          friends = await run(
            db.from('profiles')
              .select('id,nick,head,torso,legs,avatar_config')
              .in('id', ids)
          );
        }
      } catch (e) {
        failed = true;
        console.error('Could not load friends:', e);
      }

      // użytkownik mógł się w międzyczasie wylogować albo zmienić stronę
      if (!me || !host.isConnected) return;

      const profileLink = nick => `#profile/${encodeURIComponent(nick)}`;

      const friendsHTML = failed
        ? '<p class="hm-empty">Could not load friends. Please refresh.</p>'
        : friends.length
          ? `<div class="hm-friends">${friends.map(p => `
              <a href="${profileLink(p.nick)}">
                <div class="hm-face">${avatar(
                  { head: p.head, torso: p.torso, legs: p.legs },
                  p.avatar_config || {}
                )}</div>
                <span>${escapeHTML(p.nick)}</span>
              </a>`).join('')}</div>`
          : '<p class="hm-empty">No friends yet. <a href="#friends">Add some friends!</a></p>';

      host.innerHTML = `
        <style>
          .hm{font-family:"Source Sans Pro",Arial,sans-serif;color:#191919}
          .hm *{box-sizing:border-box}
          .hm a{color:#00a2ff;text-decoration:none}
          .hm-hello{display:flex;align-items:center;gap:18px;margin-bottom:18px}
          .hm-hello h1{margin:0 0 4px;font-size:30px;font-weight:300}

          /* mini avatar */
          .hm-face{flex:none;width:70px;height:70px;margin:0 auto;border-radius:50%;background:#fff;border:1px solid #c3c3c3;overflow:hidden;display:flex;justify-content:center}
          .hm-face .avatar{position:relative;display:flex;flex-direction:column;align-items:center;width:70px;height:auto;margin:0;padding:12px 0 0}
          .hm-face .head{position:relative;width:32px;height:30px;border:1px solid #777;border-radius:4px;display:flex;align-items:center;justify-content:center;color:#222}
          .hm-face .torso{flex:none;width:46px;height:36px;border:1px solid #777;margin-top:2px}
          .hm-face .legs,.hm-face .avatar-hat,.hm-face .avatar-hair,.hm-face .avatar-mask{display:none}
          .hm-face .avatar-eyes{font-size:10px;letter-spacing:3px;margin:-5px 0 0 3px}
          .hm-face .avatar-mouth{position:absolute;top:14px;font-size:10px}
      .hm-face .head,.hm-face .torso{left:auto!important;right:auto!important;top:auto!important;transform:none!important;margin-left:0!important;margin-right:0!important}
          .hm-hello .hm-face{margin:0;width:100px;height:100px}
          .hm-hello .hm-face .avatar{zoom:1.4}

          .hm-section{margin-bottom:18px}
          .hm-head{display:flex;justify-content:space-between;align-items:center;margin-bottom:6px}
          .hm-head h2{margin:0;font-size:20px;font-weight:300}
          .hm-head a{background:#00a2ff;color:#fff;font-size:12px;padding:4px 10px;border-radius:3px}
          .hm-body{background:#fff;border:1px solid #d6d6d6;padding:12px}
          .hm-friends{display:flex;gap:14px;overflow-x:auto}
          .hm-friends a{flex:0 0 74px;text-align:center;font-size:12px;color:#191919}
          .hm-friends span{display:block;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
          .hm-games{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:12px}
          .hm-game{display:block;min-width:0}
          .hm .hm-game b{display:block;color:#191919;font-size:13px;margin-top:5px}
          .hm-game small{display:block;color:#757575;font-size:11px}
          .hm-thumb{position:relative;aspect-ratio:1;background:#e3e3e3;display:flex;align-items:center;justify-content:center;text-align:center;color:#757575;font-size:12px;padding:8px}
          .hm-thumb img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
          .hm-empty{margin:0;color:#757575;font-size:13px}
          .hm-shortcuts{display:flex;flex-wrap:wrap;gap:8px}
          .hm .hm-shortcuts a{border:1px solid #b8b8b8;background:#fff;color:#191919;padding:7px 14px;border-radius:3px;font-size:13px}
        </style>

        <div class="hm">
          <div class="hm-hello">
            <div class="hm-face">${avatar(me.colors, me.avatarConfig)}</div>
            <div>
              <h1>Hello, ${escapeHTML(me.nick)}!</h1>
              <a href="${profileLink(me.nick)}">View My Profile</a>
            </div>
          </div>

          ${homeBox(
            failed ? 'Friends' : `Friends (${friends.length})`,
            friendsHTML,
            '<a href="#friends">See All</a>'
          )}
          ${homeBox('Featured Games', homeGames(HOME_FEATURED))}
          ${homeBox('Recommended Games', homeGames(HOME_RECOMMENDED))}
          ${homeBox('My Feed', '<p class="hm-empty">No activity yet.</p>')}

          <div class="hm-shortcuts">
            <a href="#avatar">Edit Avatar</a>
            <a href="#catalog">Catalog</a>
            <a href="#friends">Friends</a>
          </div>
        </div>`;
  },

  async friends() {
    const host = pageHost();
    host.innerHTML = '<div class="box"><h1>Friends</h1>Loading...</div>';

    try {
      const requests = await run(
        db.from('friend_requests').select('*')
          .or(`sender_id.eq.${me.id},receiver_id.eq.${me.id}`)
          .order('created_at',{ascending:false})
      );

      const ids = [...new Set(requests.flatMap(r => [
        r.sender_id,
        r.receiver_id
      ]))].filter(id => id !== me.id);

      const people = ids.length
        ? await run(db.from('profiles').select('id,nick').in('id',ids))
        : [];

      const getNick = id => escapeHTML(
        people.find(p => p.id === id)?.nick || 'Unknown player'
      );

      const incoming = requests.filter(r =>
        r.receiver_id === me.id && r.status === 'pending'
      );

      const sent = requests.filter(r =>
        r.sender_id === me.id && r.status === 'pending'
      );

      const accepted = requests.filter(r => r.status === 'accepted');

      const rows = (items,fn) =>
        items.map(fn).join('') || '<p style="color:#888">Nothing here.</p>';

      host.innerHTML = `
        <div class="box">
          <h1>Friends</h1>
          <form id="add-friend" style="display:flex;gap:8px;flex-wrap:wrap">
            <input name="nick" placeholder="Player username" required>
            <button type="submit">Add Friend</button>
          </form>
          <p id="friend-error" style="color:#b33"></p>
        </div>

        <div class="box">
          <h2>Incoming Requests</h2>
          ${rows(incoming,r => `
            <p>
              <b>${getNick(r.sender_id)}</b>
              <button data-act="accept" data-id="${r.id}">Accept</button>
              <button data-act="reject" data-id="${r.id}">Reject</button>
            </p>
          `)}
        </div>

        <div class="box">
          <h2>Your Friends</h2>
          ${rows(accepted,r => {
            const id = r.sender_id === me.id
              ? r.receiver_id
              : r.sender_id;

            const person = people.find(p => p.id === id);

            return `
              <p>
                <b>
                  <a href="#profile/${encodeURIComponent(person?.nick || '')}">
                    ${getNick(id)}
                  </a>
                </b>
              </p>
            `;
          })}
        </div>

        <div class="box">
          <h2>Sent Requests</h2>
          ${rows(sent,r => `
            <p>
              <b>${getNick(r.receiver_id)}</b>
              <button data-act="cancel" data-id="${r.id}">Cancel</button>
            </p>
          `)}
        </div>
      `;

      async function act(action,id) {
        const errorBox = host.querySelector('#friend-error');

        try {
          if (action === 'send') {
            const nick = id.toLowerCase();

            const other = await run(
              db.from('profiles')
                .select('id')
                .eq('nick',nick)
                .maybeSingle()
            );

            if (!other) throw new Error('Player not found.');
            if (other.id === me.id) {
              throw new Error('You cannot add yourself.');
            }

            const existing = await run(
              db.from('friend_requests')
                .select('id,status')
                .or(
                  `and(sender_id.eq.${me.id},receiver_id.eq.${other.id}),and(sender_id.eq.${other.id},receiver_id.eq.${me.id})`
                )
            );

            if (existing.length) {
              throw new Error('Request or friendship already exists.');
            }

            await run(db.from('friend_requests').insert({
              sender_id:me.id,
              receiver_id:other.id,
              status:'pending'
            }));
          }

          if (action === 'accept' || action === 'reject') {
            await run(
              db.from('friend_requests')
                .update({
                  status:action === 'accept' ? 'accepted' : 'rejected'
                })
                .eq('id',id)
                .eq('receiver_id',me.id)
                .eq('status','pending')
            );
          }

          if (action === 'cancel') {
            await run(
              db.from('friend_requests')
                .delete()
                .eq('id',id)
                .eq('sender_id',me.id)
                .eq('status','pending')
            );
          }

          await pages.friends();
        } catch(e) {
          errorBox.textContent = e.message;
        }
      }

      host.querySelector('#add-friend').onsubmit = e => {
        e.preventDefault();
        act('send',e.target.nick.value.trim());
      };

      host.querySelectorAll('[data-act]').forEach(button => {
        button.onclick = () => act(
          button.dataset.act,
          button.dataset.id
        );
      });

    } catch(e) {
      host.innerHTML = `
        <div class="box">
          <h1>Friends</h1>
          <p>${escapeHTML(e.message)}</p>
        </div>
      `;
    }
  }
};

/* PROFILE PAGE */
async function profilePage(nick) {
  const host = pageHost();
  host.innerHTML = '<div class="box">Loading profile...</div>';

  try {
    const profile = await run(
      db.from('profiles')
        .select('*')
        .eq('nick',nick)
        .maybeSingle()
    );

    if (!profile) throw new Error('Player not found.');

    const isMe = profile.id === me.id;

    const relationRows = await run(
      db.from('friend_requests')
        .select('*')
        .or(
          `and(sender_id.eq.${me.id},receiver_id.eq.${profile.id}),and(sender_id.eq.${profile.id},receiver_id.eq.${me.id})`
        )
    );

    const relation = relationRows[0];

    const profileRequests = await run(
      db.from('friend_requests')
        .select('sender_id,receiver_id')
        .eq('status','accepted')
        .or(`sender_id.eq.${profile.id},receiver_id.eq.${profile.id}`)
    );

    const friendIds = profileRequests.map(r =>
      r.sender_id === profile.id
        ? r.receiver_id
        : r.sender_id
    );

    const joined = profile.created_at
      ? new Date(profile.created_at).toLocaleDateString()
      : 'Unknown';

    const birthday = profile.birthday
      ? new Date(profile.birthday + 'T00:00:00').toLocaleDateString()
      : 'Not specified';

    host.innerHTML = `
      <div class="classic-profile">
        <div class="profile-banner">
          <div class="profile-avatar">
            ${avatar({
              head:profile.head,
              torso:profile.torso,
              legs:profile.legs
            },profile.avatar_config || {})}
          </div>

          <div class="profile-heading">
            <h1>${escapeHTML(profile.nick)}</h1>
            <p class="profile-status">
              <span class="offline-dot"></span> Offline
            </p>

            <div class="profile-actions">
              ${
                isMe
                  ? '<span class="profile-self">This is your profile</span>'
                  : relation?.status === 'accepted'
                    ? '<span class="profile-self">Friends</span>'
                    : relation?.status === 'pending'
                      ? '<span class="profile-self">Request pending</span>'
                      : '<button id="profile-add-friend">Add Friend</button>'
              }
            </div>
          </div>
        </div>

        <nav class="profile-tabs">
          <a class="active" href="#profile/${encodeURIComponent(profile.nick)}">Profile</a>
          <a href="#profile/${encodeURIComponent(profile.nick)}">Creations</a>
          <a href="#profile/${encodeURIComponent(profile.nick)}">Statistics</a>
        </nav>

        <section class="profile-panel">
          <h2>About</h2>
          <div class="profile-about">
            Welcome to ${escapeHTML(profile.nick)}'s profile!
          </div>
        </section>

        <section class="profile-panel">
          <h2>Statistics</h2>
          <div class="profile-stat-grid">
            <div><b>${friendIds.length}</b><span>Friends</span></div>
            <div><b>${escapeHTML(joined)}</b><span>Join Date</span></div>
            <div><b>${escapeHTML(birthday)}</b><span>Birthday</span></div>
          </div>
        </section>

        <section class="profile-panel">
          <h2>Friends (${friendIds.length})</h2>
          <div class="profile-friends" id="profile-friends">
            Loading friends...
          </div>
        </section>
      </div>
    `;

    const friendsBox = host.querySelector('#profile-friends');

    if (!friendIds.length) {
      friendsBox.innerHTML =
        '<p class="profile-empty">No friends yet.</p>';
    } else {
      const people = await run(
        db.from('profiles')
          .select('id,nick,head,torso,legs')
          .in('id',friendIds)
      );

      friendsBox.innerHTML = people.map(person => `
        <a class="profile-friend" href="#profile/${encodeURIComponent(person.nick)}">
          <div class="profile-friend-avatar">
            ${avatar({
              head:person.head,
              torso:person.torso,
              legs:person.legs
            })}
          </div>
          <b>${escapeHTML(person.nick)}</b>
        </a>
      `).join('');
    }

    const addButton = host.querySelector('#profile-add-friend');

    if (addButton) {
      addButton.onclick = async () => {
        addButton.disabled = true;
        addButton.textContent = 'Sending...';

        try {
          await run(db.from('friend_requests').insert({
            sender_id:me.id,
            receiver_id:profile.id,
            status:'pending'
          }));

          addButton.textContent = 'Request Sent';
        } catch(e) {
          addButton.textContent = e.message;
          addButton.disabled = false;
        }
      };
    }

  } catch(e) {
    host.innerHTML = `
      <div class="box">
        <h1>Player not found</h1>
        <p>${escapeHTML(e.message)}</p>
        <a href="#home">Return Home</a>
      </div>
    `;
  }
}

function bindTopLogin() {
  if (!topLogin) return;

  topLogin.hidden = !!me;

  topLogin.onsubmit = async event => {
    event.preventDefault();

    const errorBox = document.querySelector('#top-login-error');
    const button = topLogin.querySelector('button');

    errorBox.textContent = '';
    button.disabled = true;

    const nick = topLogin.elements.nick.value.trim().toLowerCase();
    const password = topLogin.elements.pass.value;

    try {
      if (!/^[a-z0-9_]{3,20}$/.test(nick)) {
        throw new Error('Invalid username.');
      }

      await run(db.auth.signInWithPassword({
        email:toAuthEmail(nick),
        password
      }));

      await loadMe();

      if (!me) throw new Error('Profile not found.');

      location.hash = 'home';
      await render();

    } catch(e) {
      errorBox.textContent = e.message === 'Invalid login credentials'
        ? 'Wrong username or password.'
        : e.message;
    } finally {
      button.disabled = false;
    }
  };
}

function login() {
  const months = [
    'January','February','March','April','May','June',
    'July','August','September','October','November','December'
  ];

  const monthOptions = months.map((m,i) =>
    `<option value="${String(i+1).padStart(2,'0')}">${m}</option>`
  ).join('');

  const dayOptions = Array.from({length:31},(_,i) =>
    `<option value="${String(i+1).padStart(2,'0')}">${i+1}</option>`
  ).join('');

  const currentYear = new Date().getFullYear();

  const yearOptions = Array.from(
    {length:currentYear-1920+1},
    (_,i) => currentYear-i
  ).map(y => `<option value="${y}">${y}</option>`).join('');

  app.innerHTML = `
    <section class="landing">
      <div class="landing-visual">
        <div class="landing-copy">
          <h1>BLOXURA</h1>
          <p>You Make the Game</p>
        </div>
      </div>

      <section class="signup-card">
        <h2>SIGN UP AND START HAVING FUN!</h2>

        <form id="signup-form">
          <label>
            Username
            <input name="nick" minlength="3" maxlength="20"
              pattern="[A-Za-z0-9_]{3,20}"
              placeholder="Choose a username" required>
          </label>

          <label>
            Password
            <input name="pass" type="password" minlength="6"
              placeholder="Create a password" required>
          </label>

          <label>
            Confirm Password
            <input name="confirm" type="password" minlength="6"
              placeholder="Confirm your password" required>
          </label>

          <fieldset class="birthday-fields">
            <legend>Birthday</legend>
            <div class="birthday-selects">
              <select name="month" required>
                <option value="">Month</option>
                ${monthOptions}
              </select>
              <select name="day" required>
                <option value="">Day</option>
                ${dayOptions}
              </select>
              <select name="year" required>
                <option value="">Year</option>
                ${yearOptions}
              </select>
            </div>
          </fieldset>

          <fieldset class="gender-fields">
            <legend>Gender</legend>
            <div class="gender-options">
              <label class="gender-option">
                <input type="radio" name="gender" value="male">
                <span>♂</span><span>Male</span>
              </label>
              <label class="gender-option">
                <input type="radio" name="gender" value="female">
                <span>♀</span><span>Female</span>
              </label>
            </div>
          </fieldset>

          <button type="submit" id="signup-submit">Sign Up</button>
        </form>

        <p class="auth-error" id="signup-error" role="alert"></p>
        <p class="signup-login-note">
          Already have an account? Log in from the blue bar above.
        </p>
      </section>
    </section>
  `;

  const form = document.querySelector('#signup-form');
  const errorBox = document.querySelector('#signup-error');
  const button = document.querySelector('#signup-submit');

  form.onsubmit = async event => {
    event.preventDefault();

    errorBox.textContent = '';
    button.disabled = true;

    const nick = form.elements.nick.value.trim().toLowerCase();
    const password = form.elements.pass.value;
    const confirmPassword = form.elements.confirm.value;
    const month = Number(form.elements.month.value);
    const day = Number(form.elements.day.value);
    const year = Number(form.elements.year.value);
    const gender = form.elements.gender.value || null;

    try {
      if (!/^[a-z0-9_]{3,20}$/.test(nick)) {
        throw new Error('Username must be 3-20 characters.');
      }

      if (password.length < 6) {
        throw new Error('Password must contain at least 6 characters.');
      }

      if (password !== confirmPassword) {
        throw new Error('Passwords do not match.');
      }

      const birthday = new Date(year,month-1,day);

      if (!month || !day || !year ||
          birthday.getFullYear() !== year ||
          birthday.getMonth() !== month-1 ||
          birthday.getDate() !== day) {
        throw new Error('Please enter a valid birthday.');
      }

      const {data,error} = await db.auth.signUp({
        email:toAuthEmail(nick),
        password,
        options:{data:{nick}}
      });

      if (error) throw error;

      if (!data.session) {
        form.reset();
        errorBox.textContent =
          'Account created. Finish confirmation if required, then log in.';
        return;
      }

      const birthdayValue =
        `${year}-${String(month).padStart(2,'0')}-${String(day).padStart(2,'0')}`;

      await run(
        db.from('profiles')
          .update({birthday:birthdayValue,gender})
          .eq('id',data.user.id)
      );

      await loadMe(data.session);

      if (!me) throw new Error('Profile could not be loaded.');

      await render();

    } catch(e) {
      errorBox.textContent = e.message || 'Could not create account.';
    } finally {
      button.disabled = false;
    }
  };
}

async function render() {
  if (!authReady) return;

  if (!me) {
    if (userBox) userBox.innerHTML = '';
    if (topLogin) topLogin.hidden = false;

    login();
    bindTopLogin();
    return;
  }

  if (topLogin) topLogin.hidden = true;

  if (userBox) {
    userBox.innerHTML = `
      <b>${escapeHTML(me.nick)}</b>
      <button type="button" id="logout-button">Log Out</button>
    `;

    userBox.querySelector('#logout-button').onclick = async () => {
      const {error} = await db.auth.signOut();

      if (error) {
        alert(error.message);
        return;
      }

      me = null;
      window.bloxuraCurrentUser = null;
      location.hash = '';

      await render();
    };
  }

  authenticatedShell();

  const route = (location.hash || '#home').slice(1);

  if (route.toLowerCase().startsWith('profile/')) {
    await profilePage(decodeURIComponent(route.slice(8)));
    return;
  }

  const page = route.toLowerCase();

  const allowed = [
    'home',
    'games',
    'catalog',
    'avatar',
    'friends'
  ];

  if (!allowed.includes(page)) {
    history.replaceState(null,'','#home');
    await pages.home();
    return;
  }

  if (page === 'games') {
    await pages.home();
    return;
  }

  if (page === 'catalog') {
    if (typeof window.renderBloxuraCatalog !== 'function') {
      pageHost().innerHTML = `
        <div class="box">
          <h1>Catalog unavailable</h1>
          <p>
            catalog.js did not load. Refresh the page and check
            the script tag in index.html.
          </p>
        </div>
      `;
      return;
    }

    await window.renderBloxuraCatalog();
    return;
  }

  await pages[page]();
}

async function start() {
  try {
    await loadMe();
  } catch(e) {
    console.error('Bloxura startup:',e);
    me = null;
  } finally {
    authReady = true;
    bindTopLogin();
    await render();
  }
}

window.addEventListener('hashchange',() => {
  if (authReady && me) render();
});

start();
