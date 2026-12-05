/* Swiftly Auto — "logo dash" animation. No dependencies (Web Animations API).
 *
 *   SwiftlyDash.mount(hostEl)          → builds the lockup inside hostEl (hidden until played)
 *   SwiftlyDash.play(hostEl)           → the S tile dashes in, brakes, streaks settle, wordmark wipes in. Returns a Promise.
 *   SwiftlyDash.reset(hostEl)          → back to hidden, ready to play again
 *   SwiftlyDash.splash({ once: true }) → full-screen opening (used by the Swiftly app before login); click/tap/key skips
 *
 * Generated from brand/logo-dash/logo-dash.template.js — logo paths come from brand/swiftly-icon.svg + wordmark.
 */
(function () {
  if (window.SwiftlyDash) return;
  const S_PATH = "M27.326116792249355 36.84375 35.85617591656753 36.31640625Q35.693706405330175 38.3671875 36.30521791134871 39.44140625Q37.30292232563324 41.1796875 39.84198482563324 41.1796875Q41.73651607563325 41.1796875 42.950799738836096 40.291015625Q44.165083402038945 39.40234375 44.41417312274601 38.23046875Q44.6508083574177 37.1171875 43.861063147948 36.23828125Q43.071317938478295 35.359375 39.682690252282995 34.578125Q34.140527940405875 33.26953125 32.120875173713934 31.1015625Q30.08169115702199 28.93359375 30.79574835638222 25.57421875Q31.26486733038051 23.3671875 32.96138948756483 21.404296875Q34.657911644749156 19.44140625 37.46498200209342 18.318359375Q40.27205235943768 17.1953125 44.74470860943768 17.1953125Q50.23298985943768 17.1953125 52.68001797087289 19.236328125Q55.1270460823081 21.27734375 54.727380143621275 25.73046875L46.28374900999334 26.21875Q46.362715799159986 24.28515625 45.48507996469028 23.40625Q44.60744413022057 22.52734375 42.73244413022057 22.52734375Q41.18947538022057 22.52734375 40.26915028615913 23.181640625Q39.34882519209769 23.8359375 39.14955341553204 24.7734375Q39.004251078452924 25.45703125 39.53254045878963 26.00390625Q40.03714709378122 26.5703125 42.27710971015328 27.05859375Q47.812195258065756 28.30859375 50.05003793796055 29.587890625Q52.28788061785535 30.8671875 53.02776369437894 32.76171875Q53.76764677090253 34.65625 53.269467329488414 37.0Q52.68410648582683 39.75390625 50.666641039757835 42.078125Q48.64917559368884 44.40234375 45.6594836299641 45.603515625Q42.66979166623937 46.8046875 38.50963541623937 46.8046875Q31.20494791623937 46.8046875 28.990263245936305 43.9921875Q26.775578575633244 41.1796875 27.326116792249355 36.84375Z";
  const WORD_PATHS = `<path d="M39.40019399238204 28.52734375 47.93025311670022 28.0Q47.76778360546287 30.05078125 48.379295111481404 31.125Q49.37699952576593 32.86328125 51.91606202576593 32.86328125Q53.81059327576594 32.86328125 55.02487693896879 31.974609375Q56.23916060217164 31.0859375 56.4882503228787 29.9140625Q56.724885557550394 28.80078125 55.935140348080694 27.921875Q55.145395138610986 27.04296875 51.75676745241569 26.26171875Q46.214605140538566 24.953125 44.194952373846625 22.78515625Q42.155768357154685 20.6171875 42.86982555651491 17.2578125Q43.3389445305132 15.05078125 45.03546668769752 13.087890625Q46.73198884488185 11.125 49.53905920222611 10.001953125Q52.34612955957037 8.87890625 56.81878580957037 8.87890625Q62.30706705957037 8.87890625 64.75409517100559 10.919921875Q67.20112328244079 12.9609375 66.80145734375397 17.4140625L58.357826210126035 17.90234375Q58.43679299929268 15.96875 57.55915716482297 15.08984375Q56.68152133035326 14.2109375 54.80652133035326 14.2109375Q53.26355258035326 14.2109375 52.34322748629182 14.865234375Q51.422902392230384 15.51953125 51.22363061566473 16.45703125Q51.078328278585616 17.140625 51.606617658922325 17.6875Q52.111224293913914 18.25390625 54.351186910285975 18.7421875Q59.88627245819845 19.9921875 62.124115138093245 21.271484375Q64.36195781798804 22.55078125 65.10184089451164 24.4453125Q65.84172397103522 26.33984375 65.34354452962111 28.68359375Q64.75818368595952 31.4375 62.740718239890526 33.76171875Q60.72325279382153 36.0859375 57.73356083009679 37.287109375Q54.74386886637206 38.48828125 50.58371261637206 38.48828125Q43.27902511637206 38.48828125 41.064340446069 35.67578125Q38.84965577576593 32.86328125 39.40019399238204 28.52734375ZM70.95327967594243 9.3671875H79.35171717594243L78.9789862382911 25.36328125L86.79312342594244 9.3671875H95.17202967594244L96.2055487382911 25.36328125L102.63296717594244 9.3671875H110.99234217594244L98.59765625 38.0H89.92578125L88.73808020354356 19.97265625L79.90625 38.0H71.234375ZM114.25406092594243 9.3671875H123.12124842594244L117.03515625 38.0H108.16796875ZM129.50796717594244 9.3671875H151.38296717594244L150.07524614223038 15.51953125H137.08696489223038L136.02418208388028 20.51953125H147.11793208388028L145.88908946172546 26.30078125H134.79533946172546L132.30859375 38.0H123.421875ZM154.13687342594244 9.3671875H181.03140467594244L179.52856336100984 16.4375H170.50512586100984L165.921875 38.0H157.07421875L161.65746961100984 16.4375H152.63403211100984ZM185.03531092594244 9.3671875H193.88296717594244L189.29556481958747 30.94921875H203.10415856958747L201.60546875 38.0H178.94921875ZM208.82437342594244 9.3671875H218.64859217594244L222.3748519801092 19.03515625L230.21109217594244 9.3671875H239.97671717594244L225.30683064190222 26.0078125L222.7578125 38.0H213.890625L216.43964314190222 26.0078125Z" fill="#FFFFFF"/><path d="M115.28379918410509 56.4638671875H112.00840855910509L111.23120985646159 58.0H108.29224501271159L113.76778356364288 48.6943359375H116.90352575114288L118.42310438771159 58.0H115.41431532521159ZM115.10847964828584 54.45166015625 114.79120670102085 51.1064453125 113.05818667953584 54.45166015625ZM133.2271585636429 48.6943359375H136.0962991886429L134.9170669358622 54.2421875Q134.741666257531 55.0673828125 134.32874942288865 55.800537109375Q133.9158325882463 56.53369140625 133.25005140973167 57.082763671875Q132.58427023121706 57.6318359375 131.93401962791634 57.85400390625Q131.03001643954534 58.1650390625 129.85570003329534 58.1650390625Q129.17650081454534 58.1650390625 128.3937608387278 58.06982421875Q127.61102086291024 57.974609375 127.13151108308901 57.692138671875Q126.65200130326777 57.40966796875 126.31512888859015 56.88916015625Q125.97825647391254 56.36865234375 125.93060094229574 55.81640625Q125.85289241799859 54.927734375 125.99860990461221 54.2421875L127.17784215739287 48.6943359375H130.0469827823929L128.83941657388178 54.37548828125Q128.6775082554222 55.13720703125 129.00855396691367 55.565673828125Q129.33959967840516 55.994140625 130.08862311590516 55.994140625Q130.83129889715516 55.994140625 131.3431422309265 55.572021484375Q131.85498556469787 55.14990234375 132.01959235513178 54.37548828125ZM143.19678746989285 48.6943359375H151.93751012614285L151.44908669878978 50.9921875H148.51646951128978L147.02691298146158 58.0H144.15142470021158L145.64098123003978 50.9921875H142.70836404253978ZM157.73662403656505 53.353515625Q158.22099975595665 51.07470703125 159.76037820338928 49.80517578125Q161.29975665082193 48.53564453125 163.56586993207193 48.53564453125Q165.88911211957193 48.53564453125 166.88082318559435 49.782958984375Q167.8725342516168 51.0302734375 167.394904712161 53.27734375Q167.04815106346007 54.90869140625 166.27712947794672 55.952880859375Q165.50610789243336 56.9970703125 164.3448110027329 57.577880859375Q163.1835141130325 58.15869140625 161.6346859880325 58.15869140625Q160.0604672380325 58.15869140625 159.13556274039337 57.6572265625Q158.21065824275428 57.15576171875 157.8002643153092 56.0703125Q157.3898703878641 54.98486328125 157.73662403656505 53.353515625ZM160.60941384584072 53.3662109375Q160.3098834566905 54.775390625 160.70268920656065 55.39111328125Q161.09549495643083 56.0068359375 161.99686214393083 56.0068359375Q162.92361995643083 56.0068359375 163.55960987521132 55.40380859375Q164.19559979399185 54.80078125 164.527511846834 53.2392578125Q164.8068036961768 51.92529296875 164.40562643607586 51.319091796875Q164.00444917597497 50.712890625 163.09673433222497 50.712890625Q162.22710542597497 50.712890625 161.56937406647012 51.32861328125Q160.9116427069653 51.9443359375 160.60941384584072 53.3662109375Z" fill="#7D9BFF"/>`;
  const reduce = () => window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  const css = `
.sd{--sd-h:clamp(54px,9vw,104px);position:relative;display:inline-flex;align-items:center;gap:calc(var(--sd-h)*.16);height:var(--sd-h);isolation:isolate}
.sd *{box-sizing:border-box}
.sd-lane{position:absolute;left:-40vw;right:-40vw;top:calc(100% + var(--sd-h)*.22);height:max(3px,calc(var(--sd-h)*.05));border-radius:9px;
  background:repeating-linear-gradient(90deg,#FFC21A 0 calc(var(--sd-h)*.42),transparent calc(var(--sd-h)*.42) calc(var(--sd-h)*.74));
  filter:drop-shadow(0 0 10px rgba(255,194,26,.55));opacity:0;transform-origin:0 50%}
.sd-lines{position:absolute;inset:-60% -40vw;pointer-events:none;overflow:visible}
.sd-lines i{position:absolute;left:0;height:2px;border-radius:2px;width:30vw;opacity:0;
  background:linear-gradient(90deg,transparent,rgba(160,185,255,.95),transparent)}
.sd-mark{height:100%;aspect-ratio:1;flex:none;position:relative;opacity:0;will-change:transform,filter}
.sd-mark svg{display:block;height:100%;width:100%;overflow:visible;filter:drop-shadow(0 0 calc(var(--sd-h)*.3) rgba(31,71,230,.65))}
.sd-st{transform-box:fill-box;transform-origin:100% 50%}
.sd-word{height:100%;clip-path:inset(0 100% 0 0)}
.sd-word{width:calc(var(--sd-h)*204/58);flex:none}
.sd-word svg{display:block;height:100%;width:100%;overflow:visible}
.sd-splash{position:fixed;inset:0;z-index:2147483000;display:grid;place-items:center;cursor:pointer;
  background:radial-gradient(70% 60% at 50% 50%,#0D1A3F 0%,#03060D 70%);transition:opacity .45s ease}
.sd-splash.out{opacity:0;pointer-events:none}`;

  function injectCss() {
    if (document.getElementById("sd-css")) return;
    const s = document.createElement("style"); s.id = "sd-css"; s.textContent = css; document.head.appendChild(s);
  }

  function build(host) {
    injectCss();
    if (host.querySelector(".sd")) return host.querySelector(".sd");
    const lines = Array.from({ length: 7 }, (_, i) =>
      `<i style="top:${12 + i * 12}%;width:${20 + (i * 37) % 25}vw"></i>`).join("");
    host.insertAdjacentHTML("beforeend", `
      <div class="sd" role="img" aria-label="Swiftly Auto">
        <div class="sd-lines" aria-hidden="true">${lines}</div>
        <div class="sd-lane" aria-hidden="true"></div>
        <div class="sd-mark" aria-hidden="true"><svg viewBox="0 0 64 64">
          <rect width="64" height="64" rx="16" fill="#0B1430" stroke="#2A3D73" stroke-width="1"/>
          <path class="sd-st" d="M7 25h11" stroke="#1F47E6" stroke-width="3.2" stroke-linecap="round"/>
          <path class="sd-st" d="M4 32h13" stroke="#1F47E6" stroke-width="3.2" stroke-linecap="round"/>
          <path class="sd-st" d="M8 39h9" stroke="#1F47E6" stroke-width="3.2" stroke-linecap="round"/>
          <path d="${S_PATH}" fill="#FFFFFF"/></svg></div>
        <div class="sd-word" aria-hidden="true"><svg viewBox="36 4 204 58">${WORD_PATHS}</svg></div>
      </div>`);
    return host.querySelector(".sd");
  }

  const anims = new WeakMap();
  function stop(host) { (anims.get(host) || []).forEach(a => { try { a.cancel(); } catch (e) {} }); anims.set(host, []); }
  function A(host, el, frames, opts) {
    const a = el.animate(frames, Object.assign({ fill: "both" }, opts));
    anims.get(host).push(a); return a;
  }

  function reset(host) {
    const sd = build(host); stop(host);
    sd.querySelector(".sd-mark").style.opacity = "0";
    sd.querySelector(".sd-word").style.clipPath = "inset(0 100% 0 0)";
    sd.querySelector(".sd-lane").style.opacity = "0";
  }

  function finalState(sd) {
    sd.querySelector(".sd-mark").style.opacity = "1";
    sd.querySelector(".sd-word").style.clipPath = "inset(0 0% 0 0)";
    sd.querySelector(".sd-lane").style.opacity = "1";
  }

  function play(host) {
    const sd = build(host); stop(host);
    if (reduce()) { finalState(sd); return Promise.resolve(); }
    const mark = sd.querySelector(".sd-mark"), word = sd.querySelector(".sd-word"), lane = sd.querySelector(".sd-lane");
    const sts = sd.querySelectorAll(".sd-st"), lines = sd.querySelectorAll(".sd-lines i");
    const out = "cubic-bezier(.16,1,.3,1)";

    // 1. speed lines whoosh across + the yellow lane draws itself
    lines.forEach((l, i) => A(host, l, [
      { transform: "translateX(-40vw)", opacity: 0 },
      { opacity: .9, offset: .3 },
      { transform: "translateX(140vw)", opacity: 0 }], { duration: 520, delay: i * 45, easing: "cubic-bezier(.5,0,.2,1)" }));
    A(host, lane, [{ opacity: 0, transform: "scaleX(0)" }, { opacity: 1, transform: "scaleX(1)" }], { duration: 650, delay: 80, easing: out });

    // 2. the S tile dashes in from far left, motion-blurred and leaning, overshoots…
    A(host, mark, [
      { opacity: 0, transform: "translateX(-75vw) skewX(-22deg) scaleX(1.35)", filter: "blur(10px)" },
      { opacity: 1, transform: "translateX(-6vw) skewX(-16deg) scaleX(1.18)", filter: "blur(5px)", offset: .55 },
      { opacity: 1, transform: "translateX(14px) skewX(7deg) scaleX(.96)", filter: "blur(0px)", offset: .8 },   // brake: leans back
      { opacity: 1, transform: "translateX(-3px) skewX(-2deg) scaleX(1)", filter: "blur(0px)", offset: .92 },
      { opacity: 1, transform: "none", filter: "blur(0px)" }],
      { duration: 900, delay: 140, easing: "cubic-bezier(.2,.75,.25,1)" });
    // …its speed streaks stretch far behind it, then snap back in as it stops
    sts.forEach((st, i) => A(host, st, [
      { transform: "scaleX(9)", opacity: .2 },
      { transform: "scaleX(6)", opacity: 1, offset: .5 },
      { transform: "scaleX(.85)", offset: .85 },
      { transform: "scaleX(1)", opacity: 1 }], { duration: 950, delay: 140 + i * 40, easing: out }));

    // 3. a little skid shake when it stops
    A(host, sd, [{ transform: "none" }, { transform: "translateX(-4px)" }, { transform: "translateX(3px)" }, { transform: "translateX(-1px)" }, { transform: "none" }],
      { duration: 260, delay: 860, easing: "linear" });

    // 4. the wordmark wipes in right behind it
    const w = A(host, word, [
      { clipPath: "inset(0 100% 0 0)", transform: "translateX(-18px)" },
      { clipPath: "inset(0 0% 0 0)", transform: "none" }], { duration: 620, delay: 900, easing: out });
    return w.finished.then(() => { finalState(sd); }).catch(() => {});
  }

  // Full-screen opening for the Swiftly app (before the login gate). Plays once per browser tab session.
  function splash(opts) {
    opts = opts || {};
    try { if (opts.once !== false && sessionStorage.getItem("sd-splash-seen")) return Promise.resolve(); } catch (e) {}
    if (reduce()) return Promise.resolve();
    injectCss();
    const ov = document.createElement("div");
    ov.className = "sd-splash"; ov.setAttribute("aria-hidden", "true");
    document.body.appendChild(ov);
    let done = false;
    const close = () => {
      if (done) return; done = true;
      try { sessionStorage.setItem("sd-splash-seen", "1"); } catch (e) {}
      ov.classList.add("out"); setTimeout(() => ov.remove(), 500);
      removeEventListener("keydown", close);
    };
    ov.addEventListener("click", close); addEventListener("keydown", close);
    return new Promise(res => {
      requestAnimationFrame(() => play(ov).then(() => setTimeout(() => { close(); res(); }, opts.hold ?? 650)));
      setTimeout(() => { close(); res(); }, 4000); // safety: never block the app
    });
  }

  window.SwiftlyDash = { mount: build, play, reset, splash };
})();
