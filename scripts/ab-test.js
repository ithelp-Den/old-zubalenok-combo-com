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

  function sendEvent(type){
    console.log('%c [TRACKING] Відправляю подію: ' + type, 'color: #0f0; font-weight: bold; font-size: 14px;');

    fetch('https://a-b-flax.vercel.app/api/events', {
      method:'POST',
      headers:{'Content-Type':'application/json'},
      keepalive: true,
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
    }).catch(e => console.error('Помилка відправки:', e));
  }

  var currentUrl = window.location.href.toLowerCase();

  if (currentUrl.includes('thankyoupage')) {
      sendEvent('lead');
  } else {
      sendEvent('page_view');
  }

  document.addEventListener('DOMContentLoaded', function(){
    var show = variant==='A'?'.a-test':'.b-test';
    var hide = variant==='A'?'.b-test':'.a-test';

    document.querySelectorAll(show).forEach(el=>{ el.style.display='flex'; el.style.opacity='1'; });
    document.querySelectorAll(hide).forEach(el=>{ el.style.display='none'; el.style.opacity='0'; });

    document.addEventListener('click', e=>{
      if(e.target.closest('.button-test-AB')) sendEvent('click');
    });
  });

})();