/* BLOXURA CLASSIC CATALOG */
(() => {
  const ITEMS = [
    {id:63690008,name:"Pal Hair",category:"Hair",year:2011,description:"Classic layered hairstyle.",wear:{hair:"Pal Hair"}},
    {id:20573078,name:"Shaggy",category:"Hair",year:2009,description:"Classic messy hairstyle.",wear:{hair:"Shaggy"}},
    {id:1563352,name:"Green Banded Top Hat",category:"Hats",year:2008,description:"Legendary green banded top hat.",wear:{hat:"Green Banded Top Hat"}},
    {id:2972302,name:"Red Banded Top Hat",category:"Hats",year:2009,description:"Classic red banded top hat.",wear:{hat:"Red Banded Top Hat"}},
    {id:89621209,name:"Green Plaid Cap",category:"Hats",year:2012,description:"Green plaid cap.",wear:{hat:"Green Plaid Cap"}},
    {id:1028842,name:"Green Baseball Cap",category:"Hats",year:2007,description:"Classic baseball cap.",wear:{hat:"Green Baseball Cap"}},
    {id:2041991702,name:"8-Bit Green Banded Top Hat",category:"Hats",year:2018,description:"Pixel-art green top hat.",wear:{hat:"8-Bit Green Banded Top Hat"}},
    {id:1360037661,name:"8-Bit Red Banded Top Hat",category:"Hats",year:2017,description:"Pixel-art red top hat.",wear:{hat:"8-Bit Red Banded Top Hat"}},
    {id:6168685211,name:"Old Red Guest Shirt",category:"Shirts",year:2021,description:"Classic Guest-inspired shirt.",wear:{shirt:"Old Red Guest Shirt"}},
    {id:8462676667,name:"Red Classic Roblox R T-Shirt",category:"Shirts",year:2021,description:"Red Roblox R shirt.",wear:{shirt:"Red Classic Roblox R T-Shirt"}},
    {id:7045859867,name:"Blue Classic Roblox R T-Shirt",category:"Shirts",year:2021,description:"Blue Roblox R shirt.",wear:{shirt:"Blue Classic Roblox R T-Shirt"}},
    {id:8462250390,name:"Green Classic Roblox R T-Shirt",category:"Shirts",year:2021,description:"Green Roblox R shirt.",wear:{shirt:"Green Classic Roblox R T-Shirt"}}
  ];

  const CATEGORIES=["All","Hats","Hair","Faces","Accessories","Shirts","Pants"];
  const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const thumb=id=>`https://www.roblox.com/asset-thumbnail/image?assetId=${id}&width=150&height=150&format=png`;

  window.renderBloxuraCatalog=async function(){
    const host=document.querySelector("#app");
    if(!host)return;
    let category="All",selected=null;

    host.innerHTML=`
    <style>
    .bx-catalog{font-family:Arial,sans-serif;color:#333}
    .bx-catalog *{box-sizing:border-box}
    .bx-cat-title{font-size:26px;font-weight:400;margin:0 0 14px;padding-bottom:10px;border-bottom:1px solid #ccc}
    .bx-cat-toolbar{background:#fff;border:1px solid #ccc;padding:12px;margin-bottom:12px;display:flex;gap:9px;flex-wrap:wrap}
    .bx-cat-search{flex:1;min-width:170px;padding:9px;border:1px solid #aaa}
    .bx-cat-sort{padding:9px;border:1px solid #aaa;background:white}
    .bx-cat-tabs{display:flex;gap:5px;flex-wrap:wrap;margin-bottom:12px}
    .bx-cat-tabs button{border:1px solid #aaa;background:#eee;padding:9px 13px;color:#333;cursor:pointer}
    .bx-cat-tabs button.active{background:#dceeff;border-color:#1683c7;color:#12699c}
    .bx-cat-layout{display:grid;grid-template-columns:minmax(0,1fr) 260px;gap:14px;align-items:start}
    .bx-cat-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}
    .bx-cat-card{background:white;border:1px solid #ccc;padding:8px;cursor:pointer;text-align:left;color:#333;min-width:0}
    .bx-cat-card:hover{border-color:#1683c7;box-shadow:0 1px 4px #0002}
    .bx-cat-thumb{height:142px;background:#edf2f7;display:flex;align-items:center;justify-content:center;margin-bottom:8px;overflow:hidden}
    .bx-cat-thumb img{width:100%;height:100%;object-fit:contain}
    .bx-cat-name{font-size:13px;font-weight:bold;display:block;min-height:32px}
    .bx-cat-type{font-size:11px;color:#888;display:block;margin-top:3px}
    .bx-cat-price{font-size:12px;color:#555;display:block;margin-top:7px}
    .bx-cat-detail{background:white;border:1px solid #ccc;padding:13px;position:sticky;top:12px}
    .bx-cat-detail h2{font-size:17px;margin:0 0 9px}
    .bx-cat-detail-img{height:180px;background:#eef3f8;display:flex;align-items:center;justify-content:center;margin-bottom:10px}
    .bx-cat-detail-img img{height:100%;max-width:100%;object-fit:contain}
    .bx-cat-detail p{font-size:12px;line-height:1.5;color:#666}
    .bx-cat-btn{display:block;width:100%;padding:10px;border:0;margin-top:8px;font-weight:bold;cursor:pointer}
    .bx-cat-wear{background:#1683c7;color:white}
    .bx-cat-buy{background:#ddd;color:#777;cursor:not-allowed}
    .bx-cat-note{font-size:11px;color:#888;margin-top:8px;line-height:1.4}
    .bx-cat-empty{background:white;border:1px solid #ccc;padding:30px;text-align:center;color:#888;grid-column:1/-1}
    @media(max-width:900px){.bx-cat-grid{grid-template-columns:repeat(3,minmax(0,1fr))}}
    @media(max-width:650px){.bx-cat-layout{grid-template-columns:1fr}.bx-cat-detail{position:static;order:-1}.bx-cat-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.bx-cat-thumb{height:125px}}
    </style>
    <div class="bx-catalog">
      <h1 class="bx-cat-title">Catalog</h1>
      <div class="bx-cat-toolbar">
        <input class="bx-cat-search" id="bx-cat-search" placeholder="Search the catalog..." type="search">
        <select class="bx-cat-sort" id="bx-cat-sort">
          <option value="featured">Featured</option>
          <option value="az">Name: A to Z</option>
          <option value="oldest">Oldest first</option>
        </select>
      </div>
      <nav class="bx-cat-tabs" id="bx-cat-tabs">
        ${CATEGORIES.map(c=>`<button type="button" data-category="${c}" class="${c==="All"?"active":""}">${c}</button>`).join("")}
      </nav>
      <div class="bx-cat-layout">
        <div class="bx-cat-grid" id="bx-cat-grid"></div>
        <aside class="bx-cat-detail" id="bx-cat-detail">
          <h2>Item Details</h2><p>Select an item to see its preview and information.</p>
        </aside>
      </div>
    </div>`;

    const grid=host.querySelector("#bx-cat-grid");
    const detail=host.querySelector("#bx-cat-detail");

    function filtered(){
      const term=host.querySelector("#bx-cat-search").value.trim().toLowerCase();
      const sort=host.querySelector("#bx-cat-sort").value;
      let list=ITEMS.filter(i=>(category==="All"||i.category===category)&&
        (i.name.toLowerCase().includes(term)||i.category.toLowerCase().includes(term)));
      if(sort==="az")list.sort((a,b)=>a.name.localeCompare(b.name));
      if(sort==="oldest")list.sort((a,b)=>a.year-b.year);
      return list;
    }

    function showDetails(item){
      selected=item;
      detail.innerHTML=`
        <h2>Item Details</h2>
        <div class="bx-cat-detail-img"><img src="${thumb(item.id)}" alt="${esc(item.name)}"></div>
        <b>${esc(item.name)}</b>
        <p>${esc(item.description)}</p>
        <p><b>Type:</b> ${esc(item.category)}<br><b>Classic release:</b> ${item.year}<br><b>Price:</b> Not for sale on Bloxura yet</p>
        <button class="bx-cat-btn bx-cat-wear" id="bx-cat-wear">Wear</button>
        <button class="bx-cat-btn bx-cat-buy" disabled>Buy · Coming soon</button>
        <div class="bx-cat-note">Purchases are not enabled yet.</div>`;

      host.querySelector("#bx-cat-wear").onclick=async()=>{
        const button=host.querySelector("#bx-cat-wear");
        const me=window.bloxuraCurrentUser;
        const db=window.bloxuraSupabase;
        if(!me||!db){button.textContent="Log in to wear";return;}
        button.disabled=true;
        button.textContent="Saving...";
        const config={...(me.avatarConfig||{}),...item.wear,name:"Custom Avatar"};
        try{
          const {error}=await db.from("profiles").update({avatar_config:config}).eq("id",me.id);
          if(error)throw error;
          me.avatarConfig=config;
          button.textContent="Wearing ✓";
        }catch(error){
          button.disabled=false;
          button.textContent="Wear";
          alert("Could not save this item: "+error.message);
        }
      };
    }

    function renderGrid(){
      const list=filtered();
      grid.innerHTML=list.length?list.map(item=>`
        <button type="button" class="bx-cat-card" data-item-id="${item.id}">
          <span class="bx-cat-thumb">
            <img loading="lazy" src="${thumb(item.id)}" alt=""
              onerror="this.style.display='none';this.nextElementSibling.hidden=false">
            <span hidden>▧</span>
          </span>
          <span class="bx-cat-name">${esc(item.name)}</span>
          <span class="bx-cat-type">${esc(item.category)}</span>
          <span class="bx-cat-price">Classic item</span>
        </button>`).join(""):`<div class="bx-cat-empty">No items found.</div>`;
      grid.querySelectorAll("[data-item-id]").forEach(card=>{
        card.onclick=()=>{
          const item=ITEMS.find(i=>String(i.id)===card.dataset.itemId);
          if(item)showDetails(item);
        };
      });
      if(selected&&list.some(i=>i.id===selected.id))showDetails(selected);
    }

    host.querySelector("#bx-cat-tabs").onclick=e=>{
      const button=e.target.closest("[data-category]");
      if(!button)return;
      category=button.dataset.category;
      host.querySelectorAll("#bx-cat-tabs button").forEach(b=>b.classList.toggle("active",b===button));
      selected=null;
      detail.innerHTML="<h2>Item Details</h2><p>Select an item to see its preview and information.</p>";
      renderGrid();
    };
    host.querySelector("#bx-cat-search").oninput=renderGrid;
    host.querySelector("#bx-cat-sort").onchange=renderGrid;
    renderGrid();
  };
})();
