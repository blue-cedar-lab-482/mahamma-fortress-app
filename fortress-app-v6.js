/* مهمة بالذكاء — Fortress AI Skills Studio V6 app loader. No secrets. */
(function(){
  var cs=document.currentScript;
  var root=document.createElement("div");
  root.id="fortress-root"; root.dir="rtl"; root.lang="ar";
  root.innerHTML='<div id="fortress-turnstile" slot="fortress-turnstile-slot" style="display:none"></div>';
  if(cs&&cs.parentNode){cs.parentNode.insertBefore(root,cs);}else{document.body.appendChild(root);}
  ["https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js"].forEach(function(src){var sc=document.createElement("script");sc.src=src;sc.async=true;document.head.appendChild(sc);});
})();
(function () {
  "use strict";

  // ====== غيّر هذا الرابط فقط بعد نشر Cloudflare Worker ======
  var WORKER_BASE_URL = "https://mahamma-fortress.mahamma-bilthakaa.workers.dev";
  var TURNSTILE_SITE_KEY = "0x4AAAAAAG9DTjsvY0gJvdJ3";
  // ===========================================================

  var host = document.getElementById("fortress-root");
  if (!host || host.dataset.ready === "1") return;
  host.dataset.ready = "1";

  // Turnstile renders in LIGHT DOM (slotted into the card): rendering the
  // challenge inside Shadow DOM caused the widget to spin and fail for all
  // visitors (0/16 solved) despite correct hostname/sitekey. The rest of
  // the UI stays shadow-isolated; only this container lives outside it.
  var turnstileLight = host.querySelector("#fortress-turnstile");
  if (!turnstileLight) {
    turnstileLight = document.createElement("div");
    turnstileLight.id = "fortress-turnstile";
    turnstileLight.setAttribute("slot", "fortress-turnstile-slot");
    turnstileLight.style.cssText = "display:none;";
    host.appendChild(turnstileLight);
  }

  var root = host.attachShadow ? host.attachShadow({ mode: "open" }) : host;

  root.innerHTML = `
    <style>
      :host { all: initial; display:block; }
      * { box-sizing:border-box; }
      .fortress-wrap{
        direction:rtl; text-align:right; max-width:920px; margin:10px auto 28px; padding:6px;
        font-family:"Cairo","Tajawal","Segoe UI",Tahoma,Arial,sans-serif; color:#eaf6f5;
        --ink:#eaf6f5; --muted:#a9c6c9; --teal:#35b8b0; --deep:#0b4753;
        --orange:#ef8f2e; --panel:rgba(255,255,255,.045); --line:rgba(53,184,176,.28);
      }
      .fortress-card{
        position:relative; overflow:hidden; border-radius:24px; padding:26px 24px 22px;
        background:
          radial-gradient(560px 260px at 100% -8%, rgba(53,184,176,.20), transparent 62%),
          radial-gradient(420px 220px at 0% 108%, rgba(239,143,46,.10), transparent 60%),
          linear-gradient(160deg,#0a2e3d 0%,#08222f 55%,#071b27 100%);
        border:1px solid var(--line);
        box-shadow:0 24px 60px rgba(0,0,0,.45), inset 0 1px 0 rgba(255,255,255,.06);
      }
      .fortress-card::before{ content:""; position:absolute; inset:0 0 auto; height:3px;
        background:linear-gradient(90deg,transparent,var(--teal) 30%,var(--orange) 72%,transparent); }
      .fortress-toprow{ display:flex; align-items:center; justify-content:space-between; gap:12px; flex-wrap:wrap; }
      .fortress-badge{ display:inline-flex; align-items:center; gap:8px; padding:6px 12px; border-radius:999px;
        background:rgba(53,184,176,.14); border:1px solid var(--line); color:#bff0ec; font-size:13px; font-weight:800; }
      .fortress-badge i{ width:8px;height:8px;border-radius:50%;background:var(--teal);box-shadow:0 0 0 4px rgba(53,184,176,.18); }
      .fortress-quota-pill{ display:inline-flex; align-items:center; gap:10px; padding:7px 13px; border-radius:999px;
        background:rgba(255,255,255,.05); border:1px solid rgba(255,255,255,.12); color:var(--muted);
        font-size:13px; font-weight:700; }
      .fortress-quota-pill strong{ color:var(--ink); }
      .fortress-quota-meter{ width:64px; height:6px; border-radius:999px; background:rgba(255,255,255,.14); overflow:hidden; }
      .fortress-quota-fill{ height:100%; width:100%; border-radius:999px; background:linear-gradient(90deg,var(--teal),#7fe0d8); transition:width .35s ease; }
      .fortress-lead{ margin:16px 0 4px; font-size:clamp(19px,3.4vw,25px); font-weight:900; line-height:1.55; color:#fff; }
      .fortress-lead em{ font-style:normal; color:var(--teal); }
      .fortress-sub{ margin:0; font-size:15.5px; line-height:1.85; color:var(--muted); max-width:640px; }
      .fortress-journey{ display:flex; gap:8px; margin:18px 0 4px; list-style:none; padding:0; }
      .fortress-journey li{ flex:1; display:flex; align-items:center; gap:9px; padding:10px 12px; border-radius:14px;
        background:var(--panel); border:1px solid rgba(255,255,255,.08); font-weight:800; font-size:14px; color:var(--ink); }
      .fortress-journey b{ flex:0 0 auto; width:26px;height:26px;border-radius:50%; display:grid;place-items:center;
        background:rgba(53,184,176,.16); border:1px solid var(--line); color:#bff0ec; font-size:13px; }
      .fortress-journey small{ display:block; color:var(--muted); font-weight:600; font-size:12px; line-height:1.5; }
      label{ display:block; font-weight:900; margin:20px 0 9px; color:#fff; font-size:15.5px; }
      .fortress-field{ position:relative; }
      textarea{
        width:100%; min-height:108px; resize:vertical; border-radius:16px;
        border:1.5px solid rgba(255,255,255,.16); padding:15px 16px 34px; font:inherit; font-size:16.5px;
        line-height:1.8; background:rgba(4,20,28,.72); color:var(--ink); outline:none;
        transition:border-color .18s ease, box-shadow .18s ease;
      }
      textarea::placeholder{ color:#7fa3a8; }
      textarea:focus{ border-color:var(--teal); box-shadow:0 0 0 4px rgba(53,184,176,.18); }
      .fortress-field-meta{ position:absolute; inset-inline:14px; bottom:10px; display:flex; justify-content:space-between;
        align-items:center; gap:10px; color:#7fa3a8; font-size:12.5px; font-weight:700; pointer-events:none; }
      .fortress-clear{ pointer-events:auto; border:1px solid rgba(255,255,255,.16); background:rgba(255,255,255,.06);
        color:var(--muted); border-radius:999px; padding:4px 12px; font:inherit; font-size:12.5px; font-weight:800;
        min-height:30px; cursor:pointer; display:none; }
      .fortress-clear.show{ display:inline-block; }
      .fortress-clear:hover{ color:#fff; border-color:var(--orange); }
      .fortress-quick{ display:flex; flex-wrap:nowrap; gap:8px; overflow-x:auto; padding:4px 2px 8px; scrollbar-width:none; } .fortress-quick::-webkit-scrollbar{display:none} .fortress-quick button{flex:0 0 auto}
      .fortress-quick button{
        border:1px solid rgba(255,255,255,.14); background:rgba(255,255,255,.05); color:#cfe8e6;
        padding:9px 14px; border-radius:999px; font:inherit; font-weight:700; font-size:14px; min-height:44px; cursor:pointer;
        transition:border-color .18s ease, background .18s ease, transform .18s ease;
      }
      .fortress-quick button:hover{ border-color:var(--teal); background:rgba(53,184,176,.12); transform:translateY(-1px); }
      .fortress-seg{ display:grid; gap:6px; padding:6px; border-radius:16px;
        background:rgba(4,20,28,.66); border:1px solid rgba(255,255,255,.10); }
      .fortress-tools{ grid-template-columns:repeat(4,1fr); background:transparent; border:0; padding:4px 0; gap:10px; }
      .fortress-tools .fortress-chip{ display:flex; flex-direction:column; align-items:center; gap:8px; padding:10px 4px; border-radius:18px; }
      .fortress-orb{ width:58px; height:58px; border-radius:50%; display:grid; place-items:center; font-size:24px; font-weight:900; color:#fff;
        box-shadow:0 12px 26px rgba(0,0,0,.45), inset 0 2px 3px rgba(255,255,255,.35), inset 0 -8px 14px rgba(0,0,0,.28);
        transition:transform .2s ease, box-shadow .2s ease; }
      .fortress-tools .fortress-chip:hover .fortress-orb{ transform:translateY(-3px) scale(1.04); }
      .fortress-tools .fortress-chip[aria-pressed="true"]{ background:transparent; border-color:transparent; box-shadow:none; }
      .fortress-tools .fortress-chip[aria-pressed="true"] .fortress-orb{ transform:scale(1.08); box-shadow:0 0 0 3px rgba(127,224,216,.65), 0 16px 32px rgba(0,0,0,.5); }
      .orb-claude{ background:radial-gradient(circle at 32% 28%,#ffb38a,#d97757 55%,#9a4a2e); }
      .orb-chatgpt{ background:radial-gradient(circle at 32% 28%,#7fe0d8,#10a37f 55%,#075e4a); }
      .orb-gemini{ background:radial-gradient(circle at 32% 28%,#a8c7fa,#4796e3 45%,#9177c7); }
      .orb-cursor{ background:radial-gradient(circle at 32% 28%,#e8e8e8,#8a8f98 55%,#3a3f47); }
      .fortress-progress{ margin-top:14px; }
      .fortress-progress-bar{ height:10px; border-radius:999px; background:rgba(255,255,255,.10); overflow:hidden; }
      .fortress-progress-fill{ height:100%; width:4%; border-radius:999px; background:linear-gradient(90deg,#35b8b0,#7fe0d8,#ef8f2e); transition:width .8s ease; }
      .fortress-progress-meta{ display:flex; justify-content:space-between; margin-top:8px; font-size:13px; color:#9fc6c9; font-weight:800; }
      .fortress-step-list{ margin:12px 0 0; padding:0; list-style:none; }
      .fortress-step-list li{ padding:6px 0; color:#7fa3a8; font-weight:700; }
      .fortress-step-list li.active{ color:#fff; }
      .fortress-step-list li.done{ color:#7fe0d8; }
      .fortress-modes{ grid-template-columns:repeat(3,1fr); }
      .fortress-chip{
        border:1px solid transparent; background:transparent; color:var(--muted);
        padding:11px 8px; border-radius:12px; font:inherit; font-weight:900; font-size:15px; min-height:48px; cursor:pointer;
        transition:background .18s ease, color .18s ease, box-shadow .18s ease;
      }
      .fortress-chip:hover{ color:#fff; background:rgba(255,255,255,.06); }
      .fortress-chip[aria-pressed="true"]{
        background:linear-gradient(145deg,#0e5a68,#0b4753); color:#fff; border-color:var(--line);
        box-shadow:0 8px 20px rgba(0,0,0,.35), inset 0 1px 0 rgba(255,255,255,.14);
      }
      .fortress-mode-hint{ margin:8px 2px 0; color:#7fa3a8; font-size:13px; font-weight:600; line-height:1.7; }
      button{ font:inherit; }
      button:focus-visible, a:focus-visible, summary:focus-visible, input:focus-visible{
        outline:3px solid rgba(239,143,46,.85); outline-offset:2px; }
      .fortress-turnstile-panel{ margin:10px 0 0; padding:0; background:transparent; border:0; text-align:center; }
      .fortress-turnstile-head{ display:flex; align-items:center; justify-content:space-between; gap:10px; flex-wrap:wrap; }
      .fortress-turnstile-title{ font-weight:900; color:#fff; font-size:14.5px; }
      .fortress-turnstile-status{ color:var(--muted); font-size:13px; font-weight:700; line-height:1.7; }
      .fortress-turnstile-status.ok{ color:#7fe0d8; }
      .fortress-turnstile-status.err{ color:#ffb4a2; }
      .fortress-turnstile-slot{ display:block; margin-top:10px; }
      ::slotted(#fortress-turnstile){ display:flex !important; justify-content:center; direction:ltr; width:100%; }
      .fortress-retry{ display:none; margin-top:10px; width:100%; border:1px solid var(--orange);
        background:rgba(239,143,46,.12); color:#ffd9ae; border-radius:12px; padding:11px 14px;
        font-weight:900; min-height:48px; cursor:pointer; }
      .fortress-retry.show{ display:block; }
      .fortress-retry:hover{ background:rgba(239,143,46,.22); color:#fff; }
      
      .fortress-chat{display:flex;flex-direction:column;gap:10px;margin:14px 0;max-height:320px;overflow:auto;padding:4px}
      .fortress-msg{max-width:88%;padding:12px 16px;border-radius:18px;line-height:1.8;font-size:15px}
      .fortress-msg-ai{align-self:flex-start;background:rgba(53,184,176,.14);border:1px solid rgba(53,184,176,.35);border-bottom-left-radius:6px}
      .fortress-msg-user{align-self:flex-end;background:rgba(239,143,46,.18);border:1px solid rgba(239,143,46,.4);border-bottom-right-radius:6px}
            .fortress-chips{display:flex;gap:8px;flex-wrap:wrap;margin:8px 0}.fortress-chips button{border:1px solid rgba(53,184,176,.45);background:rgba(53,184,176,.12);color:inherit;border-radius:999px;padding:8px 14px;cursor:pointer;font:inherit}
      
      .fortress-chat{min-height:220px;max-height:52vh;background:rgba(255,255,255,.03);border:1px solid rgba(255,255,255,.08);border-radius:20px;padding:16px}
      .fortress-msg{box-shadow:0 6px 18px rgba(0,0,0,.18)}
            .fortress-trending,.fortress-plan-box,.fortress-tools,.fortress-modes,.fortress-examples,.fortress-quota-pill{display:none!important}
      .fortress-chat{min-height:46vh}
            .fortress-chat{background:transparent;border:0;box-shadow:none;justify-content:center;text-align:center}
      .fortress-msg-ai{background:transparent;border:0;box-shadow:none;font-size:22px;text-align:center;align-self:center}
      .fortress-plan-box{ margin:12px 0 0; padding:12px 16px; border-radius:16px;
        background:var(--panel); border:1px solid rgba(255,255,255,.09); }
      .fortress-plan-box summary{ cursor:pointer; font-weight:900; color:#cfe8e6; min-height:32px; }
      .fortress-plan-box input{ width:100%; margin:12px 0 10px; padding:12px 14px; border-radius:12px;
        border:1.5px solid rgba(255,255,255,.16); background:rgba(4,20,28,.72); color:var(--ink); font:inherit; min-height:48px; }
      .fortress-plan-box button{ border:1px solid var(--line); border-radius:12px; padding:11px 18px;
        background:rgba(53,184,176,.14); color:#bff0ec; font-weight:900; min-height:48px; cursor:pointer; }
      .fortress-plan-box p{ color:#7fa3a8; line-height:1.7; font-size:13px; }
      .fortress-submit{
        width:100%; margin-top:20px; border:1px solid rgba(127,224,216,.5); border-radius:16px; padding:16px 20px;
        background:linear-gradient(145deg,#0e6b74,#0b4753 60%,#093a44); color:#fff;
        font-size:18.5px; font-weight:900; min-height:60px; cursor:pointer;
        box-shadow:0 16px 34px rgba(0,0,0,.4), inset 0 1px 0 rgba(255,255,255,.16);
        transition:transform .18s ease, box-shadow .18s ease, filter .18s ease;
      }
      .fortress-submit:hover{ transform:translateY(-1px); filter:brightness(1.08); }
      .fortress-submit:active{ transform:none; }
      .fortress-submit:disabled{ opacity:.6; cursor:wait; transform:none; }
      .fortress-submit-hint{ text-align:center; margin:9px 0 0; color:#7fa3a8; font-size:12.5px; font-weight:700; }
      .fortress-status{
        display:none; margin-top:18px; padding:16px; border-radius:16px;
        background:rgba(53,184,176,.08); border:1px solid var(--line);
        line-height:1.8; font-weight:800; color:#bff0ec;
      }
      .fortress-status.show{ display:block; }
      .fortress-skeleton{ height:13px; border-radius:999px; margin:10px 0;
        background:linear-gradient(90deg,rgba(255,255,255,.07),rgba(53,184,176,.35),rgba(255,255,255,.07));
        background-size:220% 100%; animation:fortressPulse 1.25s infinite linear; }
      .fortress-skeleton.short{ width:58%; }
      @keyframes fortressPulse{ to{ background-position:-220% 0; } }
      .fortress-notice{
        margin-top:18px; padding:15px 16px; border-radius:16px; line-height:1.85;
        background:rgba(239,143,46,.10); border:1px solid rgba(239,143,46,.4); color:#ffd9ae; font-weight:700;
      }
      .fortress-result{
        margin-top:18px; padding:20px; border-radius:20px;
        background:linear-gradient(165deg,rgba(255,255,255,.06),rgba(255,255,255,.025));
        border:1px solid rgba(255,255,255,.12); box-shadow:0 16px 38px rgba(0,0,0,.32);
      }
      .fortress-result-top{ display:flex; justify-content:space-between; gap:14px; align-items:flex-start; }
      .fortress-result h3{ margin:0 0 8px; color:#fff; font-size:22px; line-height:1.45; }
      .fortress-match{
        flex:0 0 auto; background:rgba(53,184,176,.14); color:#7fe0d8; border:1px solid var(--line);
        padding:7px 12px; border-radius:999px; font-weight:900; white-space:nowrap;
      }
      .fortress-meta{ color:#8fb3b8; line-height:1.8; font-size:13.5px; margin:8px 0; overflow-wrap:anywhere; }
      .fortress-summary,.fortress-usage,.fortress-warning{ line-height:1.9; font-size:16px; color:#d7ecea; }
      .fortress-usage{ background:rgba(53,184,176,.08); border:1px solid var(--line); padding:13px 15px; border-radius:14px; }
      .fortress-warning{ color:#ffb4a2; font-weight:700; }
      details{ margin-top:14px; }
      summary{ cursor:pointer; font-weight:900; color:#bff0ec; padding:8px 0; }
      pre{
        direction:ltr; text-align:left; white-space:pre-wrap; overflow-wrap:anywhere;
        max-height:460px; overflow:auto; background:#04141c; color:#c9f2ee;
        border:1px solid rgba(255,255,255,.10);
        padding:17px; border-radius:16px; line-height:1.65; font-size:13.5px;
        font-family:Consolas, Monaco, monospace;
      }
      .fortress-actions{ display:flex; flex-wrap:wrap; gap:10px; margin-top:15px; }
      .fortress-action{
        flex:1 1 180px; border-radius:14px; padding:13px 16px; font-weight:900; min-height:52px; cursor:pointer;
        transition:transform .18s ease, filter .18s ease, background .18s ease;
      }
      .fortress-action:hover{ transform:translateY(-1px); filter:brightness(1.1); }
      .fortress-copy{ background:linear-gradient(145deg,#0e6b74,#0b4753); color:#fff; border:1px solid rgba(127,224,216,.45); }
      .fortress-copy.copied{ background:linear-gradient(145deg,#12836f,#0b5a4a); }
      .fortress-download{ background:rgba(239,143,46,.14); color:#ffd9ae; border:1px solid rgba(239,143,46,.55); }
      .fortress-zip{ background:rgba(255,255,255,.06); color:var(--ink); border:1px solid rgba(255,255,255,.18); }
      .fortress-source{ display:inline-block; margin-top:12px; color:#7fe0d8; font-weight:800;
        text-decoration:underline; text-underline-offset:3px; min-height:32px; }
      .fortress-error{
        margin-top:18px; padding:16px; border-radius:16px; line-height:1.85;
        background:rgba(220,60,50,.12); border:1px solid rgba(255,140,120,.45); color:#ffc9bd; font-weight:800;
      }
      .fortress-toast{
        position:fixed; inset-inline:16px; bottom:18px; z-index:999999;
        max-width:520px; margin:auto; padding:14px 18px; border-radius:14px;
        background:#0b4753; border:1px solid var(--line); color:#fff; text-align:center; font-weight:900;
        box-shadow:0 18px 44px rgba(0,0,0,.5); opacity:0; pointer-events:none;
        transform:translateY(12px); transition:.22s ease;
      }
      .fortress-toast.show{ opacity:1; transform:none; }
      .fortress-foot{ margin:18px 2px 0; color:#7fa3a8; line-height:1.85; font-size:13px; }
      .fortress-badges{ display:flex; flex-wrap:wrap; gap:8px; margin:10px 0; }
      .fortress-badge-soft{ padding:6px 11px; border-radius:999px; font-size:13px; font-weight:900;
        background:rgba(53,184,176,.12); border:1px solid var(--line); color:#bff0ec; }
      .fortress-badge-gold{ background:rgba(239,143,46,.13); color:#ffd9ae; border-color:rgba(239,143,46,.5); }
      .fortress-feedback{ margin-top:16px; padding:15px; border-radius:16px;
        background:rgba(255,255,255,.035); border:1px dashed rgba(53,184,176,.4); }
      .fortress-feedback p{ margin:0 0 10px; font-weight:900; color:#fff; line-height:1.8; }
      .fortress-feedback-actions{ display:flex; flex-wrap:wrap; gap:10px; }
      .fortress-vote{ flex:1 1 190px; min-height:52px; border-radius:14px; padding:12px 15px; font-weight:900; cursor:pointer; }
      .fortress-vote.good{ border:1px solid rgba(110,231,170,.5); background:rgba(34,197,94,.12); color:#a7f3c9; }
      .fortress-vote.bad{ border:1px solid rgba(255,140,120,.45); background:rgba(220,60,50,.10); color:#ffc9bd; }
      .fortress-vote:disabled{ opacity:.55; cursor:default; }
      .fortress-feedback-note{ margin-top:10px; color:#8fb3b8; line-height:1.8; font-size:14px; font-weight:700; }
      .fortress-trending{ margin:26px 0 4px; padding-top:20px; border-top:1px solid rgba(255,255,255,.09); }
      .fortress-trending-head{ display:flex; justify-content:space-between; gap:12px; align-items:center; margin-bottom:14px; }
      .fortress-trending-head h3{ margin:0; color:#fff; font-size:20px; }
      .fortress-trending-head span{ color:var(--orange); font-weight:900; font-size:13px; }
      .fortress-trending-grid{ display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:12px; }
      .fortress-trending-grid > p{ grid-column:1/-1; margin:0; padding:20px 16px; text-align:center;
        border:1px dashed rgba(53,184,176,.35); border-radius:16px; color:var(--muted);
        line-height:1.9; font-weight:700; background:rgba(53,184,176,.05); }
      .fortress-trend-card{ padding:16px; border-radius:16px; background:rgba(255,255,255,.045);
        border:1px solid rgba(255,255,255,.10); }
      .fortress-trend-card h4{ margin:0 0 7px; color:#fff; line-height:1.5; font-size:17px; }
      .fortress-trend-card p{ margin:0 0 12px; color:var(--muted); line-height:1.75; font-size:14px; }
      .fortress-trend-open{ width:100%; border:1px solid var(--line); border-radius:12px; padding:11px;
        background:rgba(53,184,176,.13); color:#bff0ec; font-weight:900; min-height:48px; cursor:pointer; }
      .fortress-trend-open:hover{ background:rgba(53,184,176,.22); color:#fff; }
      .fortress-quality{ margin:14px 0; padding:15px; border-radius:16px;
        background:rgba(4,20,28,.55); border:1px solid rgba(255,255,255,.10); }
      .fortress-quality-top{ display:flex; justify-content:space-between; gap:12px; flex-wrap:wrap; font-weight:900; color:#fff; }
      .fortress-meter{ height:10px; border-radius:999px; background:rgba(255,255,255,.12); overflow:hidden; margin:11px 0; }
      .fortress-meter-fill{ height:100%; border-radius:999px; background:linear-gradient(90deg,var(--teal),#7fe0d8); }
      .fortress-compat{ display:flex; flex-wrap:wrap; gap:7px; margin-top:10px; }
      .fortress-compat span{ padding:5px 10px; border-radius:999px; background:rgba(255,255,255,.05);
        border:1px solid rgba(255,255,255,.14); color:#cfe8e6; font-size:12.5px; font-weight:900; }
      .fortress-studio{ margin-top:16px; padding:16px; border-radius:18px;
        background:rgba(255,255,255,.035); border:1px solid rgba(255,255,255,.10); }
      .fortress-studio h4{ margin:0 0 10px; color:#fff; font-size:17.5px; }
      .fortress-studio textarea{ min-height:80px; font-size:15px; padding-bottom:15px; }
      .fortress-remix{ display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:10px; margin-top:12px; }
      .fortress-remix button,.fortress-test-btn{
        border:1px solid rgba(255,255,255,.16); background:rgba(255,255,255,.05); color:#d7ecea; border-radius:13px;
        padding:11px; font-weight:900; min-height:50px; cursor:pointer;
      }
      .fortress-remix button:hover{ border-color:var(--teal); color:#fff; }
      .fortress-test-btn{ width:100%; margin-top:10px; background:linear-gradient(145deg,#0e6b74,#0b4753);
        color:#fff; border-color:rgba(127,224,216,.45); }
      .fortress-test-result{ display:none; margin-top:13px; padding:15px; border-radius:14px;
        background:rgba(4,20,28,.6); border:1px solid var(--line); color:#d7ecea;
        line-height:1.9; white-space:pre-wrap; overflow-wrap:anywhere; }
      .fortress-test-result.show{ display:block; }
      .fortress-honeypot{ position:absolute !important; left:-10000px !important; width:1px; height:1px; overflow:hidden; opacity:0; pointer-events:none; }
      @media (max-width:640px){
        .fortress-trending-grid,.fortress-remix{ grid-template-columns:1fr; }
        .fortress-wrap{ padding:2px; }
        .fortress-card{ padding:20px 16px 18px; border-radius:20px; }
        .fortress-result{ padding:16px; }
        .fortress-result-top{ display:block; }
        .fortress-match{ display:inline-block; margin-top:6px; }
        .fortress-tools{ grid-template-columns:repeat(4,1fr); gap:4px; } .fortress-orb{ width:48px; height:48px; font-size:20px; }
        .fortress-modes{ grid-template-columns:repeat(3,1fr); }
        .fortress-journey{ flex-direction:column; }
        .fortress-journey li{ padding:9px 12px; }
        .fortress-quota-pill{ width:100%; justify-content:space-between; }
      }
      @media (prefers-reduced-motion:reduce){
        *{ animation:none !important; transition:none !important; }
      }
    </style>
    <div class="fortress-wrap">
      <section class="fortress-card" aria-label="محرك بحث وتوليد مهارات الذكاء الاصطناعي">
        <div class="fortress-toprow">
          <span class="fortress-badge"><i></i> استوديو المهارات</span>
          <span class="fortress-quota-pill" title="البحث في المكتبة المحفوظة مجاني وغير محدود؛ الحصة للتوليد والمختبر والتحسين فقط">
            <span id="fortress-quota-text">حصتك جاهزة</span>
            <span class="fortress-quota-meter" aria-hidden="true"><span class="fortress-quota-fill" id="fortress-quota-fill" style="display:block"></span></span>
          </span>
        </div>

        <p class="fortress-lead">أي مهارة تحتاجها؟ <em>اكتبها بالعربية</em> وخدها جاهزة.</p>
        

        

        
        <div class="fortress-field">
                  <div class="fortress-chat" id="fortress-chat" aria-live="polite">
          <div class="fortress-msg fortress-msg-ai">أهلًا بك. أنا متخصص في بناء المهارات فقط، وأتقنها. اكتب المهارة التي تريدها، وسأسألك أسئلة قليلة ذكية — أولها: ستستخدمها في أي أداة؟ Claude أم ChatGPT أم Gemini أم Cursor؟ — لأخصصها لك مضبوطة.</div>
        </div>
                  <div class="fortress-chips" id="fortress-chips">
          <button type="button" data-q="مهارة لكتابة سكريبت فيديو قصير">سكريبت فيديو</button>
          <button type="button" data-q="مهارة لكتابة مقالات بدون حشو">مقالات بدون حشو</button>
          <button type="button" data-q="مهارة لتنظيم رحلة بميزانية محدودة">تنظيم رحلة</button>
          <button type="button" data-q="مهارة لتسويق منتج على السوشيال">تسويق منتج</button>
        </div>
          <textarea id="fortress-query" maxlength="300"
            placeholder="مثال: مهارة تكتب مقالات بدون حشو…"></textarea>
          <div class="fortress-field-meta">
            <span><span id="fortress-char-count">0</span> / 300</span>
            <button type="button" class="fortress-clear" id="fortress-clear">مسح</button>
          </div>
        </div>

        
        <div class="fortress-quick" id="fortress-quick"></div>

        
        <div class="fortress-seg fortress-tools" id="fortress-tools" role="group" aria-label="اختر الأداة"></div>

        
        <div class="fortress-seg fortress-modes" id="fortress-modes" role="group" aria-label="اختر طريقة العمل"></div>
        <p class="fortress-mode-hint" id="fortress-mode-hint">الوضع الذكي: مكتبة المجتمع أولًا مجانًا، ثم بحث حقيقي، ولا يولّد جديدًا إلا عند الحاجة.</p>

        <div class="fortress-honeypot" aria-hidden="true">
          <label>اترك هذا الحقل فارغًا
            <input type="text" id="fortress-company-website" name="company_website" tabindex="-1" autocomplete="off">
          </label>
        </div>

        <div class="fortress-turnstile-panel">
          <div class="fortress-turnstile-head">
            
            <span class="fortress-turnstile-status" id="fortress-turnstile-status" role="status" aria-live="polite">🔒 آمن وتلقائي</span>
          </div>
          
          
        </div>

        <details class="fortress-plan-box">
          <summary>لدي كود عضو أو PRO</summary>
          <input type="password" id="fortress-plan-token" placeholder="الصق كود الخطة هنا" autocomplete="off">
          <button type="button" id="fortress-plan-save">تفعيل الخطة</button>
          <p>يُحفظ الكود في متصفحك فقط ويُرسل للخادم للتحقق من بصمته.</p>
        </details>

        <button class="fortress-submit" id="fortress-submit" type="button">
          جهّز مهارتي
        </button>
        

        <div class="fortress-status" id="fortress-status" role="status" aria-live="polite"></div>
        <div id="fortress-output" aria-live="polite"></div>

        
        <details class="fortress-plan-box" id="fortress-support-box">
          <summary>اسأل مساعد الدعم</summary>
          <input type="text" id="fortress-support-input" maxlength="800" placeholder="سؤالك عن الأداة أو المهارة…">
          <button type="button" id="fortress-support-send">اسأل</button>
          <p id="fortress-support-answer" role="status" aria-live="polite"></p>
        </details>
        <details class="fortress-plan-box" id="fortress-invite-box">
          <summary>ادعُ صديقًا واكسب نقاط ذكاء</summary>
          <p id="fortress-invite-text">هدية الدعوة: باقتك مضروبة في 7 لك ولصديقك، تتفعل بعد 48 ساعة، والكود صالح 72 ساعة ولحد 30 صديقًا. نقاط الهدية لا تنتهي.</p>
          <button type="button" id="fortress-invite-copy">انسخ رابط الدعوة</button>
        </details>
        <div class="fortress-trending" id="fortress-trending">
          <div class="fortress-trending-head">
            <h3>الأشهر الآن</h3>
            
          </div>
          <div class="fortress-trending-grid" id="fortress-trending-grid">
            <div class="fortress-skeleton"></div>
            <div class="fortress-skeleton short"></div>
          </div>
        </div>

        <p class="fortress-foot">
          خصوصيتك: لا نطلب اسمك أو بريدك، ولا تضع كلمات مرور أو بيانات خاصة في طلبك؛
          الطلب والمهارة قد يظهران في مكتبة المجتمع. المهارات الحقيقية تظهر مع مصدرها ورخصتها،
          وراجع أي مهارة قبل استخدامها في عمل حساس.
        </p>
      </section>
      <div class="fortress-toast" id="fortress-toast" role="status" aria-live="polite"></div>
    </div>

  `;

  var state = { tool: "claude", mode: "auto", busy: false, lastQuery: "", turnstileToken: "", turnstileWidgetId: null };
  var queryEl = root.querySelector("#fortress-query");
  var submitEl = root.querySelector("#fortress-submit");
  var statusEl = root.querySelector("#fortress-status");
  var outputEl = root.querySelector("#fortress-output");
  var toastEl = root.querySelector("#fortress-toast");

  var tools = [
    ["claude", "Claude"],
    ["chatgpt", "ChatGPT"],
    ["gemini", "Gemini"],
    ["cursor", "Cursor"]
  ];

  var modes = [
    ["auto", "ذكي"],
    ["search", "بحث فقط"],
    ["generate", "توليد مخصص"]
  ];
  var modeHints = {
    auto: "الوضع الذكي: نختار لك الأنسب لطلبك تلقائيًا.",
    search: "بحث فقط: مهارات جاهزة من مكتبتنا، دون خصم من حصتك.",
    generate: "توليد مخصص: مهارة جديدة مصممة لطلبك تحديدًا."
  };

  var examples = [
    "كتابة مقالات SEO بدون حشو",
    "تلخيص الكتب والأبحاث",
    "كتابة برومبتات صور احترافية",
    "مراجعة الأكواد واكتشاف الأخطاء"
  ];

  function makeChips(containerId, items, key) {
    var box = root.querySelector(containerId);
    items.forEach(function (item) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "fortress-chip";
      if (key === "tool") {
        var orb = document.createElement("span");
        orb.className = "fortress-orb orb-" + item[0];
        orb.textContent = item[1].charAt(0);
        var label = document.createElement("span");
        label.textContent = item[1];
        btn.appendChild(orb); btn.appendChild(label);
      } else {
        btn.textContent = item[1];
      }
      btn.dataset.value = item[0];
      btn.setAttribute("aria-pressed", state[key] === item[0] ? "true" : "false");
      btn.addEventListener("click", function () {
        state[key] = item[0];
        if (key === "mode") {
          var hint = root.querySelector("#fortress-mode-hint");
          if (hint) hint.textContent = modeHints[item[0]] || "";
        }
        box.querySelectorAll("button").forEach(function (b) {
          b.setAttribute("aria-pressed", b.dataset.value === item[0] ? "true" : "false");
        });
      });
      box.appendChild(btn);
    });
  }

  makeChips("#fortress-tools", tools, "tool");
  makeChips("#fortress-modes", modes, "mode");

  var quickBox = root.querySelector("#fortress-quick");
  examples.forEach(function (text) {
    var btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = text;
    btn.addEventListener("click", function () {
      queryEl.value = "عايز مهارة تساعدني في " + text;
      syncQueryMeta();
      queryEl.focus();
    });
    quickBox.appendChild(btn);
  });

  var charCountEl = root.querySelector("#fortress-char-count");
  var clearEl = root.querySelector("#fortress-clear");
  function syncQueryMeta() {
    if (charCountEl) charCountEl.textContent = String(queryEl.value.length);
    if (clearEl) clearEl.className = "fortress-clear" + (queryEl.value ? " show" : "");
  }
  queryEl.addEventListener("input", syncQueryMeta);
  if (clearEl) clearEl.addEventListener("click", function () {
    queryEl.value = "";
    syncQueryMeta();
    queryEl.focus();
  });
  syncQueryMeta();

  loadTrending();
  loadQuota();
  (function(){
    var supBtn=root.querySelector("#fortress-support-send");
    if(supBtn) supBtn.addEventListener("click", async function(){
      var inp=root.querySelector("#fortress-support-input"), out=root.querySelector("#fortress-support-answer");
      var msg=(inp.value||"").trim(); if(!msg) return; out.textContent="جارٍ التفكير…";
      try{ var sec=await securityPayload(); var r=await fetch(apiUrl("/support"),{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(Object.assign({message:msg},sec))}); var d=await r.json(); out.textContent=d.answer||d.error||"تعذر الرد الآن."; }catch(e){ out.textContent="تعذر الرد الآن، حاول بعد قليل."; }
    });
    var invBtn=root.querySelector("#fortress-invite-copy");
    if(invBtn) invBtn.addEventListener("click", function(){
      var code=localStorage.getItem("fortress-invite-code");
      if(!code){ code="MAH-"+Math.random().toString(36).slice(2,8).toUpperCase(); localStorage.setItem("fortress-invite-code",code); }
      var link=location.origin+location.pathname+"?invite="+code;
      if(navigator.clipboard) navigator.clipboard.writeText(link);
      invBtn.textContent="تم نسخ رابط الدعوة";
    });
  })();
  initTurnstile();
  initPlanBox();
  root.querySelectorAll("#fortress-chips button").forEach(function(ch){ ch.addEventListener("click", function(){ queryEl.value=ch.getAttribute("data-q"); syncQueryMeta(); queryEl.focus(); }); });
  submitEl.addEventListener("click", function(){
    var chatEl=root.querySelector("#fortress-chat");
    if(chatEl && queryEl.value.trim()){ var b=document.createElement("div"); b.className="fortress-msg fortress-msg-user"; b.textContent=queryEl.value.trim(); chatEl.appendChild(b); var t=document.createElement("div"); t.className="fortress-msg fortress-msg-ai"; t.id="fortress-typing"; t.textContent="بيفكر وبيجهز مهارتك…"; chatEl.appendChild(t); chatEl.scrollTop=chatEl.scrollHeight; try{localStorage.setItem("fortress-last-query",queryEl.value.trim());}catch(e){} }
    var q=queryEl.value.trim();
    if(/^(مرحب|اهلا|أهلا|سلام|هاي|hi|hello)|ماذا تستطيع|تقدر تعمل|بتعمل ايه|انت مين|من انت/.test(q)){
      var r=document.createElement("div"); r.className="fortress-msg fortress-msg-ai";
      r.textContent="أهلًا بك! أنا متخصص في بناء المهارات فقط وأتقنها: أكتب لك مهارة احترافية متكاملة مهيأة للأداة أو التطبيق الذي تستخدمه، وأسألك أسئلة قليلة ذكية لأخصصها لك، ثم نطوّرها معًا حتى تصبح على مقاسك بالملي. ما المهارة التي تحتاجها اليوم؟";
      var ce=root.querySelector("#fortress-chat"); var tp=root.querySelector("#fortress-typing"); if(tp) tp.remove();
      ce.appendChild(r); ce.scrollTop=ce.scrollHeight; return;
    }
    run();
  });
  queryEl.addEventListener("keydown", function (event) {
    if ((event.ctrlKey || event.metaKey) && event.key === "Enter") run();
  });

  async function run() {
    if (state.busy) return;
    var query = queryEl.value.trim();

    outputEl.replaceChildren();

    if (query.length < 4) {
      showError("اكتب ما تريده بجملة أوضح قليلًا، مثل: مهارة لكتابة سكريبت فيديو قصير.");
      queryEl.focus();
      return;
    }


    if (WORKER_BASE_URL.indexOf("YOUR-WORKER") !== -1) {
      showError("الأداة غير متاحة مؤقتًا. حاول بعد قليل.");
      return;
    }

    state.lastQuery = query;
    state.busy = true;
    submitEl.disabled = true;
    submitEl.textContent = "جاري تجهيز مهارتك...";

    var steps = ["فهم طلبك", "البحث في المكتبة", "مقارنة الأنسب لك", "مراجعة الجودة", "تجهيز النتيجة"];
    var startedAt = Date.now();
    function renderProgress() {
      var elapsed = Math.floor((Date.now() - startedAt) / 1000);
      var idx = Math.min(Math.floor(elapsed / 6), steps.length - 1);
      var pct = Math.min(8 + elapsed * 3, 92);
      statusEl.className = "fortress-status show";
      statusEl.innerHTML = "<div>بنجهز مهارتك الآن…</div>" +
        '<div class="fortress-progress"><div class="fortress-progress-bar"><div class="fortress-progress-fill" style="width:' + pct + '%"></div></div>' +
        '<div class="fortress-progress-meta"><span>' + steps[idx] + '…</span><span>' + elapsed + ' ثانية</span></div></div>' +
        '<ul class="fortress-step-list">' + steps.map(function (st, i) {
          return '<li class="' + (i < idx ? "done" : i === idx ? "active" : "") + '">' + (i < idx ? "✓ " : i === idx ? "◉ " : "○ ") + st + "</li>";
        }).join("") + "</ul>";
    }
    renderProgress();
    var timer = setInterval(renderProgress, 1000);

    try {
      var controller = new AbortController();
      var timeout = setTimeout(function () { controller.abort(); }, 60000);

      var response = await fetch(WORKER_BASE_URL.replace(/\/+$/, "") + "/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.assign({ query: query, tool: state.tool, mode: state.mode }, await securityPayload())),
        signal: controller.signal
      });

      clearTimeout(timeout);
      var data = await response.json().catch(function () { return null; });

      if (!response.ok || !data || !data.ok) {
        throw new Error((data && data.error) || "تعذر إكمال الطلب الآن. حاول مرة أخرى بعد قليل.");
      }

      renderResults(data);
    } catch (error) {
      showError(
        error && error.name === "AbortError"
          ? "استغرق الطلب وقتًا أطول من المعتاد. حاول مرة أخرى، أو اختر توليد مهارة مخصصة."
          : (error.message || "حدث خطأ في الشبكة. تحقق من اتصالك ثم حاول مرة أخرى.")
      );
    } finally {
      clearInterval(timer);
      statusEl.className = "fortress-status";
      statusEl.replaceChildren();
      resetTurnstile();
      loadQuota();
      state.busy = false;
      submitEl.disabled = false;
      submitEl.textContent = "جهّز مهارتي";
    }
  }

  function showStatus(text) {
    statusEl.className = "fortress-status show";
    statusEl.replaceChildren();

    var line = document.createElement("div");
    line.textContent = text;
    statusEl.appendChild(line);

    ["", "short", ""].forEach(function (cls) {
      var skeleton = document.createElement("div");
      skeleton.className = "fortress-skeleton " + cls;
      statusEl.appendChild(skeleton);
    });
  }

  function showError(message) {
    outputEl.replaceChildren();
    var box = document.createElement("div");
    box.className = "fortress-error";
    box.textContent = message;
    outputEl.appendChild(box);
  }

  function renderResults(data) {
    outputEl.replaceChildren();

    if (data.notice) {
      var notice = document.createElement("div");
      notice.className = "fortress-notice";
      notice.textContent = data.notice;
      outputEl.appendChild(notice);
    }

    var visible = (data.skills || []).filter(function (sk) { return !sk.quality || sk.quality.score >= 60; });
    if (!visible.length) visible = (data.skills || []).slice(0, 1);
    visible.forEach(function (skill, index) {
      outputEl.appendChild(renderSkill(skill, index));
    });

    if (!data.skills || !data.skills.length) {
      showError("لم تصل نتيجة صالحة. حاول بصياغة مختلفة أو اختر توليد مهارة مخصصة.");
    }
  }

  function renderSkill(skill, index) {
    var card = document.createElement("article");
    card.className = "fortress-result";

    var top = document.createElement("div");
    top.className = "fortress-result-top";

    var titleWrap = document.createElement("div");
    var title = document.createElement("h3");
    title.textContent = skill.titleAr || "مهارة جاهزة";
    titleWrap.appendChild(title);

    var meta = document.createElement("div");
    meta.className = "fortress-meta";
    meta.textContent = skill.kind === "generated"
      ? "مهارة مخصصة مصممة لطلبك"
      : "مهارة موثقة من مكتبة مهمة بالذكاء";
    titleWrap.appendChild(meta);

    var badges = document.createElement("div");
    badges.className = "fortress-badges";
    var kindBadge = document.createElement("span");
    kindBadge.className = "fortress-badge-soft";
    kindBadge.textContent = skill.kind === "memory" ? "من ذاكرة الخبرة" : skill.kind === "github" ? "مهارة موثقة" : "مهارة مخصصة جديدة";
    badges.appendChild(kindBadge);
    if (skill.isGolden) {
      var goldBadge = document.createElement("span");
      goldBadge.className = "fortress-badge-soft fortress-badge-gold";
      goldBadge.textContent = "مرجع ذهبي";
      badges.appendChild(goldBadge);
    }
    if (typeof skill.score === "number") {
      var scoreBadge = document.createElement("span");
      scoreBadge.className = "fortress-badge-soft";
      scoreBadge.textContent = "تقييم الذاكرة: " + skill.score;
      badges.appendChild(scoreBadge);
    }
    titleWrap.appendChild(badges);
    top.appendChild(titleWrap);

    var match = document.createElement("span");
    match.className = "fortress-match";
    match.textContent = "المطابقة " + Math.round(Number(skill.match) || 0) + "٪";
    top.appendChild(match);
    card.appendChild(top);

    if (skill.summaryAr) {
      var summary = document.createElement("p");
      summary.className = "fortress-summary";
      summary.textContent = skill.summaryAr;
      card.appendChild(summary);
    }

    if (skill.usageAr) {
      var usage = document.createElement("p");
      usage.className = "fortress-usage";
      usage.textContent = skill.usageAr;
      card.appendChild(usage);
    }

    if (skill.warningAr) {
      var warning = document.createElement("p");
      warning.className = "fortress-warning";
      warning.textContent = "انتبه: " + skill.warningAr;
      card.appendChild(warning);
    }

    card.appendChild(renderQuality(skill));
    card.appendChild(renderStudio(skill, card));

    var details = document.createElement("details");
    if (index === 0) details.open = true;

    var summaryEl = document.createElement("summary");
    summaryEl.textContent = "عرض محتوى SKILL.md";
    details.appendChild(summaryEl);

    var pre = document.createElement("pre");
    pre.textContent = skill.content || "";
    details.appendChild(pre);
    card.appendChild(details);

    var actions = document.createElement("div");
    actions.className = "fortress-actions";

    var copyBtn = document.createElement("button");
    copyBtn.type = "button";
    copyBtn.className = "fortress-action fortress-copy";
    copyBtn.textContent = "نسخ المهارة";
    copyBtn.addEventListener("click", function () {
      copyText(skill.content || "", copyBtn);
    });
    actions.appendChild(copyBtn);

    var downloadBtn = document.createElement("button");
    downloadBtn.type = "button";
    downloadBtn.className = "fortress-action fortress-download";
    downloadBtn.textContent = "تحميل ملف SKILL.md";
    downloadBtn.addEventListener("click", function () {
      downloadSkill(skill.content || "");
    });
    actions.appendChild(downloadBtn);

    var zipBtn = document.createElement("button");
    zipBtn.type = "button";
    zipBtn.className = "fortress-action fortress-zip";
    zipBtn.textContent = "تحميل حزمة ZIP كاملة";
    zipBtn.addEventListener("click", function () { downloadZip(skill); });
    actions.appendChild(zipBtn);
    card.appendChild(actions);

    if (skill.id) card.appendChild(renderFeedback(skill));

    if (skill.url && /^https:\/\/github\.com\//.test(skill.url)) {
      var source = document.createElement("a");
      source.className = "fortress-source";
      source.href = skill.url;
      source.target = "_blank";
      source.rel = "noopener noreferrer";
      source.textContent = "عرض المهارة";
      card.appendChild(source);
    }

    return card;
  }



  async function solveProofOfWork() {
    var res = await fetch(WORKER_BASE_URL.replace(/\/+$/, "") + "/challenge");
    var ch = await res.json();
    if (!ch || !ch.ok) throw new Error("challenge");
    var enc = new TextEncoder();
    for (var counter = 0; counter < 5000000; counter++) {
      var digest = await crypto.subtle.digest("SHA-256", enc.encode(ch.nonce + ":" + counter));
      var bytes = new Uint8Array(digest); var bits = 0;
      for (var i = 0; i < bytes.length; i++) { if (bytes[i] === 0) { bits += 8; continue; } bits += Math.clz32(bytes[i]) - 24; break; }
      if (bits >= ch.difficulty) return { nonce: ch.nonce, expires: ch.expires, signature: ch.signature, counter: counter };
    }
    throw new Error("pow");
  }
  async function securityPayload() {
    var honeypot = root.querySelector("#fortress-company-website");
    var planToken = "";
    try { planToken = localStorage.getItem("fortress-plan-token") || ""; } catch (e) {}
    var payload = {
      company_website: honeypot ? honeypot.value : "",
      turnstileToken: state.turnstileToken || "",
      planToken: planToken
    };
    if (!payload.turnstileToken) {
      setTurnstileStatus("جاري إكمال التحقق الأمني تلقائيًا...", "");
      payload.pow = await solveProofOfWork();
      setTurnstileStatus("اكتمل التحقق الأمني.", "ok");
    }
    return payload;
  }

  function setTurnstileStatus(text, kind) {
    var el = root.querySelector("#fortress-turnstile-status");
    if (!el) return;
    el.textContent = text;
    el.className = "fortress-turnstile-status" + (kind ? " " + kind : "");
  }

  function showTurnstileRetry(show) {
    var btn = root.querySelector("#fortress-turnstile-retry");
    if (btn) btn.className = "fortress-retry" + (show ? " show" : "");
  }

  function resetTurnstile() {
    state.turnstileToken = "";
    if (window.turnstile && state.turnstileWidgetId !== null) {
      try { window.turnstile.reset(state.turnstileWidgetId); } catch (e) {}
      setTurnstileStatus("جاري تجهيز تحقق جديد...", "");
    }
  }

  function renderTurnstile() {
    var box = host.querySelector("#fortress-turnstile");
    if (!box || !window.turnstile) return false;
    try {
      if (state.turnstileWidgetId !== null) {
        try { window.turnstile.remove(state.turnstileWidgetId); } catch (e) {}
        state.turnstileWidgetId = null;
      }
      box.replaceChildren();
      state.turnstileWidgetId = window.turnstile.render(box, {
        sitekey: TURNSTILE_SITE_KEY,
        theme: "auto",
        size: "flexible",
        appearance: "interaction-only",
        language: "ar",
        callback: function (token) {
          state.turnstileToken = token;
          showTurnstileRetry(false);
          setTurnstileStatus("اكتمل التحقق، يمكنك الإرسال الآن.", "ok");
        },
        "expired-callback": function () {
          state.turnstileToken = "";
          setTurnstileStatus("انتهت صلاحية التحقق، جاري تجديده...", "");
          resetTurnstile();
        },
        "error-callback": function () {
          state.turnstileToken = "";
          setTurnstileStatus("سيكتمل التحقق الأمني تلقائيًا عند الإرسال.", ""); showTurnstileRetry(false);
          showTurnstileRetry(true);
        },
        "timeout-callback": function () {
          state.turnstileToken = "";
          setTurnstileStatus("استغرق التحقق وقتًا طويلًا. أعد المحاولة.", "err");
          showTurnstileRetry(true);
        }
      });
      return true;
    } catch (e) {
      setTurnstileStatus("تعذر تجهيز التحقق الأمني. أعد المحاولة.", "err");
      showTurnstileRetry(true);
      return false;
    }
  }

  function initTurnstile() { setTurnstileStatus("🔒 آمن وتلقائي", "ok"); }

  function initTurnstilePoll() {
    var attempts = 0;
    var timer = setInterval(function () {
      attempts++;
      if (window.turnstile) {
        clearInterval(timer);
        setTurnstileStatus("التحقق الأمني يعمل في الخلفية، وسيظهر فقط عند الحاجة.", "");
        renderTurnstile();
      } else if (attempts > 60) {
        clearInterval(timer);
        setTurnstileStatus("تعذر تحميل التحقق الأمني. تحقق من اتصالك ثم أعد المحاولة.", "err");
        showTurnstileRetry(true);
      }
    }, 250);
  }

  function initPlanBox() {
    var input = root.querySelector("#fortress-plan-token");
    var button = root.querySelector("#fortress-plan-save");
    if (!input || !button) return;
    button.addEventListener("click", function () {
      var value = input.value.trim();
      try {
        if (value) localStorage.setItem("fortress-plan-token", value);
        else localStorage.removeItem("fortress-plan-token");
      } catch (e) {}
      input.value = "";
      toast(value ? "تم تفعيل كود الخطة في هذا المتصفح" : "تمت إزالة كود الخطة");
      loadQuota();
    });
  }

  function updateQuota(quota, libraryOnly) {
    var text = root.querySelector("#fortress-quota-text");
    var fill = root.querySelector("#fortress-quota-fill");
    if (!text || !quota) return;
    text.textContent =
      "حصتك: " + quota.remaining + " من " + quota.limit + " " +
      (quota.periodLabelAr || "هذا الأسبوع") + " (" + (quota.planLabelAr || "زائر") + ")" +
      (libraryOnly ? " — المكتبة تعمل الآن" : "");
    if (fill && quota.limit) {
      fill.style.width = Math.max(0, Math.min(100, (quota.remaining / quota.limit) * 100)) + "%";
    }
  }

  async function loadQuota() {
    if (WORKER_BASE_URL.indexOf("YOUR-WORKER") !== -1) {
      updateQuota({ remaining: 2, limit: 2, periodLabelAr: "هذا الأسبوع", planLabelAr: "زائر" }, false);
      return;
    }
    try {
      var planToken = "";
      try { planToken = localStorage.getItem("fortress-plan-token") || ""; } catch (e) {}
      var response = await fetch(apiUrl("/quota"), {
        headers: planToken ? { "X-Plan-Token": planToken } : {}
      });
      var data = await response.json().catch(function () { return null; });
      if (data && data.quota) updateQuota(data.quota, data.libraryOnly);
    } catch (error) {}
  }

  function apiUrl(path) {
    return WORKER_BASE_URL.replace(/\/+$/, "") + path;
  }

  async function loadTrending() {
    var grid = root.querySelector("#fortress-trending-grid");
    if (!grid) return;
    if (WORKER_BASE_URL.indexOf("YOUR-WORKER") !== -1) {
      grid.replaceChildren();
      var waiting = document.createElement("p");
      waiting.textContent = "اربط رابط الـ Worker لتظهر هنا أشهر مهارات المجتمع من ذاكرة الخبرة.";
      grid.appendChild(waiting);
      return;
    }
    try {
      var response = await fetch(apiUrl("/trending?tool=" + encodeURIComponent(state.tool)));
      var data = await response.json().catch(function () { return null; });
      grid.replaceChildren();
      if (!data || !data.skills || !data.skills.length) {
        var empty = document.createElement("p");
        empty.textContent = (data && data.notice) || "لا توجد مهارات مجتمع بعد. أنشئ أول مهارة وقيّمها.";
        grid.appendChild(empty);
        return;
      }
      data.skills.slice(0, 6).forEach(function (skill) {
        var item = document.createElement("article");
        item.className = "fortress-trend-card";
        var title = document.createElement("h4");
        title.textContent = skill.titleAr || "مهارة مجتمع";
        var desc = document.createElement("p");
        desc.textContent = skill.summaryAr || "مهارة محفوظة ومقيّمة في ذاكرة الخبرة.";
        var meta = document.createElement("p");
        meta.textContent =
          (skill.isGolden ? "مرجع ذهبي • " : "") +
          "الجودة " + ((skill.quality && skill.quality.score) || "—") + "٪ • التقييم " + (skill.score || 0);
        var open = document.createElement("button");
        open.type = "button";
        open.className = "fortress-trend-open";
        open.textContent = "فتح ونسخ المهارة";
        open.addEventListener("click", function () {
          outputEl.replaceChildren(renderSkill(skill, 0));
          outputEl.scrollIntoView({ behavior: "smooth", block: "start" });
        });
        item.appendChild(title);
        item.appendChild(desc);
        item.appendChild(meta);
        item.appendChild(open);
        grid.appendChild(item);
      });
    } catch (error) {
      grid.replaceChildren();
      var failed = document.createElement("p");
      failed.textContent = "تعذر جلب مهارات المجتمع الآن، لكن البحث والتوليد يعملان كالمعتاد.";
      grid.appendChild(failed);
    }
  }

  function renderQuality(skill) {
    var quality = skill.quality || {};
    var score = Math.max(0, Math.min(100, Number(quality.score) || 0));
    var box = document.createElement("div");
    box.className = "fortress-quality";

    var top = document.createElement("div");
    top.className = "fortress-quality-top";
    var left = document.createElement("span");
    left.textContent = "رادار الجودة: " + score + "٪ — " + (quality.labelAr || "قيد التقييم");
    var right = document.createElement("span");
    right.textContent =
      (quality.words || 0).toLocaleString("ar-EG") + " كلمة • " +
      (quality.tokenEstimate || 0).toLocaleString("ar-EG") + " نقطة ذكاء تقريبًا";
    top.appendChild(left);
    top.appendChild(right);
    box.appendChild(top);

    var meter = document.createElement("div");
    meter.className = "fortress-meter";
    var fill = document.createElement("div");
    fill.className = "fortress-meter-fill";
    fill.style.width = score + "%";
    meter.appendChild(fill);
    box.appendChild(meter);

    var compat = document.createElement("div");
    compat.className = "fortress-compat";
    var labels = { claude: "Claude ✓", chatgpt: "ChatGPT ✓", gemini: "Gemini ✓", cursor: "Cursor ✓" };
    (skill.compatibility || ["claude", "chatgpt", "gemini", "cursor"]).forEach(function (tool) {
      var badge = document.createElement("span");
      badge.textContent = labels[tool] || tool;
      compat.appendChild(badge);
    });
    box.appendChild(compat);
    return box;
  }

  function renderStudio(skill, card) {
    var box = document.createElement("div");
    box.className = "fortress-studio";

    var title = document.createElement("h4");
    title.textContent = "المختبر الحي: جرّب المهارة الآن";
    box.appendChild(title);

    var input = document.createElement("textarea");
    input.maxLength = 2000;
    input.placeholder = "اكتب مدخلًا تجريبيًا بسيطًا، مثل عنوان مقال أو فكرة فيديو...";
    box.appendChild(input);

    var testBtn = document.createElement("button");
    testBtn.type = "button";
    testBtn.className = "fortress-test-btn";
    testBtn.textContent = "تشغيل المهارة على هذا المدخل";
    box.appendChild(testBtn);

    var result = document.createElement("div");
    result.className = "fortress-test-result";
    box.appendChild(result);

    testBtn.addEventListener("click", async function () {
      var value = input.value.trim();
      if (value.length < 3) {
        result.className = "fortress-test-result show";
        result.textContent = "اكتب مدخلًا تجريبيًا أولًا.";
        input.focus();
        return;
      }
      testBtn.disabled = true;
      testBtn.textContent = "جاري تشغيل المهارة حيًا...";
      result.className = "fortress-test-result show";
      result.textContent = "المهارة تعمل الآن على مدخلك...";
      try {
        var response = await fetch(apiUrl("/test-skill"), {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(Object.assign({ id: skill.id || "", skillContent: skill.content || "", input: value, tool: state.tool }, await securityPayload()))
        });
        var data = await response.json().catch(function () { return null; });
        if (!response.ok || !data || !data.ok) throw new Error((data && data.error) || "تعذر تشغيل المهارة الآن.");
        result.textContent = data.resultAr + (data.notesAr ? "\n\nملاحظة المختبر: " + data.notesAr : "");
      } catch (error) {
        result.textContent = error.message || "حدث خطأ أثناء التجربة.";
      } finally {
        resetTurnstile();
        loadQuota();
        testBtn.disabled = false;
        testBtn.textContent = "تشغيل المهارة على هذا المدخل";
      }
    });

    var remixTitle = document.createElement("h4");
    remixTitle.textContent = "مُحسِّن المهارة بضغطة زر";
    remixTitle.style.marginTop = "20px";
    box.appendChild(remixTitle);

    var remixGrid = document.createElement("div");
    remixGrid.className = "fortress-remix";
    [
      ["strict", "اجعلها أكثر صرامة ودقة"],
      ["examples", "أضف أمثلة توضيحية"],
      ["compact", "اختصرها لتوفير نقاط الذكاء"],
      ["translate", "ترجم التعليمات للإنجليزية الاحترافية"]
    ].forEach(function (item) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.textContent = item[1];
      btn.addEventListener("click", async function () {
        var buttons = remixGrid.querySelectorAll("button");
        buttons.forEach(function (b) { b.disabled = true; });
        btn.textContent = "جاري التحسين والمراجعة...";
        try {
          var response = await fetch(apiUrl("/remix-skill"), {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(Object.assign({
              id: skill.id || "",
              skillContent: skill.content || "",
              action: item[0],
              tool: state.tool,
              query: state.lastQuery || skill.titleAr || "",
              titleAr: skill.titleAr || ""
            }, await securityPayload()))
          });
          var data = await response.json().catch(function () { return null; });
          if (!response.ok || !data || !data.ok || !data.skills || !data.skills[0]) {
            throw new Error((data && data.error) || "تعذر تحسين المهارة الآن.");
          }
          var fresh = renderSkill(data.skills[0], 0);
          card.replaceWith(fresh);
          toast(data.notice || "تم تحسين المهارة وحفظها");
          fresh.scrollIntoView({ behavior: "smooth", block: "start" });
        } catch (error) {
          toast(error.message || "تعذر تحسين المهارة الآن");
          buttons.forEach(function (b) { b.disabled = false; });
          btn.textContent = item[1];
        }
      });
      remixGrid.appendChild(btn);
    });
    box.appendChild(remixGrid);
    return box;
  }

  function skillSlug(skill) {
    var match = String(skill.content || "").match(/^name:\s*([a-z0-9-]+)\s*$/m);
    return match ? match[1] : "ai-skill";
  }

  async function downloadZip(skill) {
    if (typeof JSZip === "undefined") {
      toast("مكتبة ZIP لم تُحمّل بعد. حمّل ملف SKILL.md مباشرة أو حاول بعد ثوانٍ");
      return;
    }
    try {
      var slug = skillSlug(skill);
      var zip = new JSZip();
      var folder = zip.folder(slug);
      folder.file("SKILL.md", skill.content || "");
      if (skill.validatorPy) {
        folder.folder("scripts").file("validator.py", skill.validatorPy);
      }
      folder.file("README.txt",
        "مهارة من استوديو مهمة بالذكاء\nhttps://mahamma-bilthakaa.blogspot.com/\n" +
        "============================\n\n" +
        "العنوان: " + (skill.titleAr || slug) + "\n\n" +
        "خطوات التركيب:\n" +
        "1) في Claude Code أو Cursor: ضع مجلد المهارة كما هو داخل مجلد المهارات في مشروعك، وتأكد أن الملف اسمه SKILL.md.\n" +
        "2) في Claude أو ChatGPT أو Gemini: الصق محتوى SKILL.md في تعليمات مخصصة أو Gem/GPT مخصص، أو في بداية محادثة جديدة.\n" +
        "3) اطلب مهمتك بصياغة طبيعية، وراجع النتيجة قبل الاعتماد عليها في عمل حساس.\n\n" +
        "تنبيه: لا تضع كلمات مرور أو مفاتيح API داخل أي مهارة.\n"
      );
      var blob = await zip.generateAsync({ type: "blob" });
      var url = URL.createObjectURL(blob);
      var link = document.createElement("a");
      link.href = url;
      link.download = slug + ".zip";
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
      toast("بدأ تحميل حزمة ZIP كاملة");
    } catch (error) {
      toast("تعذر إنشاء ZIP الآن. حمّل ملف SKILL.md مباشرة");
    }
  }

  function voteStorageKey(id) {
    return "fortress-vote-" + id;
  }

  function renderFeedback(skill) {
    var box = document.createElement("div");
    box.className = "fortress-feedback";

    var title = document.createElement("p");
    title.textContent = "هل هذه المهارة ممتازة؟ عند 3 تقييمات إيجابية تصبح مرجعًا ذهبيًا يتعلم منه النظام.";
    box.appendChild(title);

    var actions = document.createElement("div");
    actions.className = "fortress-feedback-actions";

    var good = document.createElement("button");
    good.type = "button";
    good.className = "fortress-vote good";
    good.textContent = "ممتازة — ادعمها لتصبح مرجعًا ذهبيًا";

    var bad = document.createElement("button");
    bad.type = "button";
    bad.className = "fortress-vote bad";
    bad.textContent = "تحتاج تحسين";

    var note = document.createElement("div");
    note.className = "fortress-feedback-note";

    var previous = null;
    try { previous = localStorage.getItem(voteStorageKey(skill.id)); } catch (e) {}
    if (previous) {
      good.disabled = true;
      bad.disabled = true;
      note.textContent = previous === "1" ? "قيّمتها ممتازة من هذا المتصفح." : "قيّمتها تحتاج تحسين من هذا المتصفح.";
    }

    async function sendVote(vote) {
      if (good.disabled || bad.disabled) return;
      good.disabled = true;
      bad.disabled = true;
      note.textContent = "جاري حفظ تقييمك في ذاكرة الخبرة...";
      try {
        var response = await fetch(WORKER_BASE_URL.replace(/\/+$/, "") + "/feedback", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(Object.assign({ id: skill.id, vote: vote }, await securityPayload()))
        });
        var data = await response.json().catch(function () { return null; });
        if (!response.ok || !data || !data.ok) {
          throw new Error((data && data.error) || "تعذر حفظ التقييم الآن.");
        }
        try { localStorage.setItem(voteStorageKey(skill.id), String(vote)); } catch (e) {}
        note.textContent = data.message || "تم حفظ تقييمك. شكرًا لك.";
        toast("تم حفظ تقييمك وتعليم النظام");
      } catch (error) {
        good.disabled = false;
        bad.disabled = false;
        note.textContent = error.message || "تعذر حفظ التقييم. حاول مرة أخرى.";
      }
    }

    good.addEventListener("click", function () { sendVote(1); });
    bad.addEventListener("click", function () { sendVote(-1); });
    actions.appendChild(good);
    actions.appendChild(bad);
    box.appendChild(actions);
    box.appendChild(note);
    return box;
  }

  async function copyText(text, btn) {
    function markCopied() {
      if (!btn) return;
      var original = btn.textContent;
      btn.classList.add("copied");
      btn.textContent = "تم النسخ بنجاح";
      setTimeout(function () {
        btn.classList.remove("copied");
        btn.textContent = original;
      }, 2200);
    }
    try {
      await navigator.clipboard.writeText(text);
      markCopied();
      toast("تم نسخ المهارة بنجاح");
    } catch (error) {
      var area = document.createElement("textarea");
      area.value = text;
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      try {
        document.execCommand("copy");
        markCopied();
        toast("تم نسخ المهارة بنجاح");
      } catch (e) {
        toast("تعذر النسخ التلقائي. افتح المحتوى وانسخه يدويًا");
      }
      area.remove();
    }
  }

  function downloadSkill(content) {
    var blob = new Blob([content], { type: "text/markdown;charset=utf-8" });
    var url = URL.createObjectURL(blob);
    var link = document.createElement("a");
    link.href = url;
    link.download = "SKILL.md";
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    toast("بدأ تحميل ملف SKILL.md");
  }

  var toastTimer;
  function toast(message) {
    toastEl.textContent = message;
    toastEl.className = "fortress-toast show";
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.className = "fortress-toast";
    }, 2600);
  }
})();
