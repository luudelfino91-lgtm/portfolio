/* ============================ RENDER ============================ */
const $ = (s,el=document)=>el.querySelector(s);
const esc = s => String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));

/* Idioma: o texto em inglês vem de data-en.js (EN); sem tradução, cai no português de data.js */
const LP = p => { if(LANG!=="en"||typeof EN==="undefined") return p; const e=EN.projects[p.slug]; if(!e) return p;
  return {...p,...e, kpi:e.kpi||p.kpi, tags:e.tags||p.tags,
    gallery:p.gallery&&p.gallery.map((g,i)=>({...g,cap:(e.gallery&&e.gallery[i])||g.cap})),
    case:{...p.case,...(e.case||{}), video:p.case&&p.case.video&&{...p.case.video,...((e.case&&e.case.video)||{})}}}; };
const LL = l => (LANG==="en"&&typeof EN!=="undefined"&&EN.lanes[l.id])?{...l,...EN.lanes[l.id]}:l;
const LJ = (j,i) => (LANG==="en"&&typeof EN!=="undefined"&&EN.journey[i])?{...j,...EN.journey[i]}:j;

function rng(seed){let h=0;for(const c of seed)h=(h*31+c.charCodeAt(0))>>>0;return()=>((h=(h*1664525+1013904223)>>>0)/4294967296);}

