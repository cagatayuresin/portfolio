const preferenceKey = "analytics-consent";

export function measurementId(value?: string) {
  if (!value) return;
  if (!/^G-[A-Z0-9]{6,16}$/.test(value)) throw new Error("Invalid PUBLIC_GA_ID");
  return value;
}

function loadTag(id: string) {
  const client = window as Window & { dataLayer?: IArguments[] };
  const queue = (client.dataLayer ??= []);
  function gtag(..._args: unknown[]) {
    queue.push(arguments);
  }
  gtag("js", new Date());
  gtag("config", id, { allow_google_signals: false, allow_ad_personalization_signals: false });
  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${id}`;
  document.head.append(script);
}

export function setupAnalytics(panel: HTMLElement) {
  const id = measurementId(panel.dataset.analytics);
  if (!id || !["cagatayuresin.com", "www.cagatayuresin.com"].includes(location.hostname)) return;
  const prompt = panel.querySelector("section")!;
  const settings = panel.querySelector<HTMLButtonElement>("[data-settings]")!;
  let loaded = false;

  const apply = (allow: boolean) => {
    prompt.hidden = true;
    settings.hidden = false;
    Reflect.set(window, `ga-disable-${id}`, !allow);
    if (allow && !loaded) loadTag(id);
    if (!allow && loaded) {
      for (const cookie of document.cookie.split("; ")) {
        const name = cookie.split("=")[0];
        if (name === "_ga" || name.startsWith("_ga_")) {
          document.cookie = `${name}=; Max-Age=0; Path=/; Domain=cagatayuresin.com; Secure`;
        }
      }
    }
    loaded ||= allow;
  };

  function choose(allow: boolean) {
    try {
      localStorage.setItem(preferenceKey, allow ? "yes" : "no");
    } catch {
      // Keep this page's choice when persistent storage is blocked.
    }
    apply(allow);
  }

  settings.onclick = () => { prompt.hidden = false; };
  panel.querySelector<HTMLButtonElement>("[data-accept]")!.onclick = () => choose(true);
  panel.querySelector<HTMLButtonElement>("[data-decline]")!.onclick = () => choose(false);
  let saved;
  try {
    saved = localStorage.getItem(preferenceKey);
  } catch {
    // Ask again on every visit if storage is unavailable.
  }
  if (saved === "yes" || saved === "no") apply(saved === "yes");
  else prompt.hidden = false;
}
