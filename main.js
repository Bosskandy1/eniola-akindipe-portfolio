/* Portfolio interactions: repository index, copy-email, motion and canvas. */
var activeLang = "All";
var grid = document.getElementById("repoGrid");
var countEl = document.getElementById("repoCount");
var searchEl = document.getElementById("repoSearch");
var filtersEl = document.getElementById("langFilters");

function esc(s){return s.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");}

var langs = ["All"];
window.PORTFOLIO_REPOSITORIES.forEach(function(r){ if(langs.indexOf(r.lang)===-1) langs.push(r.lang); });
langs.sort(function(a,b){
  if(a==="All") return -1; if(b==="All") return 1;
  var ca=window.PORTFOLIO_REPOSITORIES.filter(function(r){return r.lang===a;}).length;
  var cb=window.PORTFOLIO_REPOSITORIES.filter(function(r){return r.lang===b;}).length;
  return cb-ca;
});
langs.forEach(function(l){
  var c = l==="All" ? window.PORTFOLIO_REPOSITORIES.length : window.PORTFOLIO_REPOSITORIES.filter(function(r){return r.lang===l;}).length;
  var b = document.createElement("button");
  b.type = "button";
  b.innerHTML = esc(l) + '<span class="cnt">' + c + "</span>";
  b.setAttribute("aria-pressed", l==="All" ? "true" : "false");
  b.addEventListener("click", function(){
    activeLang = l;
    var btns = filtersEl.querySelectorAll("button");
    for(var i=0;i<btns.length;i++) btns[i].setAttribute("aria-pressed","false");
    b.setAttribute("aria-pressed","true");
    render(true);
  });
  filtersEl.appendChild(b);
});

function render(anim){
  var q = searchEl.value.trim().toLowerCase();
  var shown = window.PORTFOLIO_REPOSITORIES.filter(function(r){
    if(activeLang!=="All" && r.lang!==activeLang) return false;
    if(!q) return true;
    return (r.n+" "+r.d+" "+r.fork+" "+r.lang).toLowerCase().indexOf(q)!==-1;
  });
  countEl.textContent = "Showing " + shown.length + " of " + window.PORTFOLIO_REPOSITORIES.length + " repositories" +
    (activeLang!=="All" ? " · " + activeLang : "") + (q ? ' · matching "' + searchEl.value.trim() + '"' : "");
  if(!shown.length){
    grid.innerHTML = '<div class="empty"><b>No repositories match</b>Try a different search term or language filter.</div>';
    return;
  }
  grid.innerHTML = shown.map(function(r){
    var desc = r.d ? '<p class="desc">'+esc(r.d)+'</p>' : '<p class="desc none">No description on GitHub.</p>';
    var live = r.live ? '<a class="live-link" href="'+esc(r.live)+'" target="_blank" rel="noopener">Live site</a>' : "";
    return '<article class="repo' + (anim ? ' anim' : '') + '"' + (anim ? ' style="animation-delay:' + Math.min(shown.indexOf(r)*35,320) + 'ms"' : '') + '>' +
      '<div><h3><a href="https://github.com/Bosskandy1/'+esc(r.n)+'" target="_blank" rel="noopener">'+esc(r.n)+'</a></h3>' +
      '<p class="fork">Fork of '+esc(r.fork)+'</p></div>' + desc +
      '<div class="side"><span class="lang"><i style="background:'+(window.PORTFOLIO_LANGUAGE_COLORS[r.lang]||"#8b949e")+'"></i>'+esc(r.lang)+'</span>'+live+'</div>' +
      '</article>';
  }).join("");
}
searchEl.addEventListener("input", function(){ render(false); });
render(true);

document.getElementById("year").textContent = new Date().getFullYear();

var copyBtn = document.getElementById("copyEmail");
copyBtn.addEventListener("click", function(){
  var email = "akindipeeniola6@gmail.com";
  function done(){ copyBtn.textContent = "Copied"; setTimeout(function(){ copyBtn.textContent = "Copy email"; }, 2200); }
  if(navigator.clipboard && navigator.clipboard.writeText){
    navigator.clipboard.writeText(email).then(done, function(){ fallback(); });
  } else { fallback(); }
  function fallback(){
    var ta = document.createElement("textarea");
    ta.value = email; ta.style.position = "fixed"; ta.style.opacity = "0";
    document.body.appendChild(ta); ta.select();
    try{ document.execCommand("copy"); done(); }catch(e){ copyBtn.textContent = email; }
    document.body.removeChild(ta);
  }
});

(function(){
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* scroll progress + header state */
  var bar = document.getElementById("progress"), header = document.querySelector("header"), ticking = false;
  function onScroll(){
    var h = document.documentElement;
    var max = h.scrollHeight - h.clientHeight;
    bar.style.transform = "scaleX(" + (max > 0 ? (h.scrollTop / max) : 0) + ")";
    header.classList.toggle("scrolled", h.scrollTop > 24);
    ticking = false;
  }
  window.addEventListener("scroll", function(){ if(!ticking){ ticking = true; requestAnimationFrame(onScroll); } }, {passive:true});
  onScroll();

  /* scroll reveals */
  var targets = document.querySelectorAll(
    ".sec-head,.exp-col,.about-grid > *,.skill,.job,.work,.careflow,.edu article,.contact-grid > *,.controls,.countline");
  if(reduced || !("IntersectionObserver" in window)){
    targets.forEach(function(el){ el.classList.add("in"); });
  } else {
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(e, i){
        if(e.isIntersecting){
          e.target.style.transitionDelay = Math.min(i * 90, 270) + "ms";
          e.target.classList.add("in");
          io.unobserve(e.target);
        }
      });
    }, {threshold: 0.12, rootMargin: "0px 0px -6% 0px"});
    targets.forEach(function(el){ el.classList.add("rv"); io.observe(el); });
  }

  /* count-up stats */
  var stats = document.querySelectorAll(".stat");
  function countUp(el){
    var n = el.querySelector(".n"), raw = n.textContent.trim();
    var m = raw.match(/^([^0-9]*)([0-9,]+)(.*)$/);
    el.classList.add("in");
    if(!m || reduced) return;
    var prefix = m[1], target = parseInt(m[2].replace(/,/g,""), 10), suffix = m[3];
    var start = null, dur = 1500;
    function step(t){
      if(!start) start = t;
      var p = Math.min((t - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      n.textContent = prefix + Math.round(target * eased).toLocaleString("en-US") + suffix;
      if(p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  if("IntersectionObserver" in window && !reduced){
    var sio = new IntersectionObserver(function(entries){
      entries.forEach(function(e){ if(e.isIntersecting){ countUp(e.target); sio.unobserve(e.target); } });
    }, {threshold: 0.4});
    stats.forEach(function(el){ sio.observe(el); });
  } else {
    stats.forEach(function(el){ el.classList.add("in"); });
  }

  /* hero pointer glow + magnetic primary buttons */
  var hero = document.getElementById("hero");
  if(!reduced && window.matchMedia("(pointer: fine)").matches){
    hero.addEventListener("pointermove", function(e){
      var r = hero.getBoundingClientRect();
      hero.style.setProperty("--mx", ((e.clientX - r.left) / r.width * 100) + "%");
      hero.style.setProperty("--my", ((e.clientY - r.top) / r.height * 100) + "%");
    });
    document.querySelectorAll(".btn.primary").forEach(function(btn){
      btn.addEventListener("pointermove", function(e){
        var r = btn.getBoundingClientRect();
        btn.style.transform = "translate(" + ((e.clientX - r.left - r.width/2) * .12) + "px," +
          ((e.clientY - r.top - r.height/2) * .22 - 3) + "px)";
      });
      btn.addEventListener("pointerleave", function(){ btn.style.transform = ""; });
    });
  }

  /* evaluation card cycles through rubric scenarios */
  var card = document.getElementById("evalCard");
  if(card && !reduced){
    var scenarios = [
      {s:[[62,88],[74,91],[58,84]], v:"B", why:"fewer hallucinations, evidence cited"},
      {s:[[90,71],[86,68],[93,75]], v:"A", why:"follows the instruction, tighter reasoning"},
      {s:[[77,82],[69,89],[81,86]], v:"B", why:"more relevant, clearer structure"}
    ];
    var crits = card.querySelectorAll(".crit");
    var verdict = document.getElementById("evalVerdict"), stamp = document.getElementById("evalStamp");
    var idx = 0, timer = null;
    function apply(sc){
      crits.forEach(function(c, i){
        var bars = c.querySelectorAll(".bar i"), scores = c.querySelectorAll(".score");
        bars[0].style.width = sc.s[i][0] + "%"; scores[0].textContent = sc.s[i][0];
        bars[1].style.width = sc.s[i][1] + "%"; scores[1].textContent = sc.s[i][1];
      });
      verdict.innerHTML = "Preferred: <strong>Response " + sc.v + "</strong> — " + sc.why + ".";
      stamp.classList.remove("pop"); void stamp.offsetWidth; stamp.classList.add("pop");
    }
    function cycle(){ idx = (idx + 1) % scenarios.length; apply(scenarios[idx]); }
    if("IntersectionObserver" in window){
      new IntersectionObserver(function(entries){
        entries.forEach(function(e){
          if(e.isIntersecting && !timer){ timer = setInterval(cycle, 3600); }
          else if(!e.isIntersecting && timer){ clearInterval(timer); timer = null; }
        });
      }, {threshold: 0.25}).observe(card);
    } else { timer = setInterval(cycle, 3600); }
  }

  /* hero node-network canvas */
  var canvas = document.getElementById("heroCanvas");
  if(canvas && !reduced){
    var ctx = canvas.getContext("2d"), W = 0, H = 0, pts = [], running = true, raf = null;
    function resize(){
      var r = hero.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = r.width; H = r.height;
      canvas.width = W * dpr; canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var count = Math.max(26, Math.min(64, Math.round(W * H / 26000)));
      pts = [];
      for(var i = 0; i < count; i++){
        pts.push({x: Math.random()*W, y: Math.random()*H,
                  vx: (Math.random()-.5)*.32, vy: (Math.random()-.5)*.32,
                  r: Math.random()*1.7 + .8, amber: Math.random() < .14});
      }
    }
    function frame(){
      if(!running){ raf = null; return; }
      ctx.clearRect(0, 0, W, H);
      var i, j, p, q, dx, dy, d;
      for(i = 0; i < pts.length; i++){
        p = pts[i]; p.x += p.vx; p.y += p.vy;
        if(p.x < 0 || p.x > W) p.vx *= -1;
        if(p.y < 0 || p.y > H) p.vy *= -1;
      }
      for(i = 0; i < pts.length; i++){
        for(j = i + 1; j < pts.length; j++){
          p = pts[i]; q = pts[j]; dx = p.x - q.x; dy = p.y - q.y; d = dx*dx + dy*dy;
          if(d < 15000){
            ctx.strokeStyle = "rgba(53,214,189," + (0.14 * (1 - d/15000)) + ")";
            ctx.lineWidth = 1;
            ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
          }
        }
      }
      for(i = 0; i < pts.length; i++){
        p = pts[i];
        ctx.fillStyle = p.amber ? "rgba(242,176,78,.75)" : "rgba(120,230,212,.65)";
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.2832); ctx.fill();
      }
      raf = requestAnimationFrame(frame);
    }
    resize(); frame();
    var rto;
    window.addEventListener("resize", function(){ clearTimeout(rto); rto = setTimeout(resize, 180); });
    if("IntersectionObserver" in window){
      new IntersectionObserver(function(entries){
        entries.forEach(function(e){
          running = e.isIntersecting;
          if(running && !raf) frame();
        });
      }, {threshold: 0.02}).observe(hero);
    }
  }
})();

/* Highlight the section currently in view in the header navigation. */
(function () {
  var links = Array.prototype.slice.call(document.querySelectorAll('header nav a[href^="#"]'));
  var sections = links.map(function (link) {
    return document.querySelector(link.getAttribute('href'));
  }).filter(Boolean);
  if (!('IntersectionObserver' in window) || !sections.length) return;
  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      links.forEach(function (link) {
        var active = link.getAttribute('href') === '#' + entry.target.id;
        link.classList.toggle('is-active', active);
        if (active) link.setAttribute('aria-current', 'true');
        else link.removeAttribute('aria-current');
      });
    });
  }, { rootMargin: '-35% 0px -55% 0px', threshold: 0 });
  sections.forEach(function (section) { observer.observe(section); });
})();