/* Prévia ilustrativa de dashboard (usada quando não há imagem real) */
/* Mini painel de tarefas (prévia do case de automação): SVG com proporção fixa, então nada estoura */
function tasksSVG(p){
  const P=p.panel, W=640, H=400, f="var(--f-mono)";
  let s=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(t("altMock",{t:p.title}))}" xmlns="http://www.w3.org/2000/svg">`;
  s+=`<rect width="${W}" height="${H}" style="fill:var(--mock-bg)"/>`;
  /* faixa de cima livre para o selo "Projeto interno" */
  const kw=(W-48-2*12)/3, ky=68;
  P.kpis.forEach((k,i)=>{const x=24+i*(kw+12);
    s+=`<rect x="${x}" y="${ky}" width="${kw}" height="66" rx="6" style="fill:var(--mock-panel);stroke:var(--mock-line)"/>`;
    s+=`<text x="${x+16}" y="${ky+35}" style="fill:${i==0?'var(--mock-a)':'var(--mock-c)'};font:700 28px var(--f-display)">${esc(k[0])}</text>`;
    s+=`<text x="${x+16}" y="${ky+54}" style="fill:var(--mock-c);font:500 12px var(--f-body)" opacity=".62">${esc(k[1])}</text>`;});
  const ty=146;
  s+=`<rect x="24" y="${ty}" width="${W-48}" height="${H-ty-14}" rx="6" style="fill:var(--mock-panel);stroke:var(--mock-line)"/>`;
  const cx=[46,256,370,478];
  P.cols.forEach((c,i)=>{s+=`<text x="${i?cx[i]:cx[0]+8}" y="${ty+22}" style="fill:var(--mock-c);font:600 10px ${f};letter-spacing:.1em" opacity=".5">${esc(c.toUpperCase())}</text>`;});
  P.rows.forEach((r,i)=>{const y=ty+31+i*33;
    s+=`<line x1="36" x2="${W-36}" y1="${y}" y2="${y}" style="stroke:var(--mock-line)"/>`;
    s+=`<circle cx="${cx[0]-2}" cy="${y+18}" r="4.5" style="fill:var(--ok)"/>`;
    s+=`<text x="${cx[0]+8}" y="${y+22}" style="fill:var(--mock-c);font:500 12.5px ${f}">${esc(r[0])}</text>`;
    s+=`<text x="${cx[1]}" y="${y+22}" style="fill:var(--mock-c);font:400 11px ${f}" opacity=".7">${esc(r[1])}</text>`;
    s+=`<text x="${cx[2]}" y="${y+22}" style="fill:var(--mock-c);font:400 11px ${f}" opacity=".7">${esc(r[2])}</text>`;
    s+=`<rect x="${cx[3]}" y="${y+8}" width="58" height="20" rx="4" style="fill:var(--ok)" opacity=".16"/><text x="${cx[3]+29}" y="${y+22}" text-anchor="middle" style="fill:var(--ok);font:600 10.5px ${f}">${esc(P.ok)}</text>`;
    if(r[3]) s+=`<text x="${cx[3]+64}" y="${y+22}" style="fill:var(--mock-a);font:600 10.5px ${f}">${esc(r[3])}</text>`;});
  return s+"</svg>";
}
function mockSVG(p){
  if(p.mock==="tasks"&&p.panel) return tasksSVG(p);
  const r=rng(p.slug), W=640,H=360;
  let s=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(t("altMock",{t:p.title}))}" xmlns="http://www.w3.org/2000/svg">`;
  s+=`<rect width="${W}" height="${H}" style="fill:var(--mock-bg)"/>`;
  s+=`<rect x="0" y="0" width="54" height="${H}" style="fill:var(--mock-c)" opacity=".92"/>`;
  for(let i=0;i<5;i++) s+=`<rect x="17" y="${58+i*34}" width="20" height="20" rx="5" style="fill:${i==1?'var(--mock-a)':'var(--mock-bg)'}" opacity="${i==1?1:.18}"/>`;
  s+=`<rect x="72" y="20" width="180" height="12" rx="4" style="fill:var(--mock-c)" opacity=".85"/><rect x="72" y="40" width="110" height="7" rx="3" style="fill:var(--mock-c)" opacity=".3"/>`;
  const kx=72, kw=(W-72-18-3*12)/4;
  for(let i=0;i<4;i++){const x=kx+i*(kw+12);
    s+=`<rect x="${x}" y="62" width="${kw}" height="62" rx="10" style="fill:var(--mock-panel);stroke:var(--mock-line)"/>`;
    s+=`<rect x="${x+12}" y="76" width="${kw*.45}" height="6" rx="3" style="fill:var(--mock-c)" opacity=".3"/>`;
    s+=`<rect x="${x+12}" y="92" width="${kw*(.35+r()*.3)}" height="16" rx="4" style="fill:${i==0?'var(--mock-a)':'var(--mock-c)'}" opacity="${i==0?1:.8}"/>`;}
  const mx=72,my=138,mw=350,mh=204;
  s+=`<rect x="${mx}" y="${my}" width="${mw}" height="${mh}" rx="12" style="fill:var(--mock-panel);stroke:var(--mock-line)"/>`;
  s+=`<rect x="${mx+14}" y="${my+14}" width="120" height="7" rx="3" style="fill:var(--mock-c)" opacity=".45"/>`;
  const cx0=mx+18,cy0=my+mh-20,cw=mw-36,ch=mh-60;
  for(let g=0;g<4;g++) s+=`<line x1="${cx0}" x2="${cx0+cw}" y1="${cy0-g*ch/3}" y2="${cy0-g*ch/3}" style="stroke:var(--mock-line)"/>`;
  if(p.mock==="bars"){const n=12,bw=cw/n*.62;for(let i=0;i<n;i++){const v=.25+r()*.7,h=v*ch;s+=`<rect x="${cx0+i*cw/n+(cw/n-bw)/2}" y="${cy0-h}" width="${bw}" height="${h}" rx="3" style="fill:${i>=7?'var(--mock-a)':'var(--mock-b)'}"/>`;}}
  else if(p.mock==="donut"){const cx=mx+mw/2,cy=my+mh/2+10,R=62;let a=-Math.PI/2;const parts=[.46,.27,.17,.10],cols=['var(--mock-a)','var(--mock-b)','var(--mock-d)','var(--mock-line)'];
    parts.forEach((f,i)=>{const a2=a+f*Math.PI*2,x1=cx+R*Math.cos(a),y1=cy+R*Math.sin(a),x2=cx+R*Math.cos(a2),y2=cy+R*Math.sin(a2);s+=`<path d="M${x1} ${y1} A${R} ${R} 0 ${f>.5?1:0} 1 ${x2} ${y2}" style="fill:none;stroke:${cols[i]};stroke-width:26"/>`;a=a2;});}
  else if(p.mock==="pipeline"){const steps=t("mockSteps");steps.forEach((t,i)=>{const x=cx0+i*(cw/4)+6,y=my+80,w=cw/4-18;s+=`<rect x="${x}" y="${y}" width="${w}" height="54" rx="10" style="fill:${i==3?'var(--mock-a)':'var(--mock-bg)'};stroke:var(--mock-line)"/><text x="${x+w/2}" y="${y+32}" text-anchor="middle" style="fill:${i==3?'var(--mock-panel)':'var(--mock-c)'};font:500 12px var(--f-mono)">${t}.py</text>`;if(i<3)s+=`<path d="M${x+w+2} ${y+27} l10 0" style="stroke:var(--mock-a);stroke-width:2"/>`;});
    s+=`<text x="${cx0}" y="${cy0-8}" style="fill:var(--mock-c);font:500 11px var(--f-mono)" opacity=".6">${t("mockNote")}</text>`;}
  else{const n=24;let pts=[],v=.35;for(let i=0;i<n;i++){v=Math.min(.95,Math.max(.1,v+(r()-.42)*.18));pts.push([cx0+i*cw/(n-1),cy0-v*ch]);}
    const d=pts.map((q,i)=>(i?"L":"M")+q[0].toFixed(1)+" "+q[1].toFixed(1)).join(" ");
    if(p.mock==="area") s+=`<path d="${d} L${cx0+cw} ${cy0} L${cx0} ${cy0}Z" style="fill:var(--mock-b)" opacity=".45"/>`;
    s+=`<path d="${d}" style="fill:none;stroke:var(--mock-a);stroke-width:2.5"/>`;const e=pts[n-1];s+=`<circle cx="${e[0]}" cy="${e[1]}" r="5" style="fill:var(--mock-a)"/>`;}
  const sx=mx+mw+12,sw=W-sx-18;
  s+=`<rect x="${sx}" y="${my}" width="${sw}" height="${mh}" rx="12" style="fill:var(--mock-panel);stroke:var(--mock-line)"/>`;
  s+=`<rect x="${sx+14}" y="${my+14}" width="90" height="7" rx="3" style="fill:var(--mock-c)" opacity=".45"/>`;
  let vals=Array.from({length:6},()=>.3+r()*.7).sort((a,b)=>b-a);
  vals.forEach((v,i)=>{const y=my+40+i*26;s+=`<rect x="${sx+14}" y="${y}" width="46" height="6" rx="3" style="fill:var(--mock-c)" opacity=".3"/><rect x="${sx+68}" y="${y-3}" width="${(sw-84)*v}" height="12" rx="3" style="fill:${i==0?'var(--mock-a)':'var(--mock-b)'}"/>`;});
  return s+"</svg>";
}

