const LIMITS={Belimbing:3,Anggrek:5,Pengkolan:2,Bintaro:2};
const KEY='td_leave_requests_v1';
let requests=JSON.parse(localStorage.getItem(KEY)||'[]'),valid=true;
const $=s=>document.querySelector(s);
const form=$('#leaveForm'),empCanvas=$('#employeeSign'),ctx=empCanvas.getContext('2d');
function save(){localStorage.setItem(KEY,JSON.stringify(requests));renderHR();renderQuota()}
function dateFmt(s){if(!s)return '—';return new Date(s+'T00:00:00').toLocaleDateString('id-ID',{day:'numeric',month:'short',year:'numeric'})}
function days(a,b){if(!a||!b)return 0;return Math.floor((new Date(b+'T00:00:00')-new Date(a+'T00:00:00'))/86400000)+1}
function active(r){return !['Ditolak','Selesai'].includes(r.status)}
function quotaCount(div){return requests.filter(r=>r.division===div&&active(r)).length}
function renderQuota(){$('#quotaList').innerHTML=Object.entries(LIMITS).map(([d,n])=>{let c=quotaCount(d);return `<div class="quota-row"><div>${d}<div class="quota-track"><span style="width:${Math.min(c/n*100,100)}%"></span></div></div><strong>${c} / ${n}</strong></div>`}).join('')}
function checkRules(){let f=new FormData(form),div=f.get('division'),start=f.get('start'),end=f.get('end'),duration=days(start,end),messages=[];
 $('#duration').textContent=duration>0?duration+' hari kalender':'— hari kalender';
 if(start&&end&&duration<=0)messages.push('Tanggal selesai harus sama atau setelah tanggal mulai.');
 if(duration>14)messages.push('Maksimal cuti adalah 14 hari kalender.');
 if(div&&quotaCount(div)>=LIMITS[div])messages.push('Kuota pengajuan aktif divisi '+div+' sudah penuh.');
 if(start&&f.get('nik')){let last=requests.filter(r=>r.nik.toLowerCase()===String(f.get('nik')).toLowerCase()&&r.status==='Disetujui').sort((a,b)=>b.end.localeCompare(a.end))[0];if(last){let earliest=new Date(last.end+'T00:00:00');earliest.setMonth(earliest.getMonth()+3);if(new Date(start+'T00:00:00')<earliest)messages.push('Jeda minimal 3 bulan belum terpenuhi sejak cuti terakhir yang disetujui ('+dateFmt(last.end)+').')}}
 valid=messages.length===0 && !!(div&&start&&end&&duration>0);
 let box=$('#ruleCheck');box.classList.toggle('invalid',messages.length>0);box.querySelector('.check-icon').textContent=messages.length?'!':'✓';box.querySelector('p').textContent=messages.join(' ')||(valid?'Ketentuan awal terpenuhi. Pengajuan akan diperiksa kembali oleh HR.':'Lengkapi divisi dan tanggal untuk memeriksa kelayakan pengajuan.');
 return valid}
form.addEventListener('input',checkRules);form.addEventListener('change',checkRules);
function setupCanvas(c,context){let drawing=false,hasInk=false;function pos(e){let r=c.getBoundingClientRect();return {x:(e.clientX-r.left)*c.width/r.width,y:(e.clientY-r.top)*c.height/r.height}}c.width=c.clientWidth*2;c.height=c.clientHeight*2;context.scale(2,2);context.lineWidth=2.2;context.lineCap='round';context.lineJoin='round';context.strokeStyle='#282720';c.addEventListener('pointerdown',e=>{drawing=true;hasInk=true;c.setPointerCapture(e.pointerId);let p=pos(e);context.beginPath();context.moveTo(p.x,p.y)});c.addEventListener('pointermove',e=>{if(!drawing)return;let p=pos(e);context.lineTo(p.x,p.y);context.stroke()});['pointerup','pointercancel'].forEach(ev=>c.addEventListener(ev,()=>drawing=false));return {hasInk:()=>hasInk,clear:()=>{context.clearRect(0,0,c.width,c.height);hasInk=false},data:()=>c.toDataURL('image/png')}}const employeePad=setupCanvas(empCanvas,ctx);
$('#clearEmployee').onclick=employeePad.clear;
form.addEventListener('submit',e=>{e.preventDefault();if(!checkRules()){toast('Pengajuan belum memenuhi ketentuan. Periksa kembali data dan kuota.');return}if(!employeePad.hasInk()){toast('Tanda tangan pengaju wajib dilengkapi.');return}
 let f=Object.fromEntries(new FormData(form).entries());let r={...f,id:Date.now().toString(),duration:days(f.start,f.end),status:'Menunggu HR',created:new Date().toISOString(),employeeSignature:employeePad.data(),directorSignature:'',note:''};requests.unshift(r);save();form.reset();employeePad.clear();checkRules();toast('Pengajuan berhasil. Surat pengajuan cuti telah dibuat.');showApplicantLetter(r);});
