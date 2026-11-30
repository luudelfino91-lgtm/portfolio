/* =====================================================================
   Camada de compatibilidade T-SQL -> SQLite (Trilha de SQL).
   O motor do Hub e o SQLite (sql.js); o material ensina SQL Server (T-SQL). Este modulo:
   - TRADUZ o que o SQLite nao tem: TOP n, DATEDIFF/DATEADD/DATEPART(unidade, ...), CAST(... AS DECIMAL/VARCHAR/INT/DATE),
     'texto' + CAST(...), AVG de coluna inteira (inteiro no SQL Server), USE/GO, prefixo dbo.
   - REPRODUZ erros que o SQL Server da e o SQLite perdoa: coluna fora do GROUP BY, apelido do SELECT usado em WHERE/HAVING/GROUP BY,
     texto + numero (Conversion failed).
   - REGISTRA funcoes do SQL Server (LEN, YEAR, MONTH, DAY, GETDATE, DATEDIFF, DATEADD, DATEPART, LEFT, RIGHT, ISNULL, CHARINDEX, UPPER/LOWER com acento).
   Limites conhecidos (ver docs/status/trilha-sql-status.md): comparacao sem caixa so em colunas e em '=', '<>', '<', '>' com literal (nao em IN com expressao); TOP ... WITH TIES/PERCENT recusado com mensagem; divisao por zero devolve NULL;
   as validacoes usam o nome das colunas do banco carregado (heuristica); mensagens de erro do SQLite continuam em ingles.
   Carregado no Worker (importScripts) e no Node (require), sem dependencias.
   ===================================================================== */