/* Cartão compacto da grade de trabalhos */
function projectCard(p){
  const hasReport=!!p.report;
  const preview = p.cover ? `<img src="${esc(p.cover)}" data-slug="${p.slug}" alt="${esc(t("altShot",{t:p.title}))}" loading="lazy" decoding="async">` : mockSVG(p);
  const badge = p.internal?t("internal"):(p.cover?t("published"):t("preview"));
  return `<article class="w-card fx" data-lane="${p.lane}" id="p-${p.slug}">
    <a class="w-shot" href="#/case/${p.slug}" aria-label="${t("ariaCase")} ${esc(p.title)}" tabindex="-1">${preview}${p.cover&&!p.internal?"":`<span class="badge">${esc(badge)}</span>`}</a>
    <div class="w-body">
      <div><span class="domain">${esc(p.domain)}</span><h3>${esc(p.title)}</h3></div>
      <div class="w-kpi"><b>${esc(p.kpi.v)}</b><span>${esc(p.kpi.l)}</span></div>
      <p>${esc(p.lede)}</p>
      <div class="w-tools">${p.tools.map(x=>`<span class="chip">${esc(x)}</span>`).join("")}</div>
      <div class="w-acts">
        <a class="btn btn-dark" href="#/case/${p.slug}">${t("viewCaseShort")} <span class="arrow">→</span></a>
        ${hasReport?`<a class="btn btn-ghost" href="${esc(p.report)}" target="_blank" rel="noopener">${t("openReport")} <span class="arrow">↗</span></a>`:""}
      </div>
    </div>
  </article>`;
}

