// Shared by every page: one Supabase client, sign-in guard, role lookup and the top navigation.
(function () {
  var cfg = window.PKG_CONFIG || {};
  var sb = null;
  if (cfg.SUPABASE_URL && cfg.SUPABASE_ANON_KEY && window.supabase) {
    sb = window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY);
  }
  var page = location.pathname.split("/").pop() || "index.html";
  if (!/\.html$/.test(page)) page = "index.html";
  var PKG = { sb: sb, page: page, ctx: null, _cbs: [] };
  window.PKG = PKG; window.PKG_SB = sb;
  PKG.onReady = function (cb) { if (PKG.ctx) cb(PKG.ctx); else PKG._cbs.push(cb); };
  function fire() { PKG._cbs.splice(0).forEach(function (cb) { cb(PKG.ctx); }); }

  var css =
    "#sitenav{position:sticky;top:0;z-index:50;display:flex;flex-wrap:wrap;align-items:center;gap:6px 4px;" +
    "margin:-16px -16px 18px;padding:8px 16px;background:#0f1d22;color:#e8f0f3;font:500 14px/1.4 system-ui,'Segoe UI',sans-serif}" +
    "#sitenav a{color:#b9cbd2;text-decoration:none;padding:7px 12px;border-radius:8px;display:inline-flex;align-items:center;gap:6px}" +
    "#sitenav a:hover{background:#1c2f36;color:#fff}" +
    "#sitenav a[aria-current='page']{background:#4cc0ce;color:#052a30;font-weight:700}" +
    "#sitenav .sn-sp{flex:1}" +
    "#sitenav .sn-em{color:#8ea2ab;font-size:13px;overflow-wrap:anywhere}" +
    "#sitenav .sn-role{font-size:11px;text-transform:uppercase;letter-spacing:.06em;border:1px solid #33474f;border-radius:999px;padding:2px 8px;color:#b9cbd2}" +
    "#sitenav .sn-badge{background:#f0b23a;color:#1b1405;border-radius:999px;font-size:11px;font-weight:700;padding:0 7px;min-width:18px;text-align:center}" +
    "#sitenav button{font:inherit;color:#e8f0f3;background:transparent;border:1px solid #33474f;border-radius:8px;padding:6px 12px;cursor:pointer}" +
    "#sitenav button:hover{border-color:#4cc0ce}" +
    "#sitenav :focus-visible{outline:3px solid #4cc0ce;outline-offset:2px}" +
    ".sn-full{position:fixed;inset:0;z-index:100;background:#0d171b;color:#e8f0f3;display:flex;align-items:center;justify-content:center;padding:24px;font:15px/1.6 system-ui,'Segoe UI',sans-serif}" +
    ".sn-full div{max-width:440px;display:flex;flex-direction:column;gap:12px}" +
    ".sn-full h1{font-size:24px;margin:0}.sn-full p{margin:0;color:#b9cbd2}" +
    ".sn-full button{align-self:flex-start;font:inherit;font-weight:600;color:#052a30;background:#4cc0ce;border:0;border-radius:8px;padding:9px 16px;cursor:pointer}";

  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function signOut() { return sb.auth.signOut().then(function () { location.href = "login.html"; }); }
  PKG.signOut = signOut;

  function showFull(title, msg, withSignOut) {
    var box = el("div", "sn-full"), inner = el("div");
    inner.appendChild(el("h1", null, title)); inner.appendChild(el("p", null, msg));
    if (withSignOut && sb) { var b = el("button", null, "Sign out"); b.type = "button"; b.addEventListener("click", signOut); inner.appendChild(b); }
    box.appendChild(inner); document.body.appendChild(box);
  }

  function buildNav(ctx) {
    var nav = el("nav"); nav.id = "sitenav"; nav.setAttribute("aria-label", "Sections");
    function link(href, text, key) {
      var a = el("a", null, text); a.href = href;
      if (page === key) a.setAttribute("aria-current", "page");
      return a;
    }
    nav.appendChild(link("index.html", "Home", "index.html"));
    nav.appendChild(link("pkg.html", "PKG Tracker", "pkg.html"));
    nav.appendChild(link("acceptance.html", "Link Acceptance & Clearance", "acceptance.html"));
    if (ctx.isAdmin) {
      var ad = link("admin.html", "Admin", "admin.html"); nav.appendChild(ad);
      sb.from("profiles").select("id", { count: "exact", head: true }).eq("role", "pending").then(function (r) {
        if (r && r.count) ad.appendChild(el("span", "sn-badge", String(r.count)));
      });
    }
    nav.appendChild(el("span", "sn-sp"));
    nav.appendChild(el("span", "sn-em", ctx.email));
    nav.appendChild(el("span", "sn-role", ctx.role));
    var out = el("button", null, "Sign out"); out.type = "button"; out.addEventListener("click", signOut);
    nav.appendChild(out);
    document.body.insertBefore(nav, document.body.firstChild);
  }

  async function init() {
    var st = el("style"); st.textContent = css; document.head.appendChild(st);
    var isLogin = page === "login.html";
    if (!sb) {
      if (isLogin) { PKG.ctx = { sb: null, session: null }; fire(); }
      else showFull("Not configured", "Add the Supabase URL and key to config.js.", false);
      return;
    }
    var s = (await sb.auth.getSession()).data.session;
    if (isLogin) { PKG.ctx = { sb: sb, session: s }; fire(); return; }
    if (!s) { location.replace("login.html?next=" + encodeURIComponent(page)); return; }
    var pr = await sb.from("profiles").select("role").eq("id", s.user.id).maybeSingle();
    if (pr.error) { showFull("Database setup is not finished", "Run supabase/roles.sql in the Supabase SQL Editor, then reload this page.", true); return; }
    var role = pr.data ? pr.data.role : "pending";
    if (role === "pending") { showFull("Waiting for approval", "Your account (" + s.user.email + ") has been created. An admin needs to approve it before you can see the trackers. Try again later.", true); return; }
    if (page === "admin.html" && role !== "admin") { location.replace("index.html"); return; }
    var ctx = { sb: sb, session: s, user: s.user, email: s.user.email, role: role,
      isAdmin: role === "admin", canEdit: role === "admin" || role === "engineer", canRead: true };
    buildNav(ctx); PKG.ctx = ctx;
    sb.auth.onAuthStateChange(function (ev) { if (ev === "SIGNED_OUT") location.replace("login.html"); });
    fire();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
