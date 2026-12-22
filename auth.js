/* System Design Website — free login + cloud progress sync (Supabase)
   Config auth-config.js me hai. Config khaali ho toh login button
   "setup pending" dikhata hai aur website pehle ki tarah chalti hai. */
(function () {
  "use strict";
  var cfg = window.SD_SUPABASE || {};
  var configured = !!(cfg.url && cfg.anonKey);

  var style = document.createElement("style");
  style.textContent =
    "#sdAuthBtn{position:fixed;bottom:92px;right:14px;z-index:9998;padding:8px 14px;border-radius:999px;" +
    "border:1px solid rgba(128,128,128,.4);background:var(--card,#fff);color:inherit;font:inherit;font-size:.85rem;" +
    "font-weight:600;cursor:pointer;box-shadow:0 4px 16px rgba(0,0,0,.15)}" +
    "@media(min-width:900px){#sdAuthBtn{bottom:auto;top:84px}}" +
    "#sdAuthModal{position:fixed;inset:0;z-index:9999;display:none;place-items:center;" +
    "background:rgba(10,12,20,.55);padding:16px}" +
    "#sdAuthModal.open{display:grid}" +
    ".sd-auth-card{background:var(--card,#fff);color:inherit;border-radius:18px;padding:26px;" +
    "max-width:380px;width:100%;box-shadow:0 20px 60px rgba(0,0,0,.35)}" +
    ".sd-auth-card h3{margin:0 0 6px}.sd-auth-card p{margin:0 0 16px;opacity:.8;font-size:.92rem}" +
    ".sd-auth-card button{width:100%;padding:12px;margin:6px 0;border-radius:12px;cursor:pointer;" +
    "border:1px solid rgba(128,128,128,.4);background:transparent;color:inherit;font:inherit;font-weight:600}" +
    ".sd-auth-card button.primary{background:#2563eb;border-color:#2563eb;color:#fff}" +
    ".sd-auth-card input{width:100%;padding:12px;margin:6px 0;border-radius:12px;box-sizing:border-box;" +
    "border:1px solid rgba(128,128,128,.4);background:transparent;color:inherit;font:inherit}" +
    "#sdAuthMsg{font-size:.9rem;min-height:1.2em;margin-top:8px}";
  document.head.appendChild(style);

  var btn = document.createElement("button");
  btn.id = "sdAuthBtn";
  btn.type = "button";
  btn.textContent = configured ? "Login karo" : "Login jald aa raha hai";
  document.body.appendChild(btn);

  var modal = document.createElement("div");
  modal.id = "sdAuthModal";
  modal.innerHTML =
    '<div class="sd-auth-card" role="dialog" aria-modal="true" aria-label="Login">' +
    "<h3>Login karo, progress har device par</h3>" +
    "<p>Bilkul free hai. Login karte hi tumhara progress, notes aur XP cloud me save hone lagega.</p>" +
    '<button type="button" class="primary" id="sdGoogle">Google se login</button>' +
    '<button type="button" id="sdGithub">GitHub se login</button>' +
    '<input type="email" id="sdEmail" placeholder="ya apna email likho" autocomplete="email">' +
    '<button type="button" id="sdMagic">Email par login link bhejo</button>' +
    '<button type="button" id="sdClose">Band karo</button>' +
    '<div id="sdAuthMsg"></div></div>';
  document.body.appendChild(modal);

  function msg(t) { document.getElementById("sdAuthMsg").textContent = t || ""; }
  function openModal() { modal.classList.add("open"); }
  function closeModal() { modal.classList.remove("open"); msg(""); }
  modal.addEventListener("click", function (e) { if (e.target === modal) closeModal(); });
  document.getElementById("sdClose").addEventListener("click", closeModal);

  if (!configured) {
    btn.addEventListener("click", function () {
      openModal();
      msg("Login setup abhi baaki hai — supabase/SETUP.md ke steps poore hote hi ye chal padega.");
      ["sdGoogle", "sdGithub", "sdMagic"].forEach(function (id) {
        document.getElementById(id).disabled = true;
      });
    });
    return;
  }

  var script = document.createElement("script");
  script.src = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2";
  script.onload = init;
  script.onerror = function () { btn.textContent = "Login load nahi hua"; };
  document.head.appendChild(script);

  function init() {
    var sb = window.supabase.createClient(cfg.url, cfg.anonKey);
    var user = null;
    var lastPushed = "";
    var pushing = false;

    function setBtn() {
      if (user) {
        var name = (user.user_metadata && (user.user_metadata.full_name || user.user_metadata.name)) ||
          (user.email || "Learner").split("@")[0];
        btn.textContent = "✓ " + name + " (logout)";
      } else {
        btn.textContent = "Login karo";
      }
    }

    function localState() {
      try { return window.stateJSON ? window.stateJSON() : null; } catch (e) { return null; }
    }

    function xpFromState(json) {
      try {
        var s = JSON.parse(json);
        var done = s.done ? Object.keys(s.done).filter(function (k) { return s.done[k]; }).length : 0;
        return done * 50 + ((s.state && s.state.quizBest) || 0) * 5;
      } catch (e) { return 0; }
    }

    function pushState() {
      if (!user || pushing) return Promise.resolve();
      var json = localState();
      if (!json || json === lastPushed) return Promise.resolve();
      pushing = true;
      return sb.from("user_state")
        .upsert({ user_id: user.id, state: JSON.parse(json), updated_at: new Date().toISOString() })
        .then(function (res) {
          pushing = false;
          if (!res.error) {
            lastPushed = json;
            sb.from("profiles")
              .update({ xp: xpFromState(json), updated_at: new Date().toISOString() })
              .eq("id", user.id)
              .then(function () {});
          }
        })
        .catch(function () { pushing = false; });
    }

    function pullState() {
      if (!user) return Promise.resolve();
      return sb.from("user_state").select("state").eq("user_id", user.id).maybeSingle()
        .then(function (res) {
          if (res.data && res.data.state && Object.keys(res.data.state).length) {
            var json = JSON.stringify(res.data.state);
            if (window.applyStateJSON) window.applyStateJSON(json);
            lastPushed = localState() || json;
          } else {
            lastPushed = "";
            return pushState();
          }
        })
        .catch(function () {});
    }

    sb.auth.getSession().then(function (res) {
      user = res.data.session ? res.data.session.user : null;
      setBtn();
      if (user) pullState();
    });

    sb.auth.onAuthStateChange(function (_event, session) {
      var was = user;
      user = session ? session.user : null;
      setBtn();
      if (user && (!was || was.id !== user.id)) { closeModal(); pullState(); }
    });

    btn.addEventListener("click", function () {
      if (user) {
        pushState().then(function () { return sb.auth.signOut(); }).then(function () {
          user = null; lastPushed = ""; setBtn();
        });
      } else {
        openModal();
      }
    });

    function oauth(provider) {
      msg("Redirect ho raha hai…");
      sb.auth.signInWithOAuth({
        provider: provider,
        options: { redirectTo: window.location.href.split("#")[0] }
      }).then(function (res) { if (res.error) msg(res.error.message); });
    }
    document.getElementById("sdGoogle").addEventListener("click", function () { oauth("google"); });
    document.getElementById("sdGithub").addEventListener("click", function () { oauth("github"); });
    document.getElementById("sdMagic").addEventListener("click", function () {
      var email = document.getElementById("sdEmail").value.trim();
      if (!email || email.indexOf("@") < 0) { msg("Sahi email likho."); return; }
      msg("Link bhej raha hu…");
      sb.auth.signInWithOtp({
        email: email,
        options: { emailRedirectTo: window.location.href.split("#")[0] }
      }).then(function (res) {
        msg(res.error ? res.error.message : "Email check karo — login link bhej diya hai.");
      });
    });

    // Har 15 second me badla hua progress cloud par bhejo (sirf badlav ho tab)
    setInterval(pushState, 15000);
    document.addEventListener("visibilitychange", function () {
      if (document.visibilityState === "hidden") pushState();
    });
    window.addEventListener("beforeunload", function () { pushState(); });
  }
})();
