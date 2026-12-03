const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {romeDate,weekDates,occurrenceDate,upcoming,coverage}=require('../calendar.js');
const {validate,validInstant}=require('./catalog-tools.cjs');
const root=path.resolve(__dirname,'..'),data=JSON.parse(fs.readFileSync(path.join(root,'catalog.json')));
assert.equal(weekDates(new Date('2026-12-31T12:00:00Z'))[6],'2027-01-06');
assert.equal(romeDate(new Date('2026-10-24T22:30:00Z')),'2026-10-25');
assert.equal(weekDates(new Date('2026-10-24T12:00:00Z'))[2],'2026-10-26');
assert.equal(occurrenceDate('2026-10-13T23:30:00Z'),'2026-10-14');
assert.equal(upcoming('2026-10-12T20:30:00+02:00',{},new Date('2026-10-13T07:00:00Z')),false);
assert.equal(upcoming('2026-10-13',{},new Date('2026-10-13T07:00:00Z')),true);
assert.equal(upcoming('2026-10-13T09:00:00+02:00',{occurrenceEnds:{'2026-10-13T09:00:00+02:00':'2026-10-13T10:00:00+02:00'}},new Date('2026-10-13T09:00:00Z')),false);
assert(validInstant('2026-10-25T16:00:00+01:00'));
assert(!validInstant('2026-10-25T16:00:00+02:00'));
assert(!validInstant('2026-02-30T16:00:00+01:00'));
validate(data,root);
function invalid(mutate,pattern){const copy=structuredClone(data);mutate(copy);assert.throws(()=>validate(copy,root),pattern);}
invalid(d=>delete d.events[0].illustration,/illustrazione/);
invalid(d=>d.events[0].organizationId='inesistente',/organizzatore/);
invalid(d=>d.events[0].occurrences.push(d.events[0].occurrences[0]),/duplicat/);
invalid(d=>d.events.push({...d.events[0],id:'duplicato-con-id-diverso'}),/evento\/luogo/);
invalid(d=>d.events[0].occurrenceEnds={[d.events[0].occurrences[0]]:'2020-01-01T10:00:00+01:00'},/fine evento/);
invalid(d=>d.events[0].occurrences=['2026-02-30'],/data/);
invalid(d=>d.events[0].officialImage={status:'approved'},/metadati/);
invalid(d=>d.events[0].participationType='course',/corso/);
const ctx=vm.createContext({});vm.runInContext(fs.readFileSync(path.join(root,'daily-catalog.js'),'utf8'),ctx);
assert.equal(vm.runInContext('DATA.verifiedEvents.length',ctx),data.events.filter(e=>e.status==='published'&&!e.isExample).length);
assert.equal(coverage(data.events,new Date('2026-10-18T00:00:00+02:00')).length,13);
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');assert(!/src="(?:data|verified|revision|details|remaining)\.js/.test(html));
const navCtx=vm.createContext({});vm.runInContext(fs.readFileSync(path.join(root,'luoghi.js'),'utf8')+';this.L=LUOGHI',navCtx);
navCtx.L.places.forEach((p,i)=>assert(p.id===i,'id del posto diverso dalla posizione: '+p.id+' in '+i));
for(const p of navCtx.L.places){assert(p.n&&p.s&&p.k,'posto incompleto');for(const k of ['logo','ente'])if(p[k])assert(fs.existsSync(path.join(root,p[k])),'logo mancante: '+p[k]);}
vm.runInContext(fs.readFileSync(path.join(root,'aiuti.js'),'utf8')+';this.A=AIUTI',navCtx);
{const A=navCtx.A;assert(A.voci.U01,'manca «Serve aiuto urgente?»');for(const c of A.cats)for(const id of c.voci)assert(A.voci[id]&&A.voci[id].t&&A.voci[id].html,'voce aiuti incompleta: '+id);
for(const v of Object.values(A.voci)){for(const r of v.rel)assert(A.voci[r],'rimando a voce inesistente: '+v.id+' → '+r);for(const m of v.html.matchAll(/data-voce="([A-Z]\d\d)"/g))assert(A.voci[m[1]],'collegamento a voce inesistente: '+m[1]);}
assert(/src="aiuti\.js/.test(html),'la prima pagina deve caricare aiuti.js');}
assert(/src="nav\.js/.test(html)&&/src="luoghi\.js/.test(html),'la prima pagina deve caricare nav.js e luoghi.js');
for(const m of fs.readFileSync(path.join(root,'nav.js'),'utf8').matchAll(/'([a-z0-9]+)'/g))void m;
console.log('OK: calendario, cambio ora, scadenze, errori catalogo e caricamento autonomo, posti, loghi e aiuti.');
