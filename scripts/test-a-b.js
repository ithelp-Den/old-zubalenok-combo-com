(function(){
  var variant = sessionStorage.getItem('ab_variant');
  if(!variant){
    variant = Math.random() < 0.5 ? 'A' : 'B';
    sessionStorage.setItem('ab_variant', variant);
  }
  document.documentElement.classList.add(variant === 'A' ? 'a-test' : 'b-test');

  var userId = localStorage.getItem('ab_user_id');
  if(!userId){
    userId = 'user_'+Math.random().toString(36).slice(2,10);
    localStorage.setItem('ab_user_id', userId);
  }

  var params = new URLSearchParams(location.search);
  var utm = {
    source: params.get("utm_source")||"",
    medium: params.get("utm_medium")||"",
    campaign: params.get("utm_campaign")||"",
    content: params.get("utm_content")||""
  };

  function safeFetch(url, options, timeout=1200){
    return Promise.race([
      fetch(url, options),
      new Promise((_, reject)=> setTimeout(()=>reject(new Error("timeout")), timeout))
    ]).catch(()=>null);
  }

  function sendEvent(type){
    safeFetch('https://a-b-flax.vercel.app/api/events', {
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify({
        website: location.hostname,
        variant: variant,
        event: type,
        utm_source: utm.source,
        utm_medium: utm.medium,
        utm_campaign: utm.campaign,
        utm_content: utm.content,
        user_id: userId,
        timestamp: new Date().toISOString()
      })
    });
  }

  // Відправка події page_view
  if(location.pathname === '/') sendEvent('page_view');

  // Відправка події lead лише один раз на користувача
  if (location.href.includes('thankyoupage')) {

  // Унікальний ключ для кожного юзера (безпечніше)
  const leadKey = 'lead_sent_' + userId;

  if (!localStorage.getItem(leadKey)) {
    sendEvent('lead');
    localStorage.setItem(leadKey, 'true');
  }
}


  document.addEventListener('DOMContentLoaded', function(){
    var show = variant==='A'?'.a-test':'.b-test';
    var hide = variant==='A'?'.b-test':'.a-test';

    document.querySelectorAll(show).forEach(el=>{
      el.style.display='flex';
      el.style.opacity='1';
    });
    document.querySelectorAll(hide).forEach(el=>{
      el.style.display='none';
      el.style.opacity='0';
    });

    document.addEventListener('click', e=>{
      if(e.target.closest('.button-test-AB')) sendEvent('click');
    });
  });
})();