function toast(t){let el=$('#toast');el.textContent=t;el.classList.remove('hidden');setTimeout(()=>el.classList.add('hidden'),3500)}
function renderHR(){let q=($('#searchInput')?.value||'').toLowerCase(),st=$('#statusFilter')?.value||'';let filtered=requests.filter(r=>(!st||r.status===st)&&(`${r.name} ${r.nik}`.toLowerCase().includes(q)));$('#statTotal').textContent=requests.length;$('#statPending').textContent=requests.filter(r=>r.status==='Menunggu HR').length;$('#statApproved').textContent=requests.filter(r=>r.status==='Disetujui').length;$('#statRejected').textContent=requests.filter(r=>r.status==='Ditolak').length;$('#requestsBody').innerHTML=filtered.map(r=>`<tr><td><b>${esc(r.name)}</b><small>${esc(r.nik)}</small></td><td>${esc(r.division)}</td><td>${dateFmt(r.start)} – ${dateFmt(r.end)}</td><td>${r.duration} hari</td><td><span class="pill ${r.status==='Disetujui'?'approved':r.status==='Ditolak'?'rejected':''}">${r.status}</span></td><td><button class="action-btn" onclick="detail('${r.id}')">Detail</button>${r.status==='Menunggu HR'?`<button class="action-btn" onclick="approve('${r.id}')">Setujui</button><button class="action-btn" onclick="rejectReq('${r.id}')">Tolak</button>`:''}</td></tr>`).join('');$('#emptyState').classList.toggle('hidden',filtered.length>0)}
function esc(s){return String(s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
$('#searchInput').addEventListener('input',renderHR);$('#statusFilter').addEventListener('change',renderHR);

function showApplicantLetter(r){
 const nomor=`CUTI/TD/${r.created.slice(0,10).replaceAll('-','')}/${r.id.slice(-4)}`;
 $('#detailContent').innerHTML=`<div style="text-align:center;border-bottom:2px solid #b38a45;padding-bottom:14px;margin-bottom:18px"><img src="images/logo-tiga-display.webp" alt="Logo Tiga Display" style="max-width:250px;width:70%;height:auto"><div style="font-size:10px;letter-spacing:.15em;color:#8b682f">CV TIGA DISPLAY</div></div>
 <div style="text-align:right;font-size:11px;color:#777">Nomor: ${nomor}<br>Tanggal: ${dateFmt(r.created.slice(0,10))}</div>
 <h2 style="font-family:Playfair Display;text-align:center">SURAT PENGAJUAN CUTI</h2>
 <p>Dengan hormat, saya yang bertanda tangan di bawah ini:</p>
 <table style="width:100%;font-size:12px">${[['Nama',r.name],['NIK / ID Karyawan',r.nik],['Jabatan',r.position],['Divisi',r.division],['Nomor WhatsApp',r.phone]].map(([a,b])=>`<tr><td style="padding:6px;width:38%">${a}</td><td>: ${esc(b)}</td></tr>`).join('')}</table>
 <p>Dengan ini mengajukan cuti dengan rincian:</p>
 <table style="width:100%;font-size:12px">${[['Tanggal mulai',dateFmt(r.start)],['Tanggal selesai',dateFmt(r.end)],['Durasi',r.duration+' hari kalender'],['Alasan',r.reason||'—']].map(([a,b])=>`<tr><td style="padding:6px;width:38%">${a}</td><td>: ${esc(b)}</td></tr>`).join('')}</table>
 <p>Demikian permohonan ini saya sampaikan. Besar harapan saya agar permohonan cuti ini dapat dipertimbangkan dan disetujui.</p>
 <div style="display:flex;justify-content:space-between;gap:18px;text-align:center;margin-top:30px;font-size:11px"><div style="width:48%">Pemohon,<br><img src="${r.employeeSignature}" style="width:100%;height:65px;object-fit:contain"><b>${esc(r.name)}</b></div><div style="width:48%">Mengetahui,<br><div style="height:65px"></div><b>Sarwoto</b><br>Direktur Utama</div></div>
 <div style="margin-top:20px;padding:10px;background:#f8f3e9;color:#806333;font-size:11px;text-align:center"><b>STATUS: ${esc(r.status.toUpperCase())}</b><br>Surat permohonan ini bukan bukti bahwa cuti telah disetujui.</div>
 <div class="modal-actions"><button class="primary-btn" style="width:auto;margin:0" onclick="printLetter('${r.id}')">Cetak / Simpan PDF</button><button class="outline-btn" onclick="document.getElementById('detailModal').classList.add('hidden')">Tutup</button></div>`;
 $('#detailModal').classList.remove('hidden');
}

function detail(id){let r=requests.find(x=>x.id===id);if(!r)return;$('#detailContent').innerHTML=`<span class="eyebrow">RINCIAN PENGAJUAN</span><h2 style="font-family:Playfair Display;font-size:27px">${esc(r.name)}</h2><span class="pill">${r.status}</span><div class="detail-grid">${[['NIK',r.nik],['Nomor WhatsApp',r.phone],['Divisi',r.division],['Jabatan',r.position],['Tanggal mulai',dateFmt(r.start)],['Tanggal selesai',dateFmt(r.end)],['Durasi',r.duration+' hari'],['Alasan',r.reason||'—']].map(([a,b])=>`<div class="detail-item"><small>${a}</small><b>${esc(b)}</b></div>`).join('')}</div><h3>Tanda tangan pengaju</h3><img src="${r.employeeSignature}" style="width:100%;height:90px;object-fit:contain;border:1px solid #eee"><h3>Direktur Utama — Sarwoto</h3>${r.directorSignature?`<img src="${r.directorSignature}" style="width:100%;height:90px;object-fit:contain;border:1px solid #eee">`:'<p style="color:#999">Belum tersedia pada data demo.</p>'}<div class="modal-actions"><button class="outline-btn" onclick="printLetter('${r.id}')">Cetak surat / PDF</button><button class="outline-btn" onclick="sendWA('${r.id}')">Kirim WhatsApp</button></div>`;$('#detailModal').classList.remove('hidden')}
window.detail=detail;
function approve(id){let r=requests.find(x=>x.id===id);if(!r)return;if(quotaCount(r.division)>LIMITS[r.division]){toast('Kuota divisi sudah penuh.');return}r.status='Disetujui';r.approved=new Date().toISOString();save();toast('Status pengajuan diperbarui menjadi Disetujui.')}
function rejectReq(id){let r=requests.find(x=>x.id===id);if(!r)return;let reason=prompt('Alasan penolakan (opsional):');if(reason===null)return;r.status='Ditolak';r.note=reason;save();toast('Pengajuan ditolak.')}
window.approve=approve;window.rejectReq=rejectReq;
function printLetter(id){
 let r=requests.find(x=>x.id===id);if(!r)return;
 let nomor=`CUTI/TD/${r.created.slice(0,10).replaceAll('-','')}/${r.id.slice(-4)}`;
 let w=window.open('','_blank');if(!w){toast('Izinkan pop-up browser untuk mencetak surat.');return}
 w.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>Surat Pengajuan Cuti</title><style>
 body{font:13px Arial;padding:40px 55px;line-height:1.65;color:#222;max-width:800px;margin:auto}.head{text-align:center;border-bottom:2px solid #b38a45;padding-bottom:14px;margin-bottom:20px}.head img{max-width:250px;width:70%;height:auto}.right{text-align:right;font-size:11px;color:#666}h2{text-align:center;font-size:18px}table{width:100%;border-collapse:collapse}td{padding:6px 8px;vertical-align:top}.sign{display:flex;justify-content:space-between;text-align:center;margin-top:40px}.sign>div{width:45%}.sign img{height:65px;width:100%;object-fit:contain}.status{margin-top:22px;padding:10px;background:#f8f3e9;text-align:center;font-size:11px;color:#806333}@media print{body{padding:18mm}}</style></head><body>
 <div class="head"><img src="images/logo-tiga-display.webp"><div style="font-size:10px;letter-spacing:2px">CV TIGA DISPLAY</div></div><div class="right">Nomor: ${nomor}<br>Tanggal: ${dateFmt(r.created.slice(0,10))}</div><h2>SURAT PENGAJUAN CUTI</h2>
 <p>Dengan hormat, saya yang bertanda tangan di bawah ini:</p><table>${[['Nama',r.name],['NIK / ID Karyawan',r.nik],['Jabatan',r.position],['Divisi',r.division],['Nomor WhatsApp',r.phone]].map(([a,b])=>`<tr><td style="width:38%">${a}</td><td>: ${esc(b)}</td></tr>`).join('')}</table>
 <p>Dengan ini mengajukan cuti dengan rincian:</p><table>${[['Tanggal mulai',dateFmt(r.start)],['Tanggal selesai',dateFmt(r.end)],['Durasi',r.duration+' hari kalender'],['Alasan',r.reason||'—']].map(([a,b])=>`<tr><td style="width:38%">${a}</td><td>: ${esc(b)}</td></tr>`).join('')}</table>
 <p>Demikian permohonan ini saya sampaikan. Besar harapan saya agar permohonan cuti ini dapat dipertimbangkan dan disetujui.</p>
 <div class="sign"><div>Pemohon,<br><img src="images/logo-tiga-display.webp" style="visibility:hidden"><br><b>${esc(r.name)}</b></div><div>Mengetahui,<br><div style="height:65px"></div><b>Sarwoto</b><br>Direktur Utama</div></div><div class="status"><b>STATUS: ${esc(r.status.toUpperCase())}</b><br>Surat permohonan ini bukan bukti bahwa cuti telah disetujui.</div>
 <script>window.onload=()=>window.print()<\/script></body></html>`);w.document.close()
}
window.printLetter=printLetter;
function sendWA(id){let r=requests.find(x=>x.id===id);if(!r)return;let phone=r.phone.replace(/\D/g,'');if(phone.startsWith('0'))phone='62'+phone.slice(1);let msg=`Halo ${r.name}, status pengajuan cuti Anda di CV Tiga Display: ${r.status}. Periode: ${dateFmt(r.start)} sampai ${dateFmt(r.end)}.`;window.open(`https://wa.me/${phone}?text=${encodeURIComponent(msg)}`,'_blank')}
window.sendWA=sendWA;
$('#exportCsv').onclick=()=>{let rows=[['Nama','NIK','Divisi','Jabatan','WhatsApp','Mulai','Selesai','Durasi','Status','Alasan'],...requests.map(r=>[r.name,r.nik,r.division,r.position,r.phone,r.start,r.end,r.duration,r.status,r.reason])];let csv=rows.map(row=>row.map(v=>'"'+String(v??'').replace(/"/g,'""')+'"').join(',')).join('\n');let a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'}));a.download='rekap-cuti-tiga-display.csv';a.click();URL.revokeObjectURL(a.href)};
$('#clearDemo').onclick=()=>{if(confirm('Hapus seluruh data pengajuan pada browser ini?')){requests=[];save();toast('Data demo dihapus.')}};
document.querySelectorAll('.nav-btn').forEach(b=>b.onclick=()=>{document.querySelectorAll('.nav-btn').forEach(x=>x.classList.remove('active'));b.classList.add('active');$('#employeeView').classList.toggle('hidden',b.dataset.view!=='employee');$('#hrView').classList.toggle('hidden',b.dataset.view!=='hr');if(b.dataset.view==='hr')renderHR()});
$('#closeModal').onclick=()=>$('#detailModal').classList.add('hidden');$('#detailModal').addEventListener('click',e=>{if(e.target.id==='detailModal')$('#detailModal').classList.add('hidden')});
$('#year').textContent=new Date().getFullYear();renderQuota();renderHR();checkRules();