/* Produtos em destaque (apps abertos ao público) */
function appLink(p){ const ext=/^https?:/.test(p.app); return `href="${esc(p.app)}"${ext?' target="_blank" rel="noopener"':''}`; }
function productCard(p){
  const tags=p.tags.map(x=>`<span class="chip">${esc(x)}</span>`).join("");
  /* Só desenha "Open app" se o projeto tem p.app (evita o link /undefined). */
  const open=p.app?`<a class="btn btn-accent" ${appLink(p)}>${t("openApp")} <span class="arrow">${/^https?:/.test(p.app)?"↗":"→"}</span></a>`:"";
  const acts=`<div class="acts">${open}<a class="btn ${open?"btn-ghost":"btn-accent"}" href="#/case/${p.slug}">${t("viewCaseShort")} <span class="arrow">→</span></a></div>`;
  if(p.slug==="pca10-lab"){
    const g=p.gallery||[];
    return `<article class="prod prod-lab fx" id="p-${p.slug}">
      <span class="kicker">${esc(p.domain)} <span class="pill">Beta</span></span>
      <h3>${esc(p.title)}</h3>
      <p>${esc(p.lede)}</p>
      <div class="meta-n">${t("labNums").map(([v,l])=>`<div><b>${esc(v)}</b><span>${esc(l)}</span></div>`).join("")}</div>
      <div class="lab-shots" aria-hidden="true">
        <div class="browser"><div class="bar"><i></i><i></i><i></i><span>pca10-quest-app.pages.dev</span></div><img src="${esc(p.cover)}" alt="" loading="lazy" decoding="async"></div>
        ${g[1]?`<div class="phone"><img src="${esc(g[1].src)}" alt="" loading="lazy" decoding="async"></div>`:""}
      </div>
      <div class="tagrow" style="margin-top:22px">${tags}</div>
      ${acts}
    </article>`;
  }
  if(p.slug!=="community-hub"){ /* o terminal SQL abaixo é só do Community Hub */
    /* com capa, mostra a tela do app numa moldura de navegador */
    const host=p.app&&/^https?:/.test(p.app)?p.app.replace(/^https?:\/\//,"").replace(/\/$/,""):"";
    const shot=p.cover?`<div class="prod-shot"><div class="browser"><div class="bar"><i></i><i></i><i></i><span>${esc(host)}</span></div><img src="${esc(p.cover)}" alt="" loading="lazy" decoding="async"></div></div>`:"";
    return `<article class="prod prod-hub fx" id="p-${p.slug}">
    <span class="kicker">${esc(p.domain)}</span>
    <h3>${esc(p.title)}</h3>
    <p>${esc(p.lede)}</p>
    ${shot}
    <div class="tagrow">${tags}</div>
    ${acts}
  </article>`;
  }
  return `<article class="prod prod-hub fx" id="p-${p.slug}">
    <span class="kicker">${esc(p.domain)}</span>
    <h3>${esc(p.title)}</h3>
    <p>${esc(p.lede)}</p>
    <div class="term" aria-hidden="true"><span class="c">${esc(t("hubComment"))}</span><br><span class="k">SELECT</span> status, <span class="k">COUNT</span>(*) <span class="k">AS</span> pedidos<br><span class="k">FROM</span> pedidos <span class="k">GROUP BY</span> status <span class="k">ORDER BY</span> 2 <span class="k">DESC</span>;<span class="caret"></span>
      <table><tr><th>status</th><th>pedidos</th></tr><tr><td>entregue</td><td class="n">162</td></tr><tr><td>cancelado</td><td class="n">17</td></tr><tr><td>pago</td><td class="n">12</td></tr><tr><td>enviado</td><td class="n">9</td></tr></table></div>
    <div class="tagrow">${tags}</div>
    ${acts}
  </article>`;
}

let curLane="__all";
function renderHome(){
  const LS=LANES.map(LL), PS=PROJECTS.map(LP);
  const prods=PS.filter(p=>p.lane==="produtos"), work=PS.filter(p=>p.lane!=="produtos");
  $("#prodGrid").innerHTML = prods.map(productCard).join("");
  const lanes=LS.filter(l=>l.id!=="produtos");
  $("#laneSeg").innerHTML = [["__all",t("all"),work.length],...lanes.map(l=>[l.id,l.name,work.filter(p=>p.lane===l.id).length])]
    .map(([v,lab,n])=>`<button type="button" aria-pressed="${v===curLane}" data-lane="${esc(v)}">${esc(lab)} <span class="n">${n}</span></button>`).join("");
  $("#workGrid").innerHTML = work.map(projectCard).join("");
  applyFilter();
  $("#timeline").innerHTML = JOURNEY.map(LJ).map(j=>`<li class="${j.ph}${j.now?' now':''}"><div class="t-when">${esc(j.when)}</div><div class="t-role">${esc(j.role)}</div><div class="t-org">${esc(j.org)}</div><p class="t-desc">${esc(j.desc)}</p></li>`).join("");
  if(window.LUZ) LUZ.refresh();
}
function applyFilter(){
  document.querySelectorAll("#laneSeg button").forEach(x=>x.setAttribute("aria-pressed",x.dataset.lane===curLane));
  document.querySelectorAll("#workGrid .w-card").forEach(c=>c.hidden=curLane!=="__all"&&c.dataset.lane!==curLane);
  const lane=LANES.map(LL).find(l=>l.id===curLane);
  $("#workHint").textContent = lane ? lane.desc : t("workHint");
}
$("#laneSeg").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return; curLane=b.dataset.lane; applyFilter();});

