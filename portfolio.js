(() => {
  'use strict';
  const one = (selector, root=document) => root.querySelector(selector);
  const all = (selector, root=document) => [...root.querySelectorAll(selector)];
  const projects = [
    {
      client: 'Comprehensive Rehab Consultants (CRC) · United States',
      title: 'One lakehouse for healthcare reporting',
      text: 'I brought clinical records, billing and payroll into Databricks and Power BI, cutting infrastructure costs by over 80%.',
      result: 'Infrastructure costs fell by over 80% and processing time fell by 90%. Routine reporting no longer needed manual intervention.',
      challenge: 'Separate tools handled clinical, billing and operational data. Maintaining overlapping systems made reporting costly and left staff with manual work.',
      work: 'I consolidated the workflows into Databricks and Power BI. Metadata-driven PySpark pipelines landed source records in Databricks Volumes. I applied quality checks and built dimensional data marts to give reports consistent definitions.',
      tools: 'Databricks · PySpark · Power BI · Kimball modeling · Data quality',
      featured: true, filter: 'analytics', colors:['#e2f6f5','#118b93','#59d9d2'],art:'merge'
    },
    {
      client: 'Almajdouie Motors · Saudi Arabia',
      title: 'Moving Oracle BI to Microsoft Fabric',
      text: 'I led the migration from separate Oracle BI reports to a shared analytics platform for an automotive group.',
      result: 'Teams could build reports from shared Power BI models instead of recreating business rules in each report.',
      challenge: 'Reporting logic was scattered across Oracle BI. Moving reports one at a time would have carried that fragmentation into Fabric.',
      work: 'As Principal Consultant at Systems Limited, I designed the flow from source ingestion to a Fabric lakehouse. I organized the curated data into star schemas, then built reusable semantic models for Power BI.',
      tools: 'Microsoft Fabric · Oracle BI · Power BI · Dimensional modeling',
      filter: 'migration', colors: ['#ebe7ff','#7052e4','#ae99ff'],art:'planes'
    },
    {
      client: 'Mercy Healthcare · United States',
      title: 'Critical reports in under 10 minutes',
      text: 'I led 15 people through a move from SAP HANA to Azure Databricks. Critical reports had taken six hours.',
      result: 'The reporting delay fell from six hours to under ten minutes. The team retired SAP HANA and its licensing dependency.',
      challenge: 'Critical healthcare reports depended on several processing steps and complex logic inside SAP HANA. The team needed faster updates and a way to verify that the results still matched.',
      work: 'At Addo AI, I led the rewrite in Spark SQL, checked data lineage and compared the new outputs with HANA. We used Delta Lake and Unity Catalog to govern the data and streamed incremental changes instead of waiting for the whole workflow.',
      tools: 'Azure Databricks · SAP HANA · Spark SQL · Delta Lake · Unity Catalog',
      filter: 'migration', colors:['#e0f4ff','#2771ce','#70c6ff'],art:'wave'
    },
    {
      client: 'Fragrance manufacturer · United Arab Emirates',
      title: 'A faster supply chain pipeline',
      text: 'I rebuilt Dynamics 365 and AX reporting with reusable Spark components. A four-hour run now takes less than half an hour.',
      result: 'Processing time dropped from four hours to under 30 minutes. Manual pipeline work fell by 80%.',
      challenge: 'Supply chain reports depended on lengthy ERP processing and repeated engineering work whenever a new data source was added.',
      work: 'At Confiz, I designed a framework that reads ingestion and transformation rules from metadata. I tuned the Spark workloads, built shared reporting tables and supported the framework in production.',
      tools: 'Dynamics 365/AX · Microsoft Fabric · Azure Databricks · Spark SQL · Power BI',
      filter: 'analytics', colors:['#ffebef','#cf597c','#ffa38f'],art:'bars'
    },
    {
      client: 'Atlas HXM · Workforce analytics',
      title: 'Live workforce dashboards',
      text: 'I replaced static CSV exports with Power BI dashboards that combine HR, customer and invoicing data.',
      result: 'Product teams could use the same reporting models across dashboards, with live updates in place of one-off exports.',
      challenge: 'HR and invoicing information lived in separate microservices. Product teams had to reconcile data between exports and define reporting logic for each request.',
      work: 'At Techlogix, I used Azure Event Hubs to capture new events and Databricks to organize them in a lakehouse. I worked with product owners on shared definitions before building the reporting layer.',
      tools: 'Azure Event Hubs · ADLS Gen2 · Azure Databricks · Delta Lake · Power BI',
      filter: 'analytics', colors:['#e8eefd','#465bb9','#9eaaff'],art:'helix'
    },
    {
      client: 'Open source · Python',
      title: 'EDI 837 healthcare claims parser',
      text: 'I built a reusable Python library that extracts structured records from complex claims files for further analysis.',
      result: 'Engineers can process a single claim file or a batch, validate the structure and export the extracted fields to CSV.',
      challenge: 'Healthcare claims arrive in nested transaction segments. Turning those segments into tables for analytics was a manual process that depended on specialized tools.',
      work: 'I wrote a Python parser that extracts key fields, checks the file structure and produces tabular output. I packaged the parser for use in Databricks and shared the code on GitHub.',
      tools: 'Python · EDI 837 · Databricks · CSV',
      url:'https://github.com/mehru-un-nisa/edi-837-parser',
      filter: 'code', colors:['#f2e7ff','#8545c7','#db93fa'],art:'code'
    }
  ];
  // Small project-specific illustrations. All strokes and fills are local SVG.
  function illustration(item) {
    const id=item.art, [wash,tint,light]=item.colors;
    const series=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
    const fill='url(#'+id+'-fill)', glass='url(#'+id+'-glass)';
    const sphere=(x,y,r)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+glass+'" />';
    let shapes='';
    if(id==='planes'){
      shapes=series(6,i=>`<g transform="translate(${(i-2.5)*7},${169-i*19})">
        <path d="M-104 0 -12-39Q0-44 12-39L104 0V7L12 47Q0 52-12 47L-104 7Z" fill="${fill}"/>
        <path d="M-100-4-10-42Q0-46 10-42L100-4Q110 0 100 4L10 42Q0 46-10 42L-100 4Q-110 0-100-4Z" fill="${glass}" stroke="white" opacity=".92"/></g>`);
    } else if(id==='wave'){
      shapes=series(44,i=>`<path d="M-338 122 C-165 ${100+i*4} -127 ${-96+i*5} -30 ${132+i} S75 ${-51+i*2} 138 ${75+i*3} S240 109 335 92" transform="translate(0 ${i*.5-10})" stroke="${fill}" opacity="${.22+.014*i}" stroke-width="1.85" fill="none"/>`);
    } else if(id==='merge'){
      shapes=series(12,i=>`<path d="M-320 ${40+i*15} C-105 ${30+i*19} -129 122 0 122 S120 ${240-i*19} 320 ${216-i*17}" fill="none" stroke="${tint}" opacity=".28" stroke-width="1.4"/>`)+sphere(0,122,64)+sphere(-120,95,21)+sphere(138,162,28)+sphere(-196,171,10);
    } else if(id==='bars'){
      shapes=series(11,i=>{const h=45+11*i+16*Math.sin(i*.9);return `<g transform="translate(${(i-5)*22} ${190-i*2})"><rect y="${-h}" width="18" height="${h}" rx="7" fill="${fill}"/><rect x="1" y="${-h}" width="14" height="${h-5}" rx="7" fill="${glass}" opacity=".8"/></g>`});
    } else if (id==='helix'){
      shapes=series(43,i=>{const x=(i-21)*10, y=75*Math.sin(i*.21),r=7+4*Math.cos(i*.21);return `<path d="M${x} ${122-y}v${2*y}" stroke="${light}" opacity=".44" stroke-width="1.5"/>`+sphere(x,122-y,r)+sphere(x,122+y,14-r)});
    }else{
      shapes=series(8,i=>`<path d="M-58 66 -116 122 -58 178 M58 66 116 122 58 178 M23 44 -23 200" stroke="${i===7?glass:fill}" stroke-width="25" stroke-linecap="round" stroke-linejoin="round" fill="none" transform="translate(${7-i},${9-i*1.6})"/>`);
    }
    return `<span aria-hidden="true" class="art" style="--wash:${wash};--tint:${tint}"><svg viewBox="-300 0 600 245" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id="${id}-fill" x2="1" y2=".3"><stop stop-color="${light}"/><stop offset=".46" stop-color="${tint}"/><stop offset=".7" stop-color="${light}"/><stop offset="1" stop-color="${tint}"/></linearGradient>
      <radialGradient id="${id}-glass" cx=".28" cy=".2" r=".86"><stop stop-color="#fff"/><stop offset=".48" stop-color="${light}"/><stop offset=".86" stop-color="${tint}"/><stop offset=".98" stop-color="${light}"/><stop offset="1" stop-color="#fff"/></radialGradient>
    </defs>
    <ellipse class="orbit" cx="0" cy="122" rx="226" ry="78" transform="rotate(-14 0 122)"/>
    <ellipse class="orbit" cx="0" cy="122" rx="191" ry="110" transform="rotate(18 0 122)" stroke-dasharray="3 5"/>
    ${shapes}${sphere(-177,47,10)}${sphere(177,192,15)}${sphere(146,41,5)}</svg></span>`;
  }
  const projectsGrid=one('.projects'), modal=one('#case'), next=one('#next-case');
  let current=0, filtered=projects.slice();
  function show(item){
    current=filtered.indexOf(item);
    one('#case-body').innerHTML=`
      <p class="case-client">${item.client}</p><h2 id="case-title">${item.title}</h2>
      <p class="result">${item.result}</p>
      <h3>The challenge</h3><p>${item.challenge}</p>
      <h3>My role</h3><p>${item.work}</p>
      <small>${item.tools}</small>
      ${item.url?'<a class="text-link" href="'+item.url+'" target="_blank" rel="noopener"><svg><use href="#git"/></svg>View code on GitHub</a>':''}`;
    next.hidden=filtered.length<2;
    if(!modal.open)modal.showModal();
    modal.scrollTop=0;
    one('.close',modal).focus({preventScroll:true});
  }
  one('.close',modal).onclick=()=>modal.close();
  modal.onclick=e=>{if(e.target===modal)modal.close()};
  next.onclick=()=>show(filtered[(current+1)%filtered.length]);
  const cards=projects.map(p=>{
    const button=document.createElement('button');
    button.className='project'+(p.featured?' featured-project':'');
    button.setAttribute('aria-haspopup','dialog');
    button.setAttribute('aria-label','View project: '+p.title);
    button.innerHTML=illustration(p)+`<span class="project-body"><span class="client">${p.featured?'<span class="featured-label">Featured case study</span>':''}${p.client}</span>
      <span class="project-title">${p.title}</span><span class="project-text">${p.text}</span>
      <span class="project-view">${p.url?'Explore project':'View case study'}<svg aria-hidden="true"><use href="#plus"/></svg></span></span>`;
    button.onclick=()=>show(p);
    projectsGrid.append(button);
    return button;
  });
  const filters=all('[data-filter]');
  filters.forEach(button=>button.onclick=()=>{
    filters.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
    const filter=button.dataset.filter;
    filtered=projects.filter((p,i)=>{
      const show=filter==='all'||filter===p.filter;
      cards[i].hidden=!show;
      return show;
    });
    one('#project-count').textContent=filtered.length+(filtered.length===1?' project':' projects')+' shown';
  });
  const header=one('#masthead'), toggle=one('#nav-toggle'), links=all('#nav a');
  function menu(open){
    toggle.setAttribute('aria-expanded',String(open));
    toggle.setAttribute('aria-label',open?'Close menu':'Open menu');
    one('use',toggle).setAttribute('href',open?'#close':'#menu');
    header.classList.toggle('expanded',open);
  }
  toggle.onclick=()=>menu(!header.classList.contains('expanded'));
  document.addEventListener('click',e=>{if(!toggle.contains(e.target)&&header.classList.contains('expanded'))menu(false)});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&header.classList.contains('expanded')){menu(false);toggle.focus()}});
  header.addEventListener('focusout',e=>{if(e.relatedTarget&&!header.contains(e.relatedTarget))menu(false)});
  matchMedia('(max-width:860px)').addEventListener('change',()=>menu(false));
  const sections=links.map(a=>one(a.hash));
  let active=0,scheduled=false;
  function track(){
    scheduled=false;
    header.classList.toggle('scrolled',scrollY>14);
    let next=0;
    sections.forEach((s,i)=>{if(s.getBoundingClientRect().top<=Math.max(120,innerHeight*.32))next=i});
    if(active!==next){
      links[active].removeAttribute('aria-current');
      links[next].setAttribute('aria-current','location');
      active=next;
    }
  }
  function queueTrack(){if(!scheduled){scheduled=true;requestAnimationFrame(track)}}
  addEventListener('scroll',queueTrack,{passive:true});
  addEventListener('resize',queueTrack);track();
  if ('IntersectionObserver' in window){
    const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{
      if(entry.isIntersecting){
        entry.target.classList.add('shown'); observer.unobserve(entry.target);
      }
    }),{rootMargin:'0px 0px 40px 0px'});
    all('.line,.skills article,.career,.credentials,footer .wrap').forEach(el=>{
      el.classList.add('reveal');observer.observe(el);
    });
  }
  one('#year').textContent=new Date().getFullYear();
})();
