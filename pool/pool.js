'use strict';
(() => {
  const modes = ['empresas','consumidores'];
  const $ = id => document.getElementById(id);
  const format = $('format'), qty = $('quantity'), input = $('csv-upload');
  const qtyError = $('qty-error'), notice = $('upload-status'), catalogNote = $('catalog-status');
  const euros = new Intl.NumberFormat('es-ES', {style:'currency',currency:'EUR',maximumFractionDigits:2});
  const liters = new Intl.NumberFormat('es-ES', {maximumFractionDigits:3});
  const header = ['vista','formato','litros_unidad','eur_unidad'];
  let mode = 'empresas', catalog, uploadVersion = 0;

  function splitCSV(text, sep) {
    const rows=[]; let row=[], value='', state='start';
    for (let i=0;i<text.length;i++) {
      const c=text[i];
      if (state==='quoted') {
        if (c==='"') {
          if (text[i+1]==='"') {value+='"';i++;} else state='closed';
        } else value+=c;
        continue;
      }
      if (c==='\n'||c==='\r'||c===sep) {
        row.push(value.trim());value='';state='start';
        if (c!==sep) {if (c==='\r'&&text[i+1]==='\n') i++;rows.push(row);row=[];}
      } else if (c==='"'&&state==='start') state='quoted';
      else if (c==='"'||state==='closed') throw new Error('Revisa las comillas del CSV.');
      else {value+=c;state='bare';}
    }
    if (state==='quoted') throw new Error('Hay un campo entre comillas sin cerrar.');
    row.push(value.trim());rows.push(row);
    return rows.filter(r=>r.some(Boolean));
  }
  function scaled(text, digits, max, label) {
    if (!new RegExp(`^\\d+(?:[.,]\\d{1,${digits}})?$`).test(text)) throw new Error(`Revisa: ${label}. Usa un número sin símbolos ni separadores de miles.`);
    const [a,b='']=text.split(/[.,]/);
    const n=Number(a)*10**digits+Number(b.padEnd(digits,'0'));
    if (!Number.isSafeInteger(n)||n<1||n>max) throw new Error(`Fuera de rango: ${label}.`);
    return n;
  }
  function parse(text) {
    text=text.replace(/^\uFEFF/,'').trim();
    const initial=text.split(/\r?\n/,1)[0], sep=initial.includes(';')?';':',';
    const [first,...data]=splitCSV(text,sep);
    if (!first||first.length!==4||first.some((x,i)=>x!==header[i])) throw new Error(`Usa las columnas de la plantilla: ${header.join(', ')}.`);
    if (data.length>250) throw new Error('La plantilla admite hasta 250 formatos.');
    const output={empresas:[],consumidores:[]};
    data.forEach((fields,i)=>{
      const [segment,label,l,e]=fields;
      if (fields.length!==4||!modes.includes(segment)||!label||label.length>100||/[\r\n]/.test(label)) throw new Error(`Fila ${i+2}: revisa la vista y el nombre del formato.`);
      if (output[segment].some(item=>item.label.toLocaleLowerCase('es')===label.toLocaleLowerCase('es'))) throw new Error(`Fila ${i+2}: hay un formato repetido en la misma vista.`);
      output[segment].push({label,ml:scaled(l,3,100000000,`litros, fila ${i+2}`),cents:scaled(e,2,100000000,`precio, fila ${i+2}`)});
    });
    if (modes.some(m=>!output[m].length)) throw new Error('Incluye al menos un formato para empresas y otro para consumidores.');
    return output;
  }
  const perLiter = item => euros.format(item.cents*10/item.ml)+'/L';
  function calc() {
    const item=catalog?.[mode]?.[Number(format.value)];
    const selected=$('selected-format');selected.hidden=!item;selected.textContent=item?item.label:'';
    const n=qty.valueAsNumber;
    const bad=!item||!Number.isSafeInteger(n)||n<1||n>99999||!qty.validity.valid;
    qtyError.textContent=item&&bad?'Introduce entre 1 y 99.999 unidades, sin decimales.':'';
    qtyError.hidden=!qtyError.textContent;
    if (item&&bad) qty.setAttribute('aria-invalid','true'); else qty.removeAttribute('aria-invalid');
    $('total-liters').textContent=bad?'—':liters.format(n*item.ml/1000)+' L';
    $('per-liter').textContent=item?perLiter(item):'—';
    $('total-price').textContent=bad?'—':euros.format(n*item.cents/100);
  }
  function updateOptions() {
    const rows=catalog?.[mode]??[];
    format.replaceChildren(...rows.map((r,i)=>new Option(r.label,String(i))));
    format.disabled=qty.disabled=!rows.length;
    $('compare').hidden = rows.length < 2;
    $('compare-list').replaceChildren(...rows.map((row,i)=>({row,i})).sort((a,b)=>a.row.cents*b.row.ml-b.row.cents*a.row.ml).map(({row,i})=>{
      const li=document.createElement('li'), button=document.createElement('button');
      const name=document.createElement('span'), price=document.createElement('strong');
      name.textContent=row.label;price.textContent=perLiter(row);
      button.type='button';button.append(name,price);
      button.setAttribute('aria-label',`${row.label}, ${perLiter(row)}. Elegir formato`);
      button.addEventListener('click',()=>{format.value=String(i);calc();format.focus();});
      li.append(button);return li;
    }));
    calc();
  }
  function show(newMode) {
    mode=newMode;
    modes.forEach(m=>{
      $(m).hidden=m!==mode;
      if (m===mode) $('nav-'+m).setAttribute('aria-current','page'); else $('nav-'+m).removeAttribute('aria-current');
    });
    $('calc-audience').textContent=mode==='empresas'?'Empresas':'Consumidores';
    updateBasis();qty.value='1';updateOptions();
  }
  const updateBasis=()=>{
    stageModel();
    $('calc-basis').textContent=($('reset').hidden?'Precios de ejemplo':'Archivo de prueba')+(mode==='empresas'?', sin IVA ni envío.':', con IVA incluido y sin envío.');
  };
  const stageModel=()=>{document.querySelector('.price-model').hidden=!$('reset').hidden;};
  const showUpload=(msg,error=false)=>{notice.hidden=false;notice.textContent=msg;notice.classList.toggle('upload-error',error);};
  const modeFromHash=()=>location.hash==='#consumidores'?'consumidores':location.hash==='#empresas'?'empresas':mode;
  for (const m of modes) $('nav-'+m).addEventListener('click',event=>{
    if (event.metaKey||event.ctrlKey||event.shiftKey||event.altKey) return;
    event.preventDefault();
    if (location.hash!==`#${m}`) history.pushState({poolMode:m},'',`#${m}`);
    if (m!==mode) show(m);
  });
  window.addEventListener('popstate',event=>{const m=event.state?.poolMode??(location.hash?modeFromHash():'empresas');if (m!==mode) show(m);});
  window.addEventListener('hashchange',()=>{if (modeFromHash()!==mode) show(modeFromHash());});
  format.addEventListener('change',calc);qty.addEventListener('input',calc);
  input.addEventListener('change',async ()=>{
    const v=++uploadVersion, file=input.files?.[0];if(!file)return;
    try {
      if (!/\.csv$/i.test(file.name)||file.size>65536) throw new Error('Selecciona un archivo CSV de hasta 64 KB.');
      const raw=new TextDecoder('utf-8',{fatal:true}).decode(await file.arrayBuffer());
      const updated=parse(raw);
      if(v!==uploadVersion)return;
      catalog=updated;$('reset').hidden=false;updateBasis();updateOptions();
      showUpload(`CSV aplicado solo en este navegador: ${updated.empresas.length} de empresas y ${updated.consumidores.length} de consumidores.`);
      catalogNote.hidden=false;catalogNote.textContent='Datos del archivo de prueba. No son tarifas publicadas.';
    } catch (error) {
      if(v!==uploadVersion)return;
      showUpload('El archivo no se aplicó. '+(error instanceof TypeError?'Vuelve a exportarlo desde Excel como CSV UTF-8.':error.message),true);
    } finally {if(v===uploadVersion) input.value='';}
  });
  async function restore() {
    const v=++uploadVersion;
    $('reset').hidden=true;
    try {
      const response=await fetch('./precios.csv',{cache:'no-store'});
      if (!response.ok) throw new Error('No se pudo cargar el CSV.');
      const next=parse(await response.text());
      if(v!==uploadVersion)return;
      catalog=next;
      catalogNote.hidden=true;catalogNote.textContent='';
    } catch {
      if(v!==uploadVersion)return;
      catalog=null;catalogNote.hidden=false;
      catalogNote.textContent='El archivo de precios no está disponible o no es válido. Puedes probar con un CSV local.';
    }
    updateBasis();updateOptions();
  }
  $('reset').addEventListener('click',()=>{notice.hidden=true;restore();$('csv-upload').focus();});
  $('main').querySelector('.jump-calc').addEventListener('click',event=>{
    if (event.metaKey||event.ctrlKey||event.shiftKey||event.altKey) return;
    event.preventDefault();$('calculadora').scrollIntoView({block:'start'});$('calculadora').focus({preventScroll:true});
  });
  show(modeFromHash());restore();
})();