/* Vídeo do case: mudo, em loop e sem som; com movimento reduzido, só a capa com controles */
function caseVideo(v){
  const reduce=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
  if(!v.ready) return `<div class="cv-wait"><span class="mono">${esc(t("videoSoon"))}</span></div>`;
  const k=isDark()&&v.srcDark?"Dark":"";
  return `<video class="cv" ${reduce?"controls preload=\"none\"":"autoplay muted loop playsinline preload=\"metadata\""} poster="${esc(v["poster"+k]||v.poster)}" aria-label="${esc(v.cap)}" data-src="${esc(v.src)}" data-src-dark="${esc(v.srcDark||"")}" data-poster="${esc(v.poster)}" data-poster-dark="${esc(v.posterDark||"")}"><source src="${esc(v["src"+k]||v.src)}" type="video/mp4"></video>`;
}
function isDark(){const r=document.documentElement;return r.dataset.theme?r.dataset.theme==="dark":!!(window.matchMedia&&matchMedia("(prefers-color-scheme: dark)").matches);}
/* Troca o vídeo do case quando o tema muda (claro e escuro têm gravações próprias) */
function syncCaseVideo(){document.querySelectorAll("video.cv[data-src-dark]").forEach(el=>{if(!el.dataset.srcDark)return;
  const k=isDark()?"Dark":"", src=el.dataset["src"+k]||el.dataset.src, s=el.querySelector("source");
  if(s&&s.getAttribute("src")!==src){const play=!el.paused||el.autoplay;el.poster=el.dataset["poster"+k]||el.dataset.poster;s.setAttribute("src",src);el.load();if(play)el.play().catch(()=>{});}});}
