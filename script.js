const app = document.querySelector('#app');
const userBox = document.querySelector('#user');
const topLogin = document.querySelector('#top-login');

const SUPABASE_URL = 'https://caintdyewpyvarjtumzf.supabase.co';
const SUPABASE_KEY = 'sb_publishable_pgiyhRwCTbboJpBYfpRZpg_bDA6cpHQ';
const db = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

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
  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return data;
}

function escapeHTML(value) {
  return String(value ?? '').replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;',
    '"': '&quot;', "'": '&#39;'
  })[char]);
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
    return;
  }

  const profile = await run(
    db.from('profiles')
      .select('*')
      .eq('id', session.user.id)
      .single()
  );

  me = {
    id: profile.id,
    nick: profile.nick,
    colors: {
      head: profile.head,
      torso: profile.torso,
      legs: profile.legs
    },
    birthday: profile.birthday || null,
    gender: profile.gender || null
  };
}

const avatar = colors => `
  <div class="avatar">
    <div class="head" style="background:${colors.head}"></div>
    <div class="torso" style="background:${colors.torso}"></div>
    <div class="legs" style="background:${colors.legs}"></div>
  </div>
`;

function authenticatedShell() {
  app.innerHTML =
    '<button id="sidebar-toggle" type="button" aria-label="Open side menu" aria-expanded="false" style="position:fixed;top:68px;left:14px;z-index:1003;width:42px;height:40px;border:1px solid #aaa;border-radius:2px;background:#fff;color:#333;font-size:25px;line-height:1;box-shadow:0 1px 4px #0002">☰</button>' +
    '<div id="sidebar-backdrop" hidden style="position:fixed;inset:58px 0 0;background:rgba(0,0,0,.35);z-index:1000"></div>' +
    '<aside id="classic-sidebar" aria-label="Side menu" style="position:fixed;top:58px;bottom:0;left:0;z-index:1001;width:285px;max-width:85vw;overflow-y:auto;padding:16px;background:#f7f7f7;border-right:1px solid #bbb;box-shadow:3px 0 12px #0002;transform:translateX(-105%);transition:transform .2s ease">' +
      '<div style="display:flex;align-items:center;justify-content:space-between;padding:2px 2px 13px;border-bottom:1px solid #ddd">' +
        '<b style="font-size:13px;color:#777;letter-spacing:.5px">BLOXURA MENU</b>' +
        '<button id="sidebar-close" type="button" aria-label="Close side menu" style="border:1px solid #bbb;background:#fff;color:#555;font-size:20px;width:30px;height:30px">×</button>' +
      '</div>' +
      '<nav style="display:grid;gap:4px;margin:12px 0 20px">' +
        '<a href="#home" style="padding:11px 10px;color:#444;font-weight:bold;border:1px solid #ddd;background:#fff">⌂ &nbsp; Home</a>' +
        '<a href="#games" style="padding:11px 10px;color:#444;font-weight:bold;border:1px solid #ddd;background:#fff">▣ &nbsp; Games</a>' +
        '<a href="#avatar" style="padding:11px 10px;color:#444;font-weight:bold;border:1px solid #ddd;background:#fff">♟ &nbsp; Avatar</a>' +
        '<a href="#friends" style="padding:11px 10px;color:#444;font-weight:bold;border:1px solid #ddd;background:#fff">♧ &nbsp; Friends</a>' +
      '</nav>' +
      '<section style="margin-bottom:14px;background:#fff;border:1px solid #ccc">' +
        '<div style="padding:9px 10px;background:#eee;border-bottom:1px solid #ddd;color:#444;font-size:14px;font-weight:bold">Quick Navigation</div>' +
        '<div style="display:grid;gap:9px;padding:11px;font-size:13px">' +
          '<a href="#friends">My Friends</a>' +
          '<a href="#avatar">Edit Avatar</a>' +
          '<a href="#games">Browse Games</a>' +
        '</div>' +
      '</section>' +
      '<section style="background:#fff;border:1px solid #ccc">' +
        '<div style="padding:9px 10px;background:#eee;border-bottom:1px solid #ddd;color:#444;font-size:14px;font-weight:bold">What\'s New</div>' +
        '<div style="padding:11px;color:#666;font-size:12px;line-height:1.5">Welcome to the Bloxura community. Explore games, meet other players and customize your avatar.<p style="margin:10px 0 0;color:#888;font-size:10px">Bloxura Classic</p></div>' +
      '</section>' +
    '</aside>' +
    '<div class="site-layout" style="display:grid;grid-template-columns:minmax(0,1fr) 160px;gap:16px;width:min(1250px,96%);margin:18px auto;align-items:start;padding-left:52px">' +
      '<section id="page-content" style="min-width:0"></section>' +
      '<aside style="display:grid;gap:12px">' +
        '<div style="background:#fff;border:1px solid #ccc;padding:8px;text-align:center"><small style="color:#999">ADVERTISEMENT</small><div style="min-height:230px;display:grid;place-items:center;background:#f0f0f0;color:#aaa;font-size:13px;margin-top:8px">Your ad here</div></div>' +
        '<div style="background:#fff;border:1px solid #ccc;padding:10px;text-align:center"><small style="color:#999">ADVERTISEMENT</small><div style="min-height:130px;display:grid;place-items:center;background:#f0f0f0;color:#aaa;margin-top:8px;font-size:12px">Ad space</div></div>' +
      '</aside>' +
    '</div>';

  const toggle = app.querySelector('#sidebar-toggle');
  const drawer = app.querySelector('#classic-sidebar');
  const backdrop = app.querySelector('#sidebar-backdrop');
  const close = () => {
    drawer.style.transform = 'translateX(-105%)';
    backdrop.hidden = true;
    toggle.setAttribute('aria-expanded', 'false');
  };
  toggle.onclick = () => {
    const isOpen = toggle.getAttribute('aria-expanded') === 'true';
    if (isOpen) close();
    else {
      drawer.style.transform = 'translateX(0)';
      backdrop.hidden = false;
      toggle.setAttribute('aria-expanded', 'true');
    }
  };
  app.querySelector('#sidebar-close').onclick = close;
  backdrop.onclick = close;
  drawer.querySelectorAll('a').forEach(link => link.addEventListener('click', close));
  document.onkeydown = event => {
    if (event.key === 'Escape') close();
  };

  let responsive = document.querySelector('#bloxura-shell-responsive');
  if (!responsive) {
    responsive = document.createElement('style');
    responsive.id = 'bloxura-shell-responsive';
    responsive.textContent = '@media(max-width:760px){.site-layout{grid-template-columns:1fr!important;padding-left:0!important}.site-layout>aside{display:none!important}#sidebar-toggle{top:66px!important;left:10px!important}}';
    document.head.appendChild(responsive);
  }
}

