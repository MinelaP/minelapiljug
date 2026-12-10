// Prikaži naziv fajla samo ako slika ili video nedostaju
document.querySelectorAll('.ph img').forEach(img=>{
  const miss=()=>{img.setAttribute('data-broken','');img.style.display='none'};
  img.addEventListener('error',miss);
  if(img.complete&&img.naturalWidth===0)miss();
});
document.querySelectorAll('.ph video').forEach(vid=>{
  const miss=()=>{vid.setAttribute('data-broken','');vid.style.display='none'};
  vid.addEventListener('error',miss);
});

document.getElementById('y').textContent=new Date().getFullYear();

// Mobilni meni
const burger=document.querySelector('.burger'),menu=document.getElementById('menu');
const setMenu=o=>{menu.classList.toggle('open',o);burger.setAttribute('aria-expanded',o);burger.setAttribute('aria-label',o?'Close menu':'Open menu')};
burger.addEventListener('click',()=>setMenu(!menu.classList.contains('open')));
menu.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>setMenu(false)));

// Strelice lijevo i desno: pomjeranje po 1 stavku
document.querySelectorAll('.side-arrow').forEach(btn=>{
  btn.addEventListener('click',()=>{
    const track=document.getElementById(btn.dataset.target);
    const item=track.firstElementChild;
    const gap=parseFloat(getComputedStyle(track).gap)||16;
    const step=item ? item.offsetWidth + gap : 260;
    const dir=btn.classList.contains('next') ? 1 : -1;
    track.scrollBy({left: dir * step, behavior:'smooth'});
  });
});

// Transformacija / izdvajanje mobitela (sa videom ili slikom) na sredinu ekrana
const lb=document.getElementById('lightbox'),lbStage=document.getElementById('lb-stage'),lbClose=document.getElementById('lb-close');

const closeLightbox=()=>{
  lb.classList.remove('open');
  lb.setAttribute('aria-hidden','true');
  setTimeout(()=>{lbStage.innerHTML='';},300);
};

document.querySelectorAll('.phone').forEach(el=>{
  el.addEventListener('click',()=>{
    const type=el.dataset.type;
    lbStage.innerHTML='';

    const phoneFrame=document.createElement('div');
    phoneFrame.className='lb-phone';

    if(type==='video'){
      const v=document.createElement('video');
      v.src=el.dataset.src;
      v.controls=true;
      v.autoplay=true;
      v.playsInline=true;
      if(el.dataset.muted==='true'){
        v.classList.add('hard-muted');
        v.setAttribute('muted','');
        v.muted=true;
        v.defaultMuted=true;
        v.volume=0;
        const lockMute=()=>{
          if(!v.muted || v.volume!==0){
            v.muted=true;
            v.volume=0;
          }
        };
        v.addEventListener('volumechange',lockMute);
        v.addEventListener('play',lockMute);
        v.addEventListener('loadedmetadata',lockMute);
      }
      phoneFrame.appendChild(v);
    }else{
      const img=el.querySelector('img');
      if(!img || img.hasAttribute('data-broken'))return;
      const big=document.createElement('img');
      big.src=img.src;
      big.alt=img.alt;
      phoneFrame.appendChild(big);
    }

    lbStage.appendChild(phoneFrame);
    lb.classList.add('open');
    lb.setAttribute('aria-hidden','false');
  });
});

lbClose.addEventListener('click',closeLightbox);
lb.addEventListener('click',e=>{if(e.target===lb)closeLightbox()});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){
    setMenu(false);
    closeLightbox();
  }
});

// Kontakt forma: slanje na tvoj mail preko FormSubmit
const form=document.getElementById('form'),status=form.querySelector('.status'),btn=form.querySelector('button[type=submit]');
form.addEventListener('submit',async e=>{
  e.preventDefault();
  if(form.elements._honey.value)return;
  btn.disabled=true;btn.textContent='Sending...';status.className='status';status.textContent='';
  try{
    const r=await fetch(form.action.replace('formsubmit.co/','formsubmit.co/ajax/'),{method:'POST',headers:{Accept:'application/json'},body:new FormData(form)});
    const d=await r.json();
    if(r.ok&&String(d.success)==='true'){form.reset();status.className='status ok';status.textContent='Thank you! Your message was sent and I will reply soon.'}
    else throw new Error();
  }catch(err){
    status.className='status err';status.textContent='Something went wrong. Please try again or message me on Instagram.';
  }
  btn.disabled=false;btn.textContent='Send message';
});