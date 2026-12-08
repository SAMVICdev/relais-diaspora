<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body {
    min-height: 100vh;
    display: grid;
    place-items: center;
    padding: 24px;
    font-family: "Segoe UI", system-ui, -apple-system, sans-serif;
    color: #eef2f8;
    background:
      radial-gradient(1200px 600px at 80% -10%, rgba(212, 175, 55, .14), transparent 60%),
      radial-gradient(900px 500px at -10% 110%, rgba(30, 90, 140, .16), transparent 55%),
      linear-gradient(160deg, #04180f 0%, #0a2e1f 55%, #04180f 100%);
    overflow: hidden;
  }
  .blob {
    position: fixed; border-radius: 50%; filter: blur(60px);
    opacity: .35; pointer-events: none;
    animation: float 14s ease-in-out infinite;
  }
  .blob-1 { width: 340px; height: 340px; top: -80px; left: -60px; background: #ffce00; }
  .blob-2 { width: 280px; height: 280px; bottom: -60px; right: -40px; background: #006a4e; animation-delay: -5s; animation-duration: 18s; }
  .blob-3 { width: 200px; height: 200px; top: 40%; left: 55%; background: #d21034; opacity: .22; animation-delay: -9s; animation-duration: 20s; }
  @keyframes float {
    0%, 100% { transform: translate(0, 0) scale(1); }
    33% { transform: translate(40px, -30px) scale(1.08); }
    66% { transform: translate(-30px, 25px) scale(.95); }
  }
  .card {
    position: relative; z-index: 1; width: 100%; max-width: 460px;
    padding: 40px 32px 36px; border-radius: 24px; text-align: center;
    background: rgba(255,255,255,.06); border: 1px solid rgba(255,255,255,.12);
    backdrop-filter: blur(14px); box-shadow: 0 24px 60px rgba(0,0,0,.35);
    animation: card-in .55s cubic-bezier(.22,1,.36,1) both;
  }
  @keyframes card-in {
    from { opacity: 0; transform: translateY(28px) scale(.96); }
    to { opacity: 1; transform: translateY(0) scale(1); }
  }
  .visual { position: relative; width: 120px; height: 120px; margin: 0 auto 20px; }
  .icon { width: 100%; height: 100%; color: #ffce00; animation: shake .9s ease-in-out infinite; }
  @keyframes shake {
    0%, 100% { transform: rotate(0); }
    20% { transform: rotate(-9deg) translateX(-4px); }
    40% { transform: rotate(8deg) translateX(4px); }
    60% { transform: rotate(-6deg) translateX(-3px); }
    80% { transform: rotate(5deg) translateX(2px); }
  }
  .code {
    position: absolute; inset: 0; display: grid; place-items: center;
    font-size: 15px; font-weight: 700; letter-spacing: .14em; text-transform: uppercase;
    color: rgba(238,242,248,.55); animation: fade-up .6s ease 1s both;
  }
  @keyframes fade-up { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } }
  h1 { margin: 0 0 10px; font-size: 24px; }
  p { margin: 0 0 26px; font-size: 15px; line-height: 1.6; color: rgba(238,242,248,.72); }
  a.btn {
    display: inline-block; padding: 12px 24px; border-radius: 12px;
    background: linear-gradient(135deg, #ffce00, #d9ad00); color: #1a1408;
    font-weight: 600; font-size: 15px; text-decoration: none;
    box-shadow: 0 8px 20px rgba(212,175,55,.3);
    transition: transform .18s ease, box-shadow .18s ease;
  }
  a.btn:hover { transform: translateY(-2px); box-shadow: 0 12px 26px rgba(212,175,55,.45); }
  a.btn:active { transform: scale(.97); }
</style>