const pages = {
  async home() {
    const host = pageHost();

    host.innerHTML = `
      <style>
        .classic-home { color:#393b3d;font-family:Arial,Helvetica,sans-serif; }
        .classic-home * { box-sizing:border-box; }
        .classic-home .home-titlebar {
          display:flex;align-items:center;justify-content:space-between;
          padding:0 0 12px;margin:0 0 14px;border-bottom:1px solid #c8c8c8;
        }
        .classic-home .home-titlebar h1 { margin:0;color:#333;font-size:25px;font-weight:400; }
        .classic-home .home-titlebar span { color:#888;font-size:11px; }
        .classic-home .home-columns {
          display:grid;grid-template-columns:minmax(0,1fr);
          gap:14px;align-items:start;
        }
        .classic-home .home-main,.classic-home .home-side { min-width:0; }
        .classic-home .welcome {
          display:flex;align-items:center;gap:14px;padding:13px 15px;
          margin-bottom:14px;background:#fff;border:1px solid #c8c8c8;
        }
        .classic-home .welcome-avatar {
          width:76px;height:76px;overflow:hidden;flex-shrink:0;
          border:1px solid #ccc;background:#e8e8e8;
          display:flex;justify-content:center;align-items:flex-start;
        }
        .classic-home .welcome-avatar .avatar {
          transform:scale(.42);transform-origin:top center;margin-top:3px;
        }
        .classic-home .welcome h2 {
          margin:0 0 5px;color:#333;font-size:20px;font-weight:400;
        }
        .classic-home .welcome p { margin:0;color:#777;font-size:12px; }
        .classic-home .classic-section {
          background:#fff;border:1px solid #c8c8c8;margin-bottom:14px;
        }
        .classic-home .section-title {
          display:flex;align-items:center;justify-content:space-between;
          min-height:39px;padding:8px 11px;
          border-bottom:1px solid #d5d5d5;background:#f4f4f4;
        }
        .classic-home .section-title h2 {
          font-size:16px;font-weight:400;margin:0;color:#444;
        }
        .classic-home .section-title a {
          font-size:11px;font-weight:bold;color:#0876b5;
        }
        .classic-home .section-content { padding:12px; }
        .classic-home .friend-strip {
          display:flex;gap:12px;overflow-x:auto;padding:3px 1px 8px;
        }
        .classic-home .friend-card {
          width:76px;flex:0 0 76px;text-align:center;
          font-size:11px;overflow:hidden;
        }
        .classic-home .friend-circle {
          width:62px;height:62px;margin:0 auto 6px;overflow:hidden;
          border:1px solid #ccc;background:#eee;
          display:flex;justify-content:center;align-items:flex-start;
        }
        .classic-home .friend-circle .avatar {
          transform:scale(.34);transform-origin:top center;margin-top:2px;
        }
        .classic-home .friend-name {
          display:block;overflow:hidden;text-overflow:ellipsis;
          white-space:nowrap;color:#0876b5;font-weight:bold;
        }
        .classic-home .game-grid {
          display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;
        }
        .classic-home .game-card {
          min-width:0;background:#fff;overflow:hidden;
        }
        .classic-home .game-art {
          height:104px;display:grid;place-items:center;
          background:linear-gradient(145deg,rgba(255,255,255,.25),transparent 58%),var(--game-color);
          border:1px solid #c8c8c8;color:white;font-size:32px;
          font-weight:bold;text-shadow:1px 2px 3px #3338;
        }
        .classic-home .game-info { padding:6px 1px 2px; }
        .classic-home .game-info b {
          display:block;font-size:12px;margin-bottom:5px;
          overflow-wrap:anywhere;color:#0876b5;
        }
        .classic-home .game-info small { color:#888;font-size:10px; }
        .classic-home .game-info a {
          display:inline-block;margin-top:6px;padding:5px 12px;
          background:#1683bd;color:#fff;font-size:11px;
          font-weight:bold;text-decoration:none;border:1px solid #08699f;
        }
        .classic-home .game-info a:hover { background:#08669e; }
        .classic-home .empty-friends { color:#777;font-size:12px; }
        .classic-home .side-card {
          background:#fff;border:1px solid #c8c8c8;margin-bottom:12px;
        }
        .classic-home .side-title {
          padding:8px 10px;background:#f4f4f4;
          border-bottom:1px solid #d5d5d5;color:#444;font-size:14px;
        }
        .classic-home .side-content {
          padding:10px;font-size:11px;color:#666;line-height:1.5;
        }
        .classic-home .side-links { display:grid;gap:7px; }
        .classic-home .side-links a { color:#0876b5;font-weight:bold; }
        .classic-home .side-note { color:#888;font-size:10px; }
        @media(max-width:760px) {
          .classic-home .home-columns { grid-template-columns:1fr; }
          .classic-home .home-side {
            display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;
          }
          .classic-home .side-card { margin:0; }
        }
        @media(max-width:520px) {
          .classic-home .game-grid { grid-template-columns:repeat(2,minmax(0,1fr)); }
          .classic-home .game-art { height:95px; }
          .classic-home .home-side { grid-template-columns:1fr; }
        }
      </style>

      <div class="classic-home">
        <div class="home-titlebar">
          <h1>Home</h1>
          <span>BLOXURA</span>
        </div>

        <div class="home-columns">
          <main class="home-main">
            <div class="welcome">
              <a href="#profile/${encodeURIComponent(me.nick)}" class="welcome-avatar">${avatar(me.colors)}</a>
              <div>
                <h2>Hello, ${escapeHTML(me.nick)}!</h2>
                <p>What are you up to today?</p>
              </div>
            </div>

            <section class="classic-section">
              <div class="section-title">
                <h2>Friends</h2><a href="#friends">See All</a>
              </div>
              <div class="section-content">
                <div class="friend-strip" id="home-friends">
                  <span class="empty-friends">Loading friends...</span>
                </div>
              </div>
            </section>
            <section class="classic-section">
              <div class="section-title">
                <h2>Continue Playing</h2><a href="#games">See All</a>
              </div>
              <div class="section-content">
                <div class="game-grid">
                  ${games.slice(0,3).map(([name,color]) => `
                    <article class="game-card">
                      <div class="game-art" style="--game-color:${color}">
                        ${escapeHTML(name.charAt(0))}
                      </div>
                      <div class="game-info">
                        <b>${escapeHTML(name)}</b>
                        <small>Community experience</small><br>
                        <a href="#games">Play</a>
                      </div>
                    </article>
                  `).join('')}
                </div>
              </div>
            </section>

            <section class="classic-section">
              <div class="section-title">
                <h2>Recommended For You</h2><a href="#games">More Games</a>
              </div>
              <div class="section-content">
                <div class="game-grid">
                  ${games.slice(3).map(([name,color]) => `
                    <article class="game-card">
                      <div class="game-art" style="--game-color:${color}">
                        ${escapeHTML(name.charAt(0))}
                      </div>
                      <div class="game-info">
                        <b>${escapeHTML(name)}</b>
                        <small>Community experience</small><br>
                        <a href="#games">Play</a>
                      </div>
                    </article>
                  `).join('')}
                </div>
              </div>
            </section>
          </main>

        </div>
      </div>
    `;

    const friendsBox = host.querySelector('#home-friends');

    try {
      const requests = await run(
        db.from('friend_requests')
          .select('sender_id,receiver_id')
          .eq('status','accepted')
          .or(\`sender_id.eq.\${me.id},receiver_id.eq.\${me.id}\`)
      );

      const ids = requests.map(request =>
        request.sender_id === me.id ? request.receiver_id : request.sender_id
      );

      if (!ids.length) {
        friendsBox.innerHTML = \`
          <span class="empty-friends">
            You don't have any friends yet. <a href="#friends">Find friends</a>
          </span>
        \`;
        return;
      }

      const friends = await run(
        db.from('profiles')
          .select('id,nick,head,torso,legs')
          .in('id',ids)
      );

      friendsBox.innerHTML = friends.map(friend => \`
        <a class="friend-card" href="#profile/\${encodeURIComponent(friend.nick)}">
          <div class="friend-circle">
            \${avatar({head:friend.head,torso:friend.torso,legs:friend.legs})}
          </div>
          <span class="friend-name">\${escapeHTML(friend.nick)}</span>
        </a>
      \`).join('');
    } catch (error) {
      friendsBox.textContent = 'Could not load friends: ' + error.message;
    }
  },
  async friends() {
    const host = pageHost();
    host.innerHTML = '<div class="box"><h1>Friends</h1>Loading...</div>';

    try {
      const requests = await run(        db.from('friend_requests')
          .select('*')
          .or(\`sender_id.eq.\${me.id},receiver_id.eq.\${me.id}\`)
          .order('created_at',{ascending:false})
      );

      const ids = [...new Set(requests.flatMap(request => [
        request.sender_id,request.receiver_id
      ]))].filter(id => id !== me.id);

      const people = ids.length ? await run(
        db.from('profiles').select('id,nick').in('id',ids)
      ) : [];

      const getNick = id => escapeHTML(
        people.find(person => person.id === id)?.nick || 'Unknown player'
      );

      const incoming = requests.filter(r => r.receiver_id === me.id && r.status === 'pending');
      const sent = requests.filter(r => r.sender_id === me.id && r.status === 'pending');
      const accepted = requests.filter(r => r.status === 'accepted');

      const rows = (items, renderItem) =>        items.map(renderItem).join('') || '<p style="color:#888">Nothing here.</p>';

      host.innerHTML = \`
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
          \${rows(incoming,r => \`
            <p><b>\${getNick(r.sender_id)}</b>
              <button data-act="accept" data-id="\${r.id}">Accept</button>
              <button data-act="reject" data-id="\${r.id}">Reject</button>
            </p>
          \`)}
        </div>

        <div class="box">
          <h2>Your Friends</h2>
          \${rows(accepted,r => {
            const id = r.sender_id === me.id ? r.receiver_id : r.sender_id;
            const person = people.find(p => p.id === id);
            return \`<p><b><a href="#profile/\${encodeURIComponent(person?.nick || '')}">\${getNick(id)}</a></b></p>\`;
          })}
        </div>

        <div class="box">
          <h2>Sent Requests</h2>
          \${rows(sent,r => \`
            <p><b>\${getNick(r.receiver_id)}</b>
              <button data-act="cancel" data-id="\${r.id}">Cancel</button>
            </p>
          \`)}
        </div>
      \`;

      async function act(action,id) {
        const errorBox = host.querySelector('#friend-error');

        try {
          if (action === 'send') {
            const nick = id.toLowerCase();
            const other = await run(
              db.from('profiles').select('id').eq('nick',nick).maybeSingle()
            );

            if (!other) throw new Error('Player not found.');
            if (other.id === me.id) throw new Error('You cannot add yourself.');

            const existing = await run(
              db.from('friend_requests')
                .select('id,status')
                .or(\`and(sender_id.eq.\${me.id},receiver_id.eq.\${other.id}),and(sender_id.eq.\${other.id},receiver_id.eq.\${me.id})\`)
            );

            if (existing.length) throw new Error('Request or friendship already exists.');

            await run(db.from('friend_requests').insert({
              sender_id:me.id,receiver_id:other.id,status:'pending'
            }));
          }

          if (action === 'accept' || action === 'reject') {
            await run(
              db.from('friend_requests')
                .update({status:action === 'accept' ? 'accepted' : 'rejected'})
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
        } catch(error) {
          errorBox.textContent = error.message;
        }
      }

      host.querySelector('#add-friend').onsubmit = event => {
        event.preventDefault();
        act('send',event.target.nick.value.trim());
      };

      host.querySelectorAll('[data-act]').forEach(button => {
        button.onclick = () => act(button.dataset.act,button.dataset.id);
      });

    } catch(error) {
      host.innerHTML = \`<div class="box"><h1>Friends</h1><p>\${escapeHTML(error.message)}</p></div>\`;
    }
  }
};

/* PROFILE PAGE */

async function profilePage(nick) {
  const host = pageHost();
  host.innerHTML = '<div class="box">Loading profile...</div>';

  try {
    const profile = await run(
      db.from('profiles').select('*').eq('nick',nick).maybeSingle()
    );

    if (!profile) throw new Error('Player not found.');

    const isMe = profile.id === me.id;

    const relationRows = await run(
      db.from('friend_requests')
        .select('*')
        .or(\`and(sender_id.eq.\${me.id},receiver_id.eq.\${profile.id}),and(sender_id.eq.\${profile.id},receiver_id.eq.\${me.id})\`)
    );

    const relation = relationRows[0];

    const profileRequests = await run(
      db.from('friend_requests')
        .select('sender_id,receiver_id')
        .eq('status','accepted')
        .or(\`sender_id.eq.\${profile.id},receiver_id.eq.\${profile.id}\`)
    );

    const friendIds = profileRequests.map(r =>
      r.sender_id === profile.id ? r.receiver_id : r.sender_id
    );

    const joined = profile.created_at
      ? new Date(profile.created_at).toLocaleDateString()
      : 'Unknown';

    const birthday = profile.birthday
      ? new Date(profile.birthday + 'T00:00:00').toLocaleDateString()
      : 'Not specified';

    host.innerHTML = \`
      <div class="classic-profile">
        <div class="profile-banner">
          <div class="profile-avatar">
            \${avatar({head:profile.head,torso:profile.torso,legs:profile.legs})}
          </div>

          <div class="profile-heading">
            <h1>\${escapeHTML(profile.nick)}</h1>
            <p class="profile-status"><span class="offline-dot"></span> Offline</p>
            <div class="profile-actions">
              \${isMe
                ? '<span class="profile-self">This is your profile</span>'
                : relation?.status === 'accepted'
                  ? '<span class="profile-self">Friends</span>'
                  : relation?.status === 'pending'
                    ? '<span class="profile-self">Request pending</span>'
                    : '<button id="profile-add-friend">Add Friend</button>'}
            </div>
          </div>
        </div>

        <nav class="profile-tabs">
          <a class="active" href="#profile/\${encodeURIComponent(profile.nick)}">Profile</a>
          <a href="#profile/\${encodeURIComponent(profile.nick)}">Creations</a>
          <a href="#profile/\${encodeURIComponent(profile.nick)}">Statistics</a>
        </nav>

        <section class="profile-panel">
          <h2>About</h2>
          <div class="profile-about">
            Welcome to \${escapeHTML(profile.nick)}'s profile!
          </div>
        </section>

        <section class="profile-panel">
          <h2>Statistics</h2>
          <div class="profile-stat-grid">
            <div><b>\${friendIds.length}</b><span>Friends</span></div>
            <div><b>\${escapeHTML(joined)}</b><span>Join Date</span></div>
            <div><b>\${escapeHTML(birthday)}</b><span>Birthday</span></div>
          </div>
        </section>

        <section class="profile-panel">
          <h2>Friends (\${friendIds.length})</h2>
          <div class="profile-friends" id="profile-friends">Loading friends...</div>
        </section>
      </div>
    \`;

    const friendsBox = host.querySelector('#profile-friends');

    if (!friendIds.length) {
      friendsBox.innerHTML = '<p class="profile-empty">No friends yet.</p>';
    } else {
      const people = await run(
        db.from('profiles')
          .select('id,nick,head,torso,legs')
          .in('id',friendIds)
      );

      friendsBox.innerHTML = people.map(person => \`
        <a class="profile-friend" href="#profile/\${encodeURIComponent(person.nick)}">
          <div class="profile-friend-avatar">
            \${avatar({head:person.head,torso:person.torso,legs:person.legs})}
          </div>
          <b>\${escapeHTML(person.nick)}</b>
        </a>
      \`).join('');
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
        } catch(error) {
          addButton.textContent = error.message;
          addButton.disabled = false;
        }
      };
    }

  } catch(error) {
    host.innerHTML = \`
      <div class="box">
        <h1>Player not found</h1>
        <p>\${escapeHTML(error.message)}</p>
        <a href="#home">Return Home</a>
      </div>
    \`;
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
      if (!/^[a-z0-9_]{3,20}$/.test(nick)) throw new Error('Invalid username.');

      await run(db.auth.signInWithPassword({
        email:toAuthEmail(nick),password
      }));

      await loadMe();
      if (!me) throw new Error('Profile not found.');

      location.hash = 'home';
      await render();
    } catch(error) {
      errorBox.textContent = error.message === 'Invalid login credentials'
        ? 'Wrong username or password.'
        : error.message;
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

  const monthOptions = months.map((month,index) =>
    \`<option value="\${String(index+1).padStart(2,'0')}">\${month}</option>\`
  ).join('');

  const dayOptions = Array.from({length:31},(_,index) =>
    \`<option value="\${String(index+1).padStart(2,'0')}">\${index+1}</option>\`
  ).join('');

  const currentYear = new Date().getFullYear();
  const yearOptions = Array.from(
    {length:currentYear-1920+1},
    (_,index) => currentYear-index
  ).map(year => \`<option value="\${year}">\${year}</option>\`).join('');

  app.innerHTML = \`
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
          <label>Username
            <input name="nick" minlength="3" maxlength="20"
              pattern="[A-Za-z0-9_]{3,20}" placeholder="Choose a username" required>
          </label>
          <label>Password
            <input name="pass" type="password" minlength="6"
              placeholder="Create a password" required>
          </label>
          <label>Confirm Password
            <input name="confirm" type="password" minlength="6"
              placeholder="Confirm your password" required>
          </label>

          <fieldset class="birthday-fields">
            <legend>Birthday</legend>
            <div class="birthday-selects">
              <select name="month" required><option value="">Month</option>\${monthOptions}</select>
              <select name="day" required><option value="">Day</option>\${dayOptions}</select>
              <select name="year" required><option value="">Year</option>\${yearOptions}</select>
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
        <p class="signup-login-note">Already have an account? Log in from the blue bar above.</p>
      </section>
    </section>
  \`;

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
      if (!/^[a-z0-9_]{3,20}$/.test(nick)) throw new Error('Username must be 3-20 characters.');
      if (password.length < 6) throw new Error('Password must contain at least 6 characters.');
      if (password !== confirmPassword) throw new Error('Passwords do not match.');

      const birthday = new Date(year, month - 1, day);
      if (!month || !day || !year ||
          birthday.getFullYear() !== year ||
          birthday.getMonth() !== month - 1 ||
          birthday.getDate() !== day) {
        throw new Error('Please enter a valid birthday.');
      }

      const { data, error } = await db.auth.signUp({
        email:toAuthEmail(nick),
        password,
        options:{data:{nick}}
      });

      if (error) throw error;

      if (!data.session) {
        form.reset();
        errorBox.textContent = 'Account created. Finish confirmation if required, then log in.';
        return;
      }

      const birthdayValue = \`\${year}-\${String(month).padStart(2,'0')}-\${String(day).padStart(2,'0')}\`;

      await run(
        db.from('profiles')
          .update({birthday:birthdayValue,gender})
          .eq('id',data.user.id)
      );

      await loadMe(data.session);
      if (!me) throw new Error('Profile could not be loaded.');
      await render();

    } catch(error) {
      errorBox.textContent = error.message || 'Could not create account.';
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
    userBox.innerHTML = \`
      <b>\${escapeHTML(me.nick)}</b>
      <button type="button" id="logout-button">Log Out</button>
    \`;

    userBox.querySelector('#logout-button').onclick = async () => {
      const { error } = await db.auth.signOut();
      if (error) {
        alert(error.message);
        return;
      }
      me = null;
      location.hash = '';
      await render();
    };
  }

  authenticatedShell();

  const route = (location.hash || '#home').slice(1);

  if (route.toLowerCase().startsWith('profile/')) {
    const nick = decodeURIComponent(route.slice(8));
    await profilePage(nick);
    return;
  }

  const allowed = ['home','games','avatar','friends'];
  const page = route.toLowerCase();

  if (!allowed.includes(page)) {
    history.replaceState(null,'','#home');
    await pages.home();
    return;
  }

  if (page === 'games' || page === 'avatar') {
    await pages.home();
    return;
  }

  await pages[page]();
}

async function start() {
  try {
    await loadMe();
  } catch(error) {
    console.error('Bloxura startup:',error);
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