new MutationObserver(syncCaseVideo).observe(document.documentElement,{attributes:true,attributeFilter:["data-theme"]});
if(window.matchMedia)matchMedia("(prefers-color-scheme: dark)").addEventListener("change",syncCaseVideo);
/* Diagrama "como as peças se encaixam" em HTML/CSS */
function caseFlow(fl){
  const col=(c,i)=>`<div class="fl-col fl-${i}"><span class="fl-h">${esc(c[0])}</span><ul>${c[1].map(x=>`<li${i==1?' class="mono"':''}>${esc(x)}</li>`).join("")}</ul></div>`;
  return `<section><h2>${t("hFlow")}</h2><div class="cx-flow" role="img" aria-label="${esc(fl.cols.map(c=>c[0]+": "+c[1].join(", ")).join(" → ")+". "+fl.monitor[0]+": "+fl.monitor[1].join(" → "))}">
    <div class="fl-row">${fl.cols.map((c,i)=>col(c,i)+(i<fl.cols.length-1?'<span class="fl-arrow" aria-hidden="true">→</span>':"")).join("")}</div>
    <div class="fl-mon"><span class="fl-h">${esc(fl.monitor[0])}</span><ol>${fl.monitor[1].map((x,i)=>`<li>${esc(x)}</li>${i<fl.monitor[1].length-1?'<span class="fl-arrow" aria-hidden="true">→</span>':""}`).join("")}</ol></div>
  </div></section>`;
}
function renderCase(slug){
  const p0=PROJECTS.find(x=>x.slug===slug); if(!p0) return false;
  const p=LP(p0), c=p.case, lane=LL(LANES.find(l=>l.id===p.lane));
  const i=PROJECTS.indexOf(p0), next=LP(PROJECTS[(i+1)%PROJECTS.length]);
  const dax=c.dax?`<pre class="code">${esc(c.dax).replace(/^(.*?=)/,'<span class="k">$1</span>').replace(/\b(VAR|RETURN|CALCULATE|DIVIDE|SAMEPERIODLASTYEAR)\b/g,'<span class="k">$1</span>')}</pre>`:"";
  $("#case").innerHTML = `
    <a class="back" href="#p-${p.slug}">${t("back")}</a>
    <div class="case-head">
      <div><span class="eyebrow">${esc(lane.name)} · ${esc(p.domain)}</span><h1>${esc(p.title)}</h1><p class="lede">${esc(p.lede)} ${esc(p.side)}</p></div>
      <div class="kpi"><b style="font-size:40px">${esc(p.kpi.v)}</b><span>${esc(p.kpi.l)}</span></div>
    </div>
    ${SHOW_DRAFT_NOTES&&p.draft?`<div class="draft"><b>Rascunho.</b> Texto-base gerado a partir do resumo do projeto. Revise os detalhes técnicos e desligue este aviso em SHOW_DRAFT_NOTES.</div>`:""}
    <div class="frame" style="margin-top:28px"><div class="frame-bar"><div class="lights"><i></i><i></i><i></i><span class="mono">${esc(p.file)}</span></div><span class="live">${p.state?t(p.state):(p.internal?t("internal"):(p.cover?t("published"):t("preview")))}</span></div>
      <div class="frame-view">${c.video?caseVideo(c.video):(p.cover?`<img src="${esc(p.cover)}" data-slug="${p.slug}" alt="${esc(t("altShot",{t:p.title}))}">`:mockSVG(p))}</div></div>
    ${c.video?`<p class="cv-cap">${esc(c.video.cap)}</p>`:""}
    <div class="case-grid">
      <aside class="meta"><dl style="margin:0;display:grid;gap:18px">
        <div><dt>${t("domain")}</dt><dd>${esc(p.domain)}</dd></div>
        <div><dt>${t("tools")}</dt><dd>${esc(p.tools.join(" · "))}</dd></div>
        <div><dt>${t("topics")}</dt><dd>${esc(p.tags.join(" · "))}</dd></div></dl>
        <div class="actions">
          ${p.app?`<a class="btn btn-accent" ${appLink(p)}>${t("openApp")} ${/^https?:/.test(p.app)?"↗":"→"}</a>`:""}
          ${p.report?`<a class="btn btn-accent" href="${esc(p.report)}" target="_blank" rel="noopener">${t("openReport")} ↗</a>`:""}
          ${p.repo?`<a class="btn btn-ghost" href="${esc(p.repo)}" target="_blank" rel="noopener">${t("github")}</a>`:""}
        </div>
      </aside>
      <div class="case-body">
        <section><h2>${t("hQuestion")}</h2><p>${esc(c.pergunta)}</p>${c.contexto?`<p class="cx-ctx">${esc(c.contexto)}</p>`:""}</section>
        ${c.nums?`<section class="cx-nums">${c.nums.map(n=>`<div><b>${esc(n[0])}</b><span>${esc(n[1])}</span></div>`).join("")}</section>`:""}
        ${c.flow?caseFlow(c.flow):""}
        ${c.families?`<section><h2>${t("hRuns")}</h2><p class="cx-note">${esc(c.families.note)}</p><div class="cx-fam">${c.families.items.map(f=>`<div><b>${esc(f[0])}</b><h3>${esc(f[1])}</h3><p>${esc(f[2])}</p></div>`).join("")}</div></section>`:""}
        ${c.example?`<section><h2>${esc(c.example.title)}</h2><p>${esc(c.example.intro)}</p><ol class="cx-steps">${c.example.steps.map(x=>`<li>${esc(x)}</li>`).join("")}</ol></section>`:""}
        <section><h2>${t("hData")}</h2><ul>${c.dados.map(d=>`<li>${esc(d)}</li>`).join("")}</ul></section>
        <section><h2>${t("hBuilt")}</h2><ul>${c.tecnicas.map(d=>`<li>${esc(d)}</li>`).join("")}</ul>${dax}</section>
        ${c.decisions?`<section><h2>${t("hDecisions")}</h2><div class="cx-dec">${c.decisions.map(d=>`<div><h3>${esc(d[0])}</h3><p>${esc(d[1])}</p></div>`).join("")}</div></section>`:""}
        ${p.gallery?`<section><h2>${t("hPages")}</h2><div class="gallery">${p.gallery.map(g=>`<figure><img src="${esc(g.src)}" alt="${esc(g.cap)}" loading="lazy"><figcaption>${esc(g.cap)}</figcaption></figure>`).join("")}</div></section>`:""}
        <section><h2>${t("hResult")}</h2><p>${esc(c.resultado)}</p>${c.falta?`<h3 class="cx-sub">${t("hMissing")}</h3><ul>${c.falta.map(d=>`<li>${esc(d)}</li>`).join("")}</ul>`:""}${c.footnote?`<p class="cx-foot">${esc(c.footnote)}</p>`:""}</section>
        <section><a class="btn btn-ghost" href="#/case/${next.slug}">${esc(t("next",{t:next.title}))} <span class="arrow">→</span></a></section>
      </div>
    </div>`;
  return true;
}