(function (root) {
'use strict';
const KW_SEP = new Set(['SELECT','FROM','WHERE','AND','OR','ON','WHEN','THEN','ELSE','CASE','END','AS','BY','HAVING','GROUP','ORDER','LIMIT','ASC','DESC','IN','LIKE','BETWEEN','IS','NOT','JOIN','INNER','LEFT','RIGHT','FULL','CROSS','OUTER','UNION','DISTINCT','TOP']);
const AGG = new Set(['COUNT','SUM','AVG','MIN','MAX']);
const STRFN = new Set(['UPPER','LOWER','LEFT','RIGHT','CONCAT','SUBSTRING','REPLACE','LTRIM','RTRIM','TRIM']);
const NUMT = /INT|DEC|NUM|FLOAT|REAL|MONEY/i;

function err(msg){ const e=new Error(msg); e.tsql=true; return e; }

function tokenize(s){
  const re=/(\s+)|(--[^\n]*)|(\/\*[\s\S]*?\*\/)|('(?:[^']|'')*')|(\[[^\]]*\])|("(?:[^"]|"")*")|(\d+(?:\.\d+)?)|([\p{L}_@#][\p{L}\p{N}_$@#]*)|(<>|<=|>=|!=|\|\||[\s\S])/gu;
  const out=[]; let m;
  while((m=re.exec(s))){
    const t = m[1]?'ws':m[2]||m[3]?'cm':m[4]?'str':m[5]||m[6]?'qid':m[7]?'num':m[8]?'id':'op';
    out.push({t,x:m[0]});
  }
  // N'texto' -> 'texto'
  for(let i=0;i<out.length-1;i++) if(out[i].t==='id'&&out[i].x.toUpperCase()==='N'&&out[i+1].t==='str') out.splice(i,1);
  return out;
}
const U=t=>t.x.toUpperCase();
const sig=(a,i,d=1)=>{ for(let j=i+d;j>=0&&j<a.length;j+=d) if(a[j].t!=='ws'&&a[j].t!=='cm') return j; return -1; };
function close(a,i){ let d=0; for(let j=i;j<a.length;j++){ if(a[j].x==='('&&a[j].t==='op') d++; else if(a[j].x===')'&&a[j].t==='op'){ d--; if(d===0) return j; } } return -1; }
const isOp=(t,x)=>t&&t.t==='op'&&t.x===x;
const mk=(t,x)=>({t,x});

// fim do escopo de um SELECT (índice do ')' ou ';' que o fecha, ou a.length)
function scopeEnd(a,from){
  let d=0;
  for(let j=from;j<a.length;j++){
    const k=a[j];
    if(isOp(k,'(')) d++;
    else if(isOp(k,')')){ if(d===0) return j; d--; }
    else if(d===0&&isOp(k,';')) return j;
    else if(d===0&&k.t==='id'&&/^(UNION|INTERSECT|EXCEPT)$/i.test(k.x)) throw err("TOP junto com UNION/INTERSECT/EXCEPT ainda não é suportado no playground.");
  }
  return a.length;
}

function passDateUnit(a){
  for(let i=0;i<a.length;i++){
    if(a[i].t==='id'&&/^(DATEDIFF|DATEADD|DATEPART|DATENAME)$/i.test(a[i].x)){
      const p=sig(a,i); if(p<0||!isOp(a[p],'(')) continue;
      const u=sig(a,p); if(u>=0&&a[u].t==='id') a[u]=mk('str',"'"+a[u].x.toLowerCase()+"'");
    }
  }
}
function passTop(a){
  for(let i=0;i<a.length;i++){
    if(!(a[i].t==='id'&&U(a[i])==='SELECT')) continue;
    let j=sig(a,i); if(j>=0&&/^(DISTINCT|ALL)$/i.test(a[j].x)) j=sig(a,j);
    if(j<0||!(a[j].t==='id'&&U(a[j])==='TOP')) continue;
    const topIdx=j; let n,last;
    let k=sig(a,j);
    if(isOp(a[k],'(')){ n=a[sig(a,k)].x; last=sig(a,sig(a,k)); } else { n=a[k].x; last=k; }
    const after=sig(a,last);
    if(after>=0&&a[after].t==='id'&&/^(PERCENT)$/i.test(a[after].x)) throw err("TOP ... PERCENT ainda não é suportado no playground.");
    if(after>=0&&a[after].t==='id'&&/^WITH$/i.test(a[after].x)) throw err("TOP ... WITH TIES ainda não é suportado no playground.");
    if(!/^\d+$/.test(n)) throw err("TOP só aceita número literal no playground.");
    const end=scopeEnd(a,last+1);
    a.splice(end,0,mk('ws',' '),mk('id','LIMIT'),mk('ws',' '),mk('num',n));
    a.splice(topIdx,last-topIdx+1);
    i=topIdx-1;
  }
}
// ---- cadeia de '+' : texto || ou erro de conversão como no SQL Server
function passPlus(a,colTypes){
  const stack=[{id:0}]; let nid=1; const chains=new Map(); // id -> {plus:[], str:[], strLit:null, num:[], strfn:false}
  const cur=()=>stack[stack.length-1];
  const get=id=>{ if(!chains.has(id)) chains.set(id,{plus:[],strLit:null,strfn:false,numOps:[]}); return chains.get(id); };
  for(let i=0;i<a.length;i++){
    const k=a[i]; if(k.t==='ws'||k.t==='cm') continue;
    if(isOp(k,'(')){
      const p=sig(a,i,-1);
      if(p>=0&&a[p].t==='id'){
        const nm=U(a[p]), c=get(cur().id);
        if(STRFN.has(nm)) c.strfn=true;
        if(nm==='CAST'||nm==='CONVERT'){ const e=close(a,i); for(let j=i;j<e;j++) if(a[j].t==='id'&&/^(VARCHAR|NVARCHAR|CHAR|NCHAR)$/i.test(a[j].x)) c.strfn=true; }
      }
      stack.push({id:nid++}); continue;
    }
    if(isOp(k,')')){ if(stack.length>1) stack.pop(); continue; }
    const c=get(cur().id);
    if(isOp(k,'+')) c.plus.push(i);
    else if(k.t==='str'){ if(!c.strLit) c.strLit=k.x; }
    else if(k.t==='num'){ c.numOps.push({i,lit:true}); }
    else if(k.t==='id'){
      if(KW_SEP.has(U(k))) { stack[stack.length-1]={id:nid++}; continue; }
      const n=sig(a,i); if(n>=0&&isOp(a[n],'(')) continue;           // chamada de função: tratada acima
      const pr=sig(a,i,-1); if(pr>=0&&isOp(a[pr],'.')) { /* coluna qualificada: checa o nome */ }
      c.numOps.push({i,name:k.x.toLowerCase()});
    }
    else if(isOp(k,',')||isOp(k,';')||isOp(k,'=')||isOp(k,'<')||isOp(k,'>')||k.x==='<>'||k.x==='<='||k.x==='>='||k.x==='!='){ stack[stack.length-1]={id:nid++}; }
  }
  for(const c of chains.values()){
    if(!c.plus.length||!(c.strLit||c.strfn)) continue;
    for(const o of c.numOps){
      if(o.lit) throw err("Conversion failed when converting the varchar value "+(c.strLit||"'...'")+" to data type int.");
      if(o.name&&colTypes[o.name]&&colTypes[o.name].every(t=>NUMT.test(t))) throw err("Conversion failed when converting the varchar value "+(c.strLit||"'...'")+" to data type int.");
    }
    for(const i of c.plus) a[i]=mk('op','||');
  }
}
function passCast(a){
  for(let i=0;i<a.length;i++){
    if(!(a[i].t==='id'&&/^CAST$/i.test(a[i].x)&&!a[i].done)) continue;
    const p=sig(a,i); if(p<0||!isOp(a[p],'(')) continue;
    const e=close(a,p); let d=0, asI=-1;
    for(let j=p+1;j<e;j++){ if(isOp(a[j],'(')) d++; else if(isOp(a[j],')')) d--; else if(d===0&&a[j].t==='id'&&U(a[j])==='AS') asI=j; }
    if(asI<0) continue;
    const expr=a.slice(p+1,asI); const ty=a.slice(asI+1,e).filter(t=>t.t!=='ws');
    const tn=U(ty[0]); let rep=null;
    if(/^(DECIMAL|NUMERIC)$/.test(tn)){ const sc=ty.length>=5?ty[4].x:'0'; rep=[mk('id','__CAST_DEC'),mk('op','('),...expr,mk('op',','),mk('num',sc),mk('op',')')]; }
    else if(/^(INT|INTEGER|BIGINT|SMALLINT|TINYINT)$/.test(tn)) rep=[{t:'id',x:'CAST',done:1},mk('op','('),...expr,mk('ws',' '),mk('id','AS'),mk('ws',' '),mk('id','INTEGER'),mk('op',')')];
    else if(/^(FLOAT|REAL)$/.test(tn)) rep=[{t:'id',x:'CAST',done:1},mk('op','('),...expr,mk('ws',' '),mk('id','AS'),mk('ws',' '),mk('id','REAL'),mk('op',')')];
    else if(/^(VARCHAR|NVARCHAR|CHAR|NCHAR|TEXT)$/.test(tn)) rep=[{t:'id',x:'CAST',done:1},mk('op','('),...expr,mk('ws',' '),mk('id','AS'),mk('ws',' '),mk('id','TEXT'),mk('op',')')];
    else if(/^(DATE|DATETIME|DATETIME2|SMALLDATETIME)$/.test(tn)) rep=[mk('id','DATE'),mk('op','('),...expr,mk('op',')')];
    if(rep){ a.splice(i,e-i+1,...rep); }
    else a[i].done=1;
  }
}
const INTFN = new Set(['YEAR','MONTH','DAY','LEN','DATEDIFF','DATEPART','CHARINDEX']);
function passInt(a){   // sql.js devolve sempre REAL das funcoes criadas em JS: CAST(YEAR(x) AS VARCHAR) sairia '2025.0'
  for(let i=0;i<a.length;i++){
    if(!(a[i].t==='id'&&INTFN.has(U(a[i]))&&!a[i].done)) continue;
    const p=sig(a,i); if(p<0||!isOp(a[p],'(')) continue;
    const prev=sig(a,i,-1); if(prev>=0&&isOp(a[prev],'.')) continue;
    const e=close(a,p); a[i]={t:'id',x:a[i].x,done:1};
    a.splice(e+1,0,mk('ws',' '),mk('id','AS'),mk('ws',' '),mk('id','INTEGER'),mk('op',')'));
    a.splice(i,0,{t:'id',x:'CAST',done:1},mk('op','('));
    i+=2;
  }
}
// SQL Server compara texto sem diferenciar maiusculas (collation CI). No SQLite so colunas COLLATE NOCASE fazem isso;
// em EXPRESSOES (LEFT(nome,1) = 'm', 'a' + b = 'x') a comparacao seria binaria. O COLLATE explicito no literal vence.
// Nao cobre IN (...) com expressao a esquerda.
const CMP = new Set(['=','<','>','<>','<=','>=','!=']);
function passCollate(a){
  for(let i=0;i<a.length;i++){
    if(a[i].t!=='str'||a[i].done) continue;
    const p=sig(a,i,-1), n=sig(a,i);
    const adj=(p>=0&&a[p].t==='op'&&CMP.has(a[p].x))||(n>=0&&a[n].t==='op'&&CMP.has(a[n].x));
    if(!adj) continue;
    a[i]={t:'str',x:a[i].x,done:1};
    a.splice(i+1,0,mk('ws',' '),mk('id','COLLATE'),mk('ws',' '),mk('id','NOCASE'));
  }
}
function passAvg(a){
  for(let i=0;i<a.length;i++){
    if(!(a[i].t==='id'&&U(a[i])==='AVG'&&!a[i].done)) continue;
    const p=sig(a,i); if(p<0||!isOp(a[p],'(')) continue;
    const e=close(a,p); const inner=a.slice(p+1,e);
    const f=inner.find(t=>t.t!=='ws'); if(f&&U(f)==='DISTINCT'){ a[i].done=1; continue; }
    a.splice(e,0,mk('op',','),mk('id','typeof'),mk('op','('),...inner,mk('op',')'));
    a[i]={t:'id',x:'__AVG',done:1};
  }
}
// ---- validações "estritas" do SQL Server que o SQLite não faz
function selectScopes(a){
  const out=[];
  for(let i=0;i<a.length;i++){
    if(!(a[i].t==='id'&&U(a[i])==='SELECT')) continue;
    let d=0,end=a.length, clauses={};
    let start=sig(a,i); if(start>=0&&/^(DISTINCT|ALL)$/i.test(a[start].x)) start=sig(a,start);
    let curClause='SELECT'; clauses.SELECT=[start,null];
    for(let j=i+1;j<a.length;j++){
      const k=a[j];
      if(isOp(k,'(')) d++;
      else if(isOp(k,')')){ if(d===0){ end=j; break; } d--; }
      else if(d===0&&isOp(k,';')){ end=j; break; }
      else if(d===0&&k.t==='id'){
        const u=U(k); let nm=null;
        if(u==='FROM'||u==='WHERE'||u==='HAVING') nm=u;
        else if(u==='GROUP'||u==='ORDER'){ const n=sig(a,j); if(n>=0&&U(a[n])==='BY') nm=u; }
        else if(/^(UNION|INTERSECT|EXCEPT)$/.test(u)){ end=j; break; }
        if(nm){ clauses[curClause][1]=j; curClause=nm; let st=j+1; if(nm==='GROUP'||nm==='ORDER') st=sig(a,j)+1; clauses[nm]=[st,null]; }
      }
    }
    clauses[curClause][1]=end; out.push({sel:i,end,clauses});
  }
  return out;
}
function splitTop(a,from,to){ const items=[]; let d=0,s=from; for(let j=from;j<to;j++){ if(isOp(a[j],'(')) d++; else if(isOp(a[j],')')) d--; else if(d===0&&isOp(a[j],',')){ items.push([s,j]); s=j+1; } } items.push([s,to]); return items; }
const norm=(a,s,e)=>a.slice(s,e).filter(t=>t.t!=='ws'&&t.t!=='cm').map(t=>t.x.toLowerCase().replace(/^\[|\]$/g,'')).join('');
function stripAlias(a,s,e){ // remove "AS alias" final
  let d=0,asI=-1; for(let j=s;j<e;j++){ if(isOp(a[j],'(')) d++; else if(isOp(a[j],')')) d--; else if(d===0&&a[j].t==='id'&&U(a[j])==='AS') asI=j; }
  return asI>=0?{e:asI,alias:norm(a,asI+1,e)}:{e,alias:null};
}
const noQual=(a,s,e)=>{ const t=a.slice(s,e).filter(x=>x.t!=='ws'&&x.t!=='cm'); const o=[]; for(let i=0;i<t.length;i++){ if(t[i+1]&&isOp(t[i+1],'.')&&t[i].t==='id'){ i++; continue; } o.push(t[i].x.toLowerCase().replace(/^\[|\]$/g,'')); } return o.join(''); };
function lint(a,colNames){
  for(const sc of selectScopes(a)){
    const sel=sc.clauses.SELECT; if(!sel||sel[0]<0) continue;
    const items=splitTop(a,sel[0],sel[1]).map(([s,e])=>{ const r=stripAlias(a,s,e); return {s,e:r.e,alias:r.alias}; });
    const aliases=new Set(items.map(x=>x.alias).filter(Boolean));
    // 1) alias do SELECT usado em WHERE/HAVING/GROUP BY
    for(const cl of ['WHERE','HAVING','GROUP']){
      const c=sc.clauses[cl]; if(!c) continue;
      let d=0; for(let j=c[0];j<c[1];j++){
        if(isOp(a[j],'(')) d++; else if(isOp(a[j],')')) d--;
        if(a[j].t==='id'&&U(a[j])==='SELECT'){ let dd=0; for(;j<c[1];j++){ if(isOp(a[j],'(')) dd++; else if(isOp(a[j],')')){ if(dd===0) break; dd--; } } continue; }
        if(a[j].t==='id'||a[j].t==='qid'){
          const n=a[j].x.toLowerCase().replace(/^\[|\]$|^"|"$/g,'');
          const pr=sig(a,j,-1), nx=sig(a,j);
          if(pr>=0&&isOp(a[pr],'.')) continue; if(nx>=0&&isOp(a[nx],'(')) continue;
          if(aliases.has(n)&&!colNames.has(n)&&!KW_SEP.has(n.toUpperCase())) throw err("Invalid column name '"+a[j].x.replace(/^\[|\]$/g,'')+"'.");
        }
      }
    }
    // 2) coluna fora do GROUP BY / agregação
    let aggIn=(s,e)=>{ let d=0; for(let j=s;j<e;j++){ if(a[j].t==='id'&&U(a[j])==='SELECT') return 'sub'; if(a[j].t==='id'&&AGG.has(U(a[j]))){ const n=sig(a,j); if(n>=0&&isOp(a[n],'(')) return true; } } return false; };
    const hasAgg=items.some(x=>aggIn(x.s,x.e)===true), gb=sc.clauses.GROUP;
    if(hasAgg||gb){
      let groupSet=new Set();
      if(gb){ const g0=sig(a,gb[0]-1); groupSet=new Set(splitTop(a,gb[0],gb[1]).map(([s,e])=>noQual(a,s,e))); }
      for(const it of items){
        if(aggIn(it.s,it.e)) continue;
        const txt=noQual(a,it.s,it.e);
        const hasIdent=a.slice(it.s,it.e).some(t=>t.t==='id'&&!KW_SEP.has(U(t))&&!/^(NULL|CASE|WHEN|THEN|ELSE|END)$/i.test(t.x)) ;
        if(!hasIdent||txt==='*') continue;
        if(groupSet.has(txt)) continue;
        // partes de uma expressão agrupada (ex.: YEAR(x) agrupado cobre YEAR(x)) — comparação por texto
        const shown=a.slice(it.s,it.e).filter(t=>t.t!=='ws').map(t=>t.x).join('');
        throw err("Column '"+shown+"' is invalid in the select list because it is not contained in either an aggregate function or the GROUP BY clause.");
      }
    }
  }
}

function colInfo(db){
  const types={}, names=new Set();
  const tabs=db.exec("select name from sqlite_master where type='table'")[0]?.values.map(v=>v[0])||[];
  for(const t of tabs) for(const r of db.exec(`PRAGMA table_info("${t}")`)[0].values){ const n=r[1].toLowerCase(); names.add(n); (types[n]=types[n]||[]).push(String(r[2])); }
  return {types,names};
}
function stripBatch(a){
  for(let i=0;i<a.length;i++){
    if(a[i].t==='id'&&/^(USE|GO)$/i.test(a[i].x)){
      const prev=sig(a,i,-1); if(prev>=0&&!isOp(a[prev],';')) continue;
      let j=i; while(j<a.length&&!isOp(a[j],';')&&!(a[j].t==='ws'&&/\n/.test(a[j].x)&&U(a[i])==='GO')) j++;
      if(j<a.length&&isOp(a[j],';')) j++;
      a.splice(i,j-i); i--;
    }
  }
}
function translate(sql,db){
  const {types,names}=colInfo(db);
  const a=tokenize(sql);
  // ignora USE e GO
  stripBatch(a); passDateUnit(a); passTop(a); lint(a,names); passPlus(a,types); passCast(a); passAvg(a); passInt(a); passCollate(a);
  return a.map(t=>t.x).join('').replace(/\bdbo\./gi,'');
}

// ---------- funções do SQL Server ----------
const pad=n=>String(n).padStart(2,'0');
function parseD(v){ if(v===null||v===undefined) return null; const m=/^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{2}):(\d{2}):(\d{2}))?/.exec(String(v)); if(!m) return null; return Date.UTC(+m[1],+m[2]-1,+m[3],+(m[4]||0),+(m[5]||0),+(m[6]||0)); }
function ymd(ms){ const d=new Date(ms); return {y:d.getUTCFullYear(),m:d.getUTCMonth()+1,d:d.getUTCDate()}; }
function register(db,now=()=>new Date()){
  const f=(n,fn)=>db.create_function(n,fn);
  f('len',s=>s===null?null:String(s).replace(/ +$/,'').length);
  f('year',v=>{const t=parseD(v);return t===null?null:ymd(t).y}); f('month',v=>{const t=parseD(v);return t===null?null:ymd(t).m}); f('day',v=>{const t=parseD(v);return t===null?null:ymd(t).d});
  f('getdate',()=>{const d=now();return `${d.getUTCFullYear()}-${pad(d.getUTCMonth()+1)}-${pad(d.getUTCDate())} ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}:${pad(d.getUTCSeconds())}`});
  f('left',(s,n)=>s===null?null:String(s).slice(0,n)); f('right',(s,n)=>s===null?null:String(s).slice(-n||undefined).slice(n===0?String(s).length:0));
  f('isnull',(a,b)=>a===null?b:a);
  f('upper',s=>s===null?null:String(s).toUpperCase()); f('lower',s=>s===null?null:String(s).toLowerCase());
  f('charindex',(n,s)=>s===null||n===null?null:String(s).toLowerCase().indexOf(String(n).toLowerCase())+1);
  f('__cast_dec',(v,sc)=>{ if(v===null) return null; const x=Number(v); if(Number.isNaN(x)) throw new Error('Error converting data type varchar to numeric.'); const s=Number(sc); const y=Number(x.toPrecision(15)); const r=Math.round(Math.abs(y)+'e'+s); return Math.sign(y)*Number(r+'e-'+s); });
  f('datediff',(u,a,b)=>{ const A=parseD(a),B=parseD(b); if(A===null||B===null) return null; const x=ymd(A),y=ymd(B);
    switch(String(u)){ case 'year':case 'yy':case 'yyyy': return y.y-x.y; case 'quarter':case 'qq':case 'q': return (y.y-x.y)*4+Math.floor((y.m-1)/3)-Math.floor((x.m-1)/3);
      case 'month':case 'mm':case 'm': return (y.y-x.y)*12+y.m-x.m; case 'day':case 'dd':case 'd': return Math.round((Date.UTC(y.y,y.m-1,y.d)-Date.UTC(x.y,x.m-1,x.d))/864e5);
      case 'week':case 'wk':case 'ww': { const dd=Math.round((Date.UTC(y.y,y.m-1,y.d)-Date.UTC(x.y,x.m-1,x.d))/864e5); const dowA=new Date(A).getUTCDay(); return Math.floor((dd+dowA)/7); }
      case 'hour':case 'hh': return Math.trunc(B/36e5)-Math.trunc(A/36e5); case 'minute':case 'mi':case 'n': return Math.trunc(B/6e4)-Math.trunc(A/6e4); case 'second':case 'ss':case 's': return Math.trunc(B/1e3)-Math.trunc(A/1e3);
      default: throw new Error("'"+u+"' is not a recognized datediff option."); } });
  f('dateadd',(u,n,d)=>{ const t=parseD(d); if(t===null) return null; const x=new Date(t); n=Number(n);
    switch(String(u)){ case 'year':case 'yy':case 'yyyy': x.setUTCFullYear(x.getUTCFullYear()+n); break; case 'month':case 'mm':case 'm': x.setUTCMonth(x.getUTCMonth()+n); break; case 'day':case 'dd':case 'd': x.setUTCDate(x.getUTCDate()+n); break; case 'week':case 'wk':case 'ww': x.setUTCDate(x.getUTCDate()+7*n); break; default: throw new Error("'"+u+"' is not a recognized dateadd option."); }
    return `${x.getUTCFullYear()}-${pad(x.getUTCMonth()+1)}-${pad(x.getUTCDate())}`; });
  f('datepart',(u,d)=>{ const t=parseD(d); if(t===null) return null; const x=ymd(t); switch(String(u)){ case 'year':case 'yy':case 'yyyy': return x.y; case 'month':case 'mm':case 'm': return x.m; case 'day':case 'dd':case 'd': return x.d; case 'quarter':case 'qq':case 'q': return Math.ceil(x.m/3); case 'weekday':case 'dw': return new Date(t).getUTCDay()+1; default: throw new Error("'"+u+"' is not a recognized datepart option."); } });
  db.create_aggregate('__avg',{init:()=>({s:0,n:0,allInt:true}),step:(st,v,ty)=>{ if(v===null) return st; st.s+=Number(v); st.n++; if(ty!=='integer') st.allInt=false; return st; },finalize:st=>st.n? (st.allInt?Math.trunc(st.s/st.n):st.s/st.n):null});
}


root.HubTsql={translate:translate,register:register,tokenize:tokenize};
if(typeof module!=='undefined'&&module.exports) module.exports=root.HubTsql;
})(typeof self!=='undefined'?self:(typeof globalThis!=='undefined'?globalThis:this));
