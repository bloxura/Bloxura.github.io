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
            <small>${escapeHTML(text)}</small>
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
          .hm-face .head,
.hm-face .torso{
  left:auto;
  transform:none;
}
          .hm-face .avatar{position:relative;display:flex;flex-direction:column;align-items:center;width:70px;height:auto;margin:0;padding:12px 0 0}
          .hm-face .head{position:relative;width:32px;height:30px;border:1px solid #777;border-radius:4px;display:flex;align-items:center;justify-content:center;color:#222}
          .hm-face .torso{flex:none;width:46px;height:36px;border:1px solid #777;margin-top:2px}
          .hm-face .legs,.hm-face .avatar-hat,.hm-face .avatar-hair,.hm-face .avatar-mask{display:none}
          .hm-face .avatar-eyes{font-size:10px;letter-spacing:3px;margin:-5px 0 0 3px}
          .hm-face .avatar-mouth{position:absolute;top:14px;font-size:10px}
          .hm-hello .hm-face{margin:0;width:100px;height:100px}
          .hm-hello .hm-face .avatar{
           zoom:1.4;
           margin:0;
           transform:translateX(-3px);
          }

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
