
(function(){
  var b=document.querySelector('[data-burger]'),d=document.querySelector('[data-drawer]');
  if(b&&d){
    var last=null;
    function open(){d.classList.add('is-open');document.body.style.overflow='hidden';b.setAttribute('aria-expanded','true');
      last=document.activeElement;var x=d.querySelector('a,button');if(x)x.focus();}
    function close(){d.classList.remove('is-open');document.body.style.overflow='';b.setAttribute('aria-expanded','false');
      if(last&&last.focus)last.focus();}
    b.addEventListener('click',open);
    d.addEventListener('click',function(e){
      if(e.target.closest('[data-close]')||e.target.tagName==='A')close();});
    document.addEventListener('keydown',function(e){if(e.key==='Escape'&&d.classList.contains('is-open'))close();});
    d.addEventListener('keydown',function(e){
      if(e.key!=='Tab')return;
      var f=d.querySelectorAll('a,button');if(!f.length)return;
      var first=f[0],lastEl=f[f.length-1];
      if(e.shiftKey&&document.activeElement===first){e.preventDefault();lastEl.focus();}
      else if(!e.shiftKey&&document.activeElement===lastEl){e.preventDefault();first.focus();}
    });
  }

  var root=document.querySelector('[data-calc]');
  if(!root)return;
  var MAX={l:30,w:5,h:6};
  var kinds=[].slice.call(root.querySelectorAll('.chip[data-kind]'));
  var loads=[].slice.call(root.querySelectorAll('.chip[data-load]'));
  var L=root.querySelector('[data-l]'),W=root.querySelector('[data-w]'),H=root.querySelector('[data-h]'),
      M=root.querySelector('[data-m]'),from=root.querySelector('[data-from]'),to=root.querySelector('[data-to]'),
      intl=root.querySelector('[data-intl]');
  var box=root.querySelector('[data-box]'),verdict=root.querySelector('[data-verdict]'),
      vTitle=root.querySelector('[data-vtitle]'),vText=root.querySelector('[data-vtext]');
  var txt=root.querySelector('[data-txt]'),btn=root.querySelector('[data-copy]'),big=root.querySelector('[data-big]');

  function one(list){var a=list.filter(function(c){return c.classList.contains('is-on');})[0];
    return a?a.getAttribute(a.hasAttribute('data-kind')?'data-kind':'data-load'):'';}
  function num(el){var v=parseFloat((el.value||'').replace(',','.'));return isFinite(v)&&v>0?v:0;}

  function draw(l,w){
    var s=19,pad=14;
    var maxW=600,maxH=120;
    var tw=MAX.l*s, th=MAX.w*s;
    var cw=Math.min(l||0,MAX.l)*s, ch=Math.min(w||0,MAX.w)*s;
    var cx=(tw-cw)/2, cy=(th-ch)/2;
    var over=(l>MAX.l||w>MAX.w);
    var col=over?'#C1440F':'#2A6E49';
    var svg='<svg viewBox="0 0 '+(tw+pad*2)+' '+(th+pad*2+22)+'" role="img" aria-label="Схема трала сверху">';
    svg+='<rect x="'+pad+'" y="'+pad+'" width="'+tw+'" height="'+th+'" rx="6" fill="#fff" stroke="#E2571E" stroke-width="2" stroke-dasharray="7 5"/>';
    if(cw>0&&ch>0){
      svg+='<rect x="'+(pad+cx)+'" y="'+(pad+cy)+'" width="'+cw+'" height="'+ch+'" rx="4" fill="'+col+'" fill-opacity=".18" stroke="'+col+'" stroke-width="2"/>';
      svg+='<text x="'+(pad+cx+cw/2)+'" y="'+(pad+cy+ch/2+5)+'" text-anchor="middle" font-family="Roboto Mono,monospace" font-size="13" fill="'+col+'">'+l.toFixed(1).replace('.',',')+' × '+w.toFixed(1).replace('.',',')+'</text>';
    }
    svg+='<text x="'+pad+'" y="'+(pad+th+18)+'" font-family="Roboto Mono,monospace" font-size="11" fill="#5E6367">контур трала 30 × 5 м</text>';
    svg+='</svg>';
    box.innerHTML=svg;
  }

  function render(){
    var l=num(L),w=num(W),h=num(H),m=num(M);
    draw(l,w);
    var bad=[];
    if(l>MAX.l)bad.push('длина '+l+' м больше 30 м');
    if(w>MAX.w)bad.push('ширина '+w+' м больше 5 м');
    if(h>MAX.h)bad.push('высота '+h+' м больше 6 м');
    verdict.classList.remove('is-ok','is-bad');
    if(!l&&!w&&!h){
      verdict.classList.add('is-ok');
      vTitle.textContent='Укажите габариты груза';
      vText.textContent='Введите длину, ширину и высоту — проверю по параметрам трала 30 × 5 × 6 м.';
    }else if(bad.length){
      verdict.classList.add('is-bad');
      vTitle.textContent='В эти габариты не проходит';
      vText.textContent='Превышение: '+bad.join(', ')+'. Такое обсуждаем отдельно: нужен другой трал или разборный вариант — позвоните.';
    }else{
      verdict.classList.add('is-ok');
      vTitle.textContent='По габаритам проходит';
      vText.textContent='До 30 м в длину, 5 м в ширину и 6 м в высоту. Погрузку, крепление и маршрут согласуем по телефону.';
    }
    if(m&&m<3){vText.textContent+=' Масса меньше 3 т: такой груз уточняем отдельно.';}

    var kname={tehnika:'перевозка техники',negabarit:'негабаритный груз',stroymat:'стройматериалы',
               sypuchie:'сыпучие грузы',naliv:'наливные грузы',konteyner:'контейнер'}[one(kinds)]||'перевозка груза';
    var lname={top:'верхняя',side:'боковая',rear:'задняя',tipper:'самосвальная'}[one(loads)]||'';
    big.textContent=kname.charAt(0).toUpperCase()+kname.slice(1);

    var lines=['Здравствуйте! Нужен трал, Полоцк.'];
    lines.push('Груз: '+kname+'.');
    function fmt(v){return String(v).replace('.',',');}
    var dim=[];
    if(l)dim.push('длина '+fmt(l)+' м');
    if(w)dim.push('ширина '+fmt(w)+' м');
    if(h)dim.push('высота '+fmt(h)+' м');
    if(dim.length)lines.push('Габариты: '+dim.join(', ')+'.');
    if(m)lines.push('Масса: примерно '+fmt(m)+' т.');
    if(lname)lines.push('Погрузка: '+lname+'.');
    if(from.value.trim()||to.value.trim())
      lines.push('Маршрут: '+(from.value.trim()||'—')+' → '+(to.value.trim()||'—')+'.');
    if(intl&&intl.checked)lines.push('Перевозка международная.');
    if(!dim.length&&!from.value.trim())
      lines.push('Подскажите габариты и маршрут — сориентирую по машине и срокам.');
    txt.textContent=lines.join('\n');
  }

  kinds.forEach(function(c){c.addEventListener('click',function(){
    kinds.forEach(function(x){x.classList.remove('is-on');x.setAttribute('aria-pressed','false');});
    c.classList.add('is-on');c.setAttribute('aria-pressed','true');render();});});
  loads.forEach(function(c){c.addEventListener('click',function(){
    loads.forEach(function(x){x.classList.remove('is-on');x.setAttribute('aria-pressed','false');});
    c.classList.add('is-on');c.setAttribute('aria-pressed','true');render();});});
  [L,W,H,M,from,to,intl].forEach(function(el){
    if(!el)return;
    el.addEventListener('input',render);
    if(el.type==='checkbox')el.addEventListener('change',render);});

  if(btn)btn.addEventListener('click',function(){
    var t=txt.textContent;
    function done(){btn.textContent='Скопировано';setTimeout(function(){btn.textContent='Скопировать текст';},1800);}
    if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(t).then(done,done);}
    else{var ta=document.createElement('textarea');ta.value=t;document.body.appendChild(ta);ta.select();
      try{document.execCommand('copy');}catch(e){}document.body.removeChild(ta);done();}
  });
  render();
})();
