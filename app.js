const euro = new Intl.NumberFormat('el-GR', { style: 'currency', currency: 'EUR' });

const defaultTiles = [
  { id:'fuel', title:'Καύσιμα', icon:'⛽', color:'#93c5fd' },
  { id:'supermarket', title:'Σούπερ Μάρκετ', icon:'🛒', color:'#86efac' },
  { id:'delivery', title:'Delivery & Εστίαση', icon:'🍔', color:'#fdba74' },
  { id:'coffee', title:'Καφές', icon:'☕', color:'#fcd34d' },
  { id:'bills', title:'Λογαριασμοί', icon:'🧾', color:'#c4b5fd' },
  { id:'health', title:'Υγεία', icon:'💊', color:'#fda4af' },
  { id:'shopping', title:'Αγορές', icon:'🛍️', color:'#67e8f9' },
  { id:'savings', title:'Αποταμίευση', icon:'🐷', color:'#f9a8d4' }
];

const defaultTransactions = [
  { title:'Σκλαβενίτης', amount:-42.30, category:'supermarket', date:'Σήμερα' },
  { title:'Shell', amount:-55.00, category:'fuel', date:'Χθες' },
  { title:'efood', amount:-18.40, category:'delivery', date:'Χθες' },
  { title:'Μισθός', amount:1600, category:'income', date:'1 Ιουνίου' },
  { title:'Coffee Island', amount:-3.80, category:'coffee', date:'Σήμερα' }
];

let tiles = JSON.parse(localStorage.getItem('mp_tiles') || 'null') || defaultTiles;
let transactions = JSON.parse(localStorage.getItem('mp_transactions') || 'null') || defaultTransactions;

const grid = document.getElementById('tileGrid');
const txList = document.getElementById('transactions');
const balanceEl = document.getElementById('balance');
const incomeEl = document.getElementById('income');
const expensesEl = document.getElementById('expenses');
const insightText = document.getElementById('insightText');
const dialog = document.getElementById('txDialog');
const categoryInput = document.getElementById('categoryInput');

function save(){
  localStorage.setItem('mp_tiles', JSON.stringify(tiles));
  localStorage.setItem('mp_transactions', JSON.stringify(transactions));
}
function sumForCategory(id){
  return transactions.filter(t => t.category === id && t.amount < 0).reduce((s,t)=>s+Math.abs(t.amount),0);
}
function renderTiles(){
  grid.innerHTML = '';
  tiles.forEach((tile, index) => {
    const amount = tile.id === 'savings' ? 220 : sumForCategory(tile.id);
    const el = document.createElement('button');
    el.className = 'tile';
    el.draggable = true;
    el.style.background = `linear-gradient(145deg, ${tile.color}, #fff7ed)`;
    el.innerHTML = `
      <div class="tile-top"><span class="icon">${tile.icon}</span><span class="drag">⋮⋮</span></div>
      <h4>${tile.title}</h4>
      <div class="amount">${euro.format(amount)}</div>
      <div class="trend">Μηνιαίο σύνολο</div>`;
    el.addEventListener('dragstart', e => e.dataTransfer.setData('text/plain', index));
    el.addEventListener('dragover', e => e.preventDefault());
    el.addEventListener('drop', e => {
      e.preventDefault();
      const from = Number(e.dataTransfer.getData('text/plain'));
      const [moved] = tiles.splice(from, 1);
      tiles.splice(index, 0, moved);
      save(); render();
    });
    grid.appendChild(el);
  });
}
function renderTransactions(){
  txList.innerHTML = '';
  transactions.slice(0,6).forEach(t => {
    const tile = tiles.find(x=>x.id===t.category) || { icon:'💶', title:'Έσοδο' };
    const row = document.createElement('div');
    row.className = 'tx';
    row.innerHTML = `<div class="tx-left"><span class="tx-icon">${tile.icon}</span><div><h4>${t.title}</h4><p>${tile.title || 'Έσοδο'} • ${t.date}</p></div></div><b>${t.amount < 0 ? '-' : '+'}${euro.format(Math.abs(t.amount))}</b>`;
    txList.appendChild(row);
  });
}
function renderSummary(){
  const income = transactions.filter(t=>t.amount>0).reduce((s,t)=>s+t.amount,0);
  const expenses = transactions.filter(t=>t.amount<0).reduce((s,t)=>s+Math.abs(t.amount),0);
  balanceEl.textContent = euro.format(income - expenses);
  incomeEl.textContent = euro.format(income);
  expensesEl.textContent = euro.format(expenses);
  const top = tiles.map(t=>({ ...t, total: sumForCategory(t.id) })).sort((a,b)=>b.total-a.total)[0];
  insightText.textContent = top && top.total > 0 ? `Το μεγαλύτερο έξοδο σου είναι: ${top.title} (${euro.format(top.total)}).` : 'Πρόσθεσε συναλλαγές για να δεις χρήσιμα insights.';
}
function fillCategories(){
  categoryInput.innerHTML = tiles.filter(t=>t.id!=='savings').map(t=>`<option value="${t.id}">${t.icon} ${t.title}</option>`).join('');
}
function render(){ renderTiles(); renderTransactions(); renderSummary(); fillCategories(); }

document.getElementById('addBtn').addEventListener('click', () => dialog.showModal());
document.getElementById('saveTx').addEventListener('click', (e) => {
  e.preventDefault();
  const title = document.getElementById('titleInput').value.trim() || 'Νέα συναλλαγή';
  const amount = Math.abs(Number(document.getElementById('amountInput').value || 0));
  if(!amount) return;
  transactions.unshift({ title, amount:-amount, category:categoryInput.value, date:'Σήμερα' });
  document.getElementById('titleInput').value = '';
  document.getElementById('amountInput').value = '';
  save(); dialog.close(); render();
});
document.getElementById('resetBtn').addEventListener('click', () => {
  localStorage.removeItem('mp_tiles'); localStorage.removeItem('mp_transactions');
  tiles = [...defaultTiles]; transactions = [...defaultTransactions]; render();
});

if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js');
render();
