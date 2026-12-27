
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
          display:grid;grid-template-columns:minmax(0,1fr) 215px;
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
        .classic-home .side-profile {
          display:flex;gap:8px;align-items:center;
        }
        .classic-home .side-avatar {
          width:48px;height:55px;overflow:hidden;
          background:#eee;border:1px solid #ccc;
        }
        .classic-home .side-avatar .avatar {
          transform:scale(.3);transform-origin:top center;margin-top:2px;
        }
        .classic-home .side-profile a {
          color:#0876b5;font-weight:bold;overflow-wrap:anywhere;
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
                <h2>Welcome to Bloxura, ${escapeHTML(me.nick)}!</h2>
                <p>What would you like to do today?</p>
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

          <aside class="home-side">
            <section class="side-card">
              <div class="side-title">My Profile</div>
              <div class="side-content">
                <div class="side-profile">
                  <div class="side-avatar">${avatar(me.colors)}</div>
                  <div>
                    <a href="#profile/${encodeURIComponent(me.nick)}">${escapeHTML(me.nick)}</a>
                    <br><span>View your profile</span>
                  </div>
                </div>
              </div>
            </section>

            <section class="side-card">
              <div class="side-title">Quick Navigation</div>
              <div class="side-content side-links">
                <a href="#profile/${encodeURIComponent(me.nick)}">My Profile</a>
                <a href="#friends">My Friends</a>
                <a href="#avatar">Edit Avatar</a>
                <a href="#games">Browse Games</a>
              </div>
            </section>

            <section class="side-card">
              <div class="side-title">What's New</div>
              <div class="side-content">
                Welcome to the Bloxura community. Explore games, meet other players and customize your avatar.
                <p class="side-note">Bloxura Classic</p>
              </div>
            </section>
          </aside>
        </div>
      </div>
    `;

    const friendsBox = host.querySelector('#home-friends');

    try {
      const requests = await run(
        db.from('friend_requests')
          .select('sender_id,receiver_id')
          .eq('status','accepted')
          .or(`sender_id.eq.${me.id},receiver_id.eq.${me.id}`)
      );

      const ids = requests.map(request =>
        request.sender_id === me.id ? request.receiver_id : request.sender_id
      );

      if (!ids.length) {
        friendsBox.innerHTML = `
          <span class="empty-friends">
            You don't have any friends yet. <a href="#friends">Find friends</a>
          </span>
        `;
        return;
      }

      const friends = await run(
        db.from('profiles')
          .select('id,nick,head,torso,legs')
          .in('id',ids)
      );

      friendsBox.innerHTML = friends.map(friend => `
        <a class="friend-card" href="#profile/${encodeURIComponent(friend.nick)}">
          <div class="friend-circle">
            ${avatar({head:friend.head,torso:friend.torso,legs:friend.legs})}
          </div>
          <span class="friend-name">${escapeHTML(friend.nick)}</span>
        </a>
      `).join('');
    } catch (error) {
      friendsBox.textContent = 'Could not load friends: ' + error.message;
    }
  },
