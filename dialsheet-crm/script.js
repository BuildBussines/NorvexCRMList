const STORE_KEY = "dialsheet_leads_v1";
const STAGES = [
  {key:"new", label:"New"},
  {key:"calling", label:"Cold Calling"},
  {key:"followup", label:"Follow-up"},
  {key:"won", label:"Converted"},
  {key:"lost", label:"Lost"}
];

function load(){
  try{
    const raw = localStorage.getItem(STORE_KEY);
    return raw ? JSON.parse(raw) : sampleData();
  }catch(e){ return sampleData(); }
}
function save(){ localStorage.setItem(STORE_KEY, JSON.stringify(leads)); }

function sampleData(){
  return [
    {id:cid(), name:"Ahmed Raza", phone:"0300-1234567", email:"", source:"Cold Call", status:"new", notes:"", createdAt:Date.now()},
    {id:cid(), name:"Sara Khan", phone:"0321-9876543", email:"sara@example.com", source:"Referral", status:"calling", notes:"Interested, call back Thu.", createdAt:Date.now()},
    {id:cid(), name:"Bilal Aslam", phone:"0333-4455667", email:"", source:"Website", status:"followup", notes:"Sent quote, waiting reply.", createdAt:Date.now()},
    {id:cid(), name:"Hina Tariq", phone:"0345-1122334", email:"", source:"Social Media", status:"won", notes:"Signed up.", createdAt:Date.now()}
  ];
}
function cid(){ return Math.random().toString(36).slice(2,10); }

let leads = load();

function stageIndex(key){ return STAGES.findIndex(s=>s.key===key); }

function render(){
  const q = document.getElementById('search').value.trim().toLowerCase();
  const board = document.getElementById('board');
  board.innerHTML = "";

  STAGES.forEach(stage=>{
    const items = leads.filter(l=>{
      if(l.status !== stage.key) return false;
      if(!q) return true;
      return l.name.toLowerCase().includes(q) || l.phone.toLowerCase().includes(q);
    });

    const col = document.createElement('div');
    col.className = 'col';
    col.dataset.status = stage.key;

    col.innerHTML = `
      <div class="col-head">
        <span class="title">${stage.label}</span>
        <span class="count">${items.length}</span>
      </div>
      <div class="col-body" id="body-${stage.key}"></div>
    `;
    board.appendChild(col);

    const body = col.querySelector('.col-body');
    if(items.length === 0){
      body.innerHTML = `<div class="empty">no leads here</div>`;
      return;
    }

    items.sort((a,b)=>b.createdAt-a.createdAt).forEach(lead=>{
      const idx = stageIndex(lead.status);
      const card = document.createElement('div');
      card.className = 'card';
      card.onclick = (e)=>{ if(e.target.closest('.moves')) return; openForm(lead.id); };

      const prevBtn = idx > 0 ? `<button onclick="event.stopPropagation(); moveLead('${lead.id}',-1)">←</button>` : `<span></span>`;
      const nextBtn = idx < STAGES.length-1 ? `<button onclick="event.stopPropagation(); moveLead('${lead.id}',1)">→</button>` : `<span></span>`;

      card.innerHTML = `
        <div class="name">${escapeHtml(lead.name)}</div>
        <div class="phone">${escapeHtml(lead.phone)}</div>
        <div class="meta">
          <span class="source">${escapeHtml(lead.source)}</span>
          <span class="moves">${prevBtn}${nextBtn}</span>
        </div>
      `;
      body.appendChild(card);
    });
  });

  renderStats();
}

function renderStats(){
  const total = leads.length;
  const won = leads.filter(l=>l.status==='won').length;
  const hot = leads.filter(l=>l.status==='calling' || l.status==='followup').length;
  const lost = leads.filter(l=>l.status==='lost').length;
  const rate = total ? Math.round((won/total)*100) : 0;

  const stats = [
    {num:total, lbl:'Total Leads', cls:''},
    {num:hot, lbl:'Being Worked', cls:'hot'},
    {num:won, lbl:'Converted', cls:'won'},
    {num:lost, lbl:'Lost', cls:''},
    {num:rate+'%', lbl:'Win Rate', cls:''}
  ];
  document.getElementById('stats').innerHTML = stats.map(s=>`
    <div class="stat ${s.cls}">
      <div class="num">${s.num}</div>
      <div class="lbl">${s.lbl}</div>
    </div>
  `).join('');
}

function moveLead(id, dir){
  const lead = leads.find(l=>l.id===id);
  if(!lead) return;
  const idx = stageIndex(lead.status) + dir;
  if(idx < 0 || idx >= STAGES.length) return;
  lead.status = STAGES[idx].key;
  save(); render();
}

function openForm(id){
  document.getElementById('leadForm').reset();
  document.getElementById('deleteBtn').style.display = id ? 'inline' : 'none';
  document.getElementById('modalTitle').textContent = id ? 'Edit Lead' : 'New Lead';
  document.getElementById('leadId').value = id || '';

  if(id){
    const lead = leads.find(l=>l.id===id);
    document.getElementById('fName').value = lead.name;
    document.getElementById('fPhone').value = lead.phone;
    document.getElementById('fEmail').value = lead.email;
    document.getElementById('fSource').value = lead.source;
    document.getElementById('fStatus').value = lead.status;
    document.getElementById('fNotes').value = lead.notes;
  } else {
    document.getElementById('fStatus').value = 'new';
  }
  document.getElementById('overlay').classList.add('open');
}
function closeForm(){ document.getElementById('overlay').classList.remove('open'); }

function saveLead(e){
  e.preventDefault();
  const id = document.getElementById('leadId').value;
  const data = {
    name: document.getElementById('fName').value.trim(),
    phone: document.getElementById('fPhone').value.trim(),
    email: document.getElementById('fEmail').value.trim(),
    source: document.getElementById('fSource').value,
    status: document.getElementById('fStatus').value,
    notes: document.getElementById('fNotes').value.trim()
  };
  if(id){
    const lead = leads.find(l=>l.id===id);
    Object.assign(lead, data);
  } else {
    leads.push({id:cid(), createdAt:Date.now(), ...data});
  }
  save(); closeForm(); render();
}

function deleteLead(){
  const id = document.getElementById('leadId').value;
  leads = leads.filter(l=>l.id!==id);
  save(); closeForm(); render();
}

function escapeHtml(str){
  const d = document.createElement('div');
  d.textContent = str;
  return d.innerHTML;
}

document.getElementById('overlay').addEventListener('click', (e)=>{
  if(e.target.id === 'overlay') closeForm();
});

render();
