// Fill these in from Supabase: Project Settings -> API
window.CALLING_CONFIG = {
  SUPABASE_URL: "https://kxfdvrqebprwgyjzpskq.supabase.co",
  SUPABASE_ANON_KEY: "sb_publishable_zktxFuU0qG5ZDAB9OtojQg_E7ytMvol",
  // Optional: add a TURN server if calls fail between some networks, e.g.
  // TURN_SERVERS: [{ urls: "turn:your.turn.server:3478", username: "user", credential: "pass" }]
  TURN_SERVERS: []
};

// Browser app: the address of your FL0W3R proxy server (the one that serves /api/p/...), e.g. "https://your-proxy.example".
// Leave empty to use only the Archive and Direct methods. You can also set it in the browser's settings (gear icon).
window.BROWSER_CONFIG = {
  PROXY_BASE: "https://proxyserver.memezplanetqwerty.workers.dev"
};
