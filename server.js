const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const PORT = Number(process.env.PORT || 5000);
const ROOT = __dirname;
const DATA_DIR = path.join(ROOT, 'data');
const DATA_FILE = path.join(DATA_DIR, 'health-data.json');
fs.mkdirSync(DATA_DIR, { recursive: true });
if (!fs.existsSync(DATA_FILE)) fs.writeFileSync(DATA_FILE, JSON.stringify({ records: [], vitals: [], audit: [] }, null, 2));

const readData = () => {
  const data = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
  data.records ||= []; data.vitals ||= []; data.audit ||= [];
  for (const item of [...data.records, ...data.vitals]) { item.version ||= 1; item.updatedAt ||= item.createdAt || new Date().toISOString(); }
  return data;
};
const writeData = data => fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
const send = (res, status, body, type='application/json; charset=utf-8') => {
  res.writeHead(status, { 'Content-Type': type, 'X-Content-Type-Options':'nosniff', 'Cache-Control':'no-store' });
  res.end(type.startsWith('application/json') ? JSON.stringify(body) : body);
};
const readBody = req => new Promise((resolve,reject)=>{ let raw=''; req.on('data', chunk=>{ raw+=chunk; if(raw.length>1_000_000) req.destroy(); }); req.on('end',()=>{ try { resolve(raw ? JSON.parse(raw) : {}); } catch(e) { reject(e); } }); req.on('error',reject); });
const audit = (data, action, kind, item, actor='local-user', details={}) => { data.audit.unshift({ id:crypto.randomUUID(), action, kind, itemId:item.id, version:item.version, actor, details, at:new Date().toISOString() }); data.audit=data.audit.slice(0,5000); };
const safeRecord = body => ({ title:String(body.title||'').trim().slice(0,120), type:String(body.type||'Other').slice(0,40), date:body.date || new Date().toISOString().slice(0,10), doctor:String(body.doctor||'').slice(0,100), notes:String(body.notes||'').slice(0,2000) });
const safeVital = body => ({ type:String(body.type||''), value:Number(body.value), unit:String(body.unit||'').slice(0,20), date:body.date || new Date().toISOString().slice(0,10) });
const allowedVitals=['Blood pressure','Heart rate','Temperature','Weight','SpO2'];
const server = http.createServer(async (req,res) => {
  const url = new URL(req.url, \`http://\${req.headers.host || 'localhost'}\`);
  try {
    if (url.pathname.startsWith('/api/')) {
      let data = readData();
      if (req.method === 'GET' && url.pathname === '/api/data') return send(res,200,data);
      if (req.method === 'GET' && url.pathname === '/api/sync/status') return send(res,200,{serverTime:new Date().toISOString(),recordCount:data.records.length,vitalCount:data.vitals.length});
      if (req.method === 'POST' && url.pathname === '/api/records') {
        const body=await readBody(req); data=readData(); const fields=safeRecord(body);
        if(!fields.title) return send(res,400,{error:'Record title is required'});
        const item={id:crypto.randomUUID(),...fields,version:1,createdAt:new Date().toISOString(),updatedAt:new Date().toISOString()};
        data.records.unshift(item); audit(data,'created','record',item); writeData(data); return send(res,201,item);
      }
      if (req.method === 'POST' && url.pathname === '/api/vitals') {
        const body=await readBody(req); data=readData(); const fields=safeVital(body);
        if(!allowedVitals.includes(fields.type)||body.value===''||!Number.isFinite(fields.value)) return send(res,400,{error:'Choose a valid vital and numeric value'});
        const item={id:crypto.randomUUID(),...fields,version:1,createdAt:new Date().toISOString(),updatedAt:new Date().toISOString()};
        data.vitals.unshift(item); audit(data,'created','vital',item); writeData(data); return send(res,201,item);
      }
      const match=url.pathname.match(/^\/api\/(records|vitals)\/([^/]+)$/);
      if(match) {
        const kind=match[1]==='records'?'record':'vital', collection=kind==='record'?data.records:data.vitals;
        const id=decodeURIComponent(match[2]), index=collection.findIndex(x=>x.id===id), current=collection[index];
        if(!current) return send(res,404,{error:'Entry not found'});
        if(req.method==='PUT') {
          const body=await readBody(req); data=readData(); const latestCollection=kind==='record'?data.records:data.vitals; const latestIndex=latestCollection.findIndex(x=>x.id===id); const latest=latestCollection[latestIndex]; if(!latest) return send(res,404,{error:'Entry not found'}); const baseVersion=Number(body.baseVersion);
          if(baseVersion!==latest.version) return send(res,409,{error:'This entry changed on the server.',conflict:true,current:latest});
          const fields=kind==='record'?safeRecord(body):safeVital(body);
          if(kind==='record'&&!fields.title) return send(res,400,{error:'Record title is required'});
          if(kind==='vital'&&(!allowedVitals.includes(fields.type)||!Number.isFinite(fields.value))) return send(res,400,{error:'Choose a valid vital and numeric value'});
          const updated={...latest,...fields,version:latest.version+1,updatedAt:new Date().toISOString()};
          latestCollection[latestIndex]=updated; audit(data,'updated',kind,updated,body.actor||'local-user',{fromVersion:latest.version}); writeData(data); return send(res,200,updated);
        }
        if(req.method==='DELETE') {
          const body=await readBody(req); data=readData(); const latestCollection=kind==='record'?data.records:data.vitals; const latestIndex=latestCollection.findIndex(x=>x.id===id); const latest=latestCollection[latestIndex]; if(!latest) return send(res,404,{error:'Entry not found'}); const baseVersion=Number(body.baseVersion);
          if(baseVersion!==latest.version) return send(res,409,{error:'This entry changed on the server.',conflict:true,current:latest});
          latestCollection.splice(latestIndex,1); audit(data,'deleted',kind,latest,body.actor||'local-user'); writeData(data); return send(res,200,{ok:true,deleted:latest});
        }
      }
      if(req.method==='POST'&&url.pathname==='/api/sync') {
        const body=await readBody(req); data=readData();
        if(!Array.isArray(body.changes)) return send(res,400,{error:'changes must be an array'});
        const results=[];
        for(const change of body.changes) {
          const kind=change.kind==='vital'?'vital':'record', collection=kind==='record'?data.records:data.vitals;
          if(change.operation==='create') {
            const fields=kind==='record'?safeRecord(change.payload||{}):safeVital(change.payload||{});
            if((kind==='record'&&!fields.title)||(kind==='vital'&&(!allowedVitals.includes(fields.type)||!Number.isFinite(fields.value)))) { results.push({queueId:change.queueId,status:'invalid',message:'Invalid entry'}); continue; }
            const item={id:crypto.randomUUID(),...fields,version:1,createdAt:new Date().toISOString(),updatedAt:new Date().toISOString()};
            collection.unshift(item); audit(data,'created',kind,item,change.actor||'offline-user',{queued:true}); results.push({queueId:change.queueId,status:'synced',item}); continue;
          }
          const index=collection.findIndex(x=>x.id===change.id), current=collection[index];
          if(!current) { results.push({queueId:change.queueId,status:'missing',message:'Entry no longer exists on server'}); continue; }
          if(Number(change.baseVersion)!==current.version) { results.push({queueId:change.queueId,status:'conflict',current,local:change.payload,operation:change.operation}); continue; }
          if(change.operation==='delete') {
            collection.splice(index,1); audit(data,'deleted',kind,current,change.actor||'offline-user',{queued:true}); results.push({queueId:change.queueId,status:'synced',deleted:true});
          } else {
            const fields=kind==='record'?safeRecord(change.payload||{}):safeVital(change.payload||{});
            if((kind==='record'&&!fields.title)||(kind==='vital'&&(!allowedVitals.includes(fields.type)||!Number.isFinite(fields.value)))) { results.push({queueId:change.queueId,status:'invalid',message:'Invalid entry'}); continue; }
            const updated={...current,...fields,version:current.version+1,updatedAt:new Date().toISOString()};
            collection[index]=updated; audit(data,'updated',kind,updated,change.actor||'offline-user',{fromVersion:current.version,queued:true}); results.push({queueId:change.queueId,status:'synced',item:updated});
          }
        }
        writeData(data); return send(res,200,{results});
      }
      if(req.method==='POST'&&url.pathname==='/api/import') {
        const body=await readBody(req); data=readData(); if(!body||!Array.isArray(body.records)||!Array.isArray(body.vitals)) return send(res,400,{error:'Invalid backup format'});
        data.records=body.records; data.vitals=body.vitals; audit(data,'imported','workspace',{id:'workspace',version:1}); writeData(data); return send(res,200,{ok:true});
      }
      return send(res,404,{error:'API route not found'});
    }
    if(req.method!=='GET') return send(res,405,'Method not allowed','text/plain; charset=utf-8');
    const requested=url.pathname==='/'?'index.html':url.pathname.replace(/^\\/+/, '');
    const relative=requested.startsWith('public/')?requested.slice(7):requested;
    const publicRoot=path.resolve(ROOT,'public');
    const file=path.resolve(publicRoot,relative);
    if(!file.startsWith(publicRoot+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()) return send(res,404,'Not found','text/plain; charset=utf-8');
    const ext=path.extname(file),types={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.svg':'image/svg+xml'};
    send(res,200,fs.readFileSync(file),types[ext]||'application/octet-stream');
  } catch(err) { console.error(err); send(res,500,{error:'Internal server error'}); }
});
server.listen(PORT,()=>console.log(\`Dharth HealthTwin running at http://localhost:\${PORT}\`));