/* ============================ ROTAS & UI ============================ */
/* endereços antigos de cases continuam funcionando */
const SLUG_OLD={"vela-people-analytics":"people-analytics-rh"};
function route(){
  const old=location.hash.match(/^#\/case\/([\w-]+)/);
  if(old && SLUG_OLD[old[1]]) history.replaceState(null,"","#/case/"+SLUG_OLD[old[1]]);
  const m=location.hash.match(/^#\/case\/([\w-]+)/);
  if(m && renderCase(m[1])){ $("#home").hidden=true; $("#case").hidden=false; window.scrollTo({top:0,behavior:"instant"}); }
  else{
    const wasCase=!$("#case").hidden;
    $("#case").hidden=true; $("#home").hidden=false;
    const t=location.hash && document.getElementById(location.hash.slice(1));
    if(wasCase && t) requestAnimationFrame(()=>t.scrollIntoView({behavior:"instant",block:"start"}));
  }
  $("#links").classList.remove("open");
}
renderHome(); route(); addEventListener("hashchange",route);

/* Destaque de seção ativa (índice e menu) */
const spy=new IntersectionObserver(es=>es.forEach(e=>{ if(!e.isIntersecting) return;
  const id=e.target.id;
  document.querySelectorAll("[data-nav]").forEach(a=>a.classList.toggle("on",a.dataset.nav===id));
}),{rootMargin:"-45% 0px -50% 0px"});
document.querySelectorAll("#produtos,#projetos,#trajetoria,#stack,#contato").forEach(el=>spy.observe(el));

/* Tema */
$("#themeBtn").addEventListener("click",()=>{const r=document.documentElement;
  const dark=r.dataset.theme?r.dataset.theme==="dark":matchMedia("(prefers-color-scheme: dark)").matches;
  r.dataset.theme=dark?"light":"dark"; try{localStorage.setItem("ld-theme",r.dataset.theme)}catch(e){} });
try{const t=localStorage.getItem("ld-theme"); if(t) document.documentElement.dataset.theme=t;}catch(e){}

/* Menu mobile */
$("#menuBtn").addEventListener("click",e=>{const o=$("#links").classList.toggle("open");e.currentTarget.setAttribute("aria-expanded",o);});

/* Se uma captura não carregar, mostra a prévia ilustrativa (ou esconde a figura da galeria) */
document.addEventListener("error",e=>{
  const im=e.target; if(!im||im.tagName!=="IMG") return;
  if(im.dataset.slug){ const p=PROJECTS.find(x=>x.slug===im.dataset.slug); if(p) im.outerHTML=mockSVG(LP(p)); }
  else if(im.closest(".gallery figure")) im.closest("figure").hidden=true;
},true);

/* Troca de idioma: refaz cards, trilhas, trajetória e o case aberto */
onLang.push(()=>{
  renderHome();
  route();
});
