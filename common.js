// Shared by both pages: one Supabase client (one login) and the top navigation.
(function () {
  var cfg = window.PKG_CONFIG || {};
  var sb = null;
  if (cfg.SUPABASE_URL && cfg.SUPABASE_ANON_KEY && window.supabase) {
    sb = window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY);
  }
  window.PKG_SB = sb;

  var css =
    "#sitenav{position:sticky;top:0;z-index:50;display:flex;flex-wrap:wrap;align-items:center;gap:6px 4px;" +
    "margin:-16px -16px 16px;padding:8px 16px;background:#0f1d22;color:#e8f0f3;font:500 14px/1.4 system-ui,'Segoe UI',sans-serif}" +
    "#sitenav[hidden]{display:none}" +
    "#sitenav a{color:#b9cbd2;text-decoration:none;padding:7px 12px;border-radius:8px}" +
    "#sitenav a:hover{background:#1c2f36;color:#fff}" +
    "#sitenav a[aria-current='page']{background:#4cc0ce;color:#052a30;font-weight:700}" +
    "#sitenav .sn-sp{flex:1}" +
    "#sitenav .sn-em{color:#8ea2ab;font-size:13px;overflow-wrap:anywhere}" +
    "#sitenav button{font:inherit;color:#e8f0f3;background:transparent;border:1px solid #33474f;border-radius:8px;padding:6px 12px;cursor:pointer}" +
    "#sitenav button:hover{border-color:#4cc0ce}" +
    "#sitenav :focus-visible{outline:3px solid #4cc0ce;outline-offset:2px}";

  function build() {
    var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
    var nav = document.createElement("nav");
    nav.id = "sitenav"; nav.hidden = true; nav.setAttribute("aria-label", "Sections");
    var here = /acceptance\.html$/.test(location.pathname) ? "acc" : "pkg";
    function link(href, text, key) {
      var a = document.createElement("a"); a.href = href; a.textContent = text;
      if (here === key) a.setAttribute("aria-current", "page");
      return a;
    }
    nav.appendChild(link("index.html", "PKG Tracker", "pkg"));
    nav.appendChild(link("acceptance.html", "Link Acceptance & Clearance", "acc"));
    var sp = document.createElement("span"); sp.className = "sn-sp"; nav.appendChild(sp);
    var em = document.createElement("span"); em.className = "sn-em"; nav.appendChild(em);
    var out = document.createElement("button"); out.type = "button"; out.textContent = "Sign out";
    out.addEventListener("click", function () { sb.auth.signOut().then(function () { location.href = "index.html"; }); });
    nav.appendChild(out);
    document.body.insertBefore(nav, document.body.firstChild);
    function show(s) { nav.hidden = !s; em.textContent = s && s.user ? s.user.email || "" : ""; }
    if (sb) {
      sb.auth.getSession().then(function (r) { show(r.data.session); });
      sb.auth.onAuthStateChange(function (_e, s) { show(s); });
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", build); else build();
})();
