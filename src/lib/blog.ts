const normalize = (text: string) => text.toLowerCase().replace(/[-_/]+/g, " ");
export const pageSize = 6;

export function setupBlog(root: HTMLElement) {
  const search = root.querySelector<HTMLInputElement>("input")!;
  const topics = [...root.querySelectorAll<HTMLButtonElement>("[data-topic]")];
  const extra = root.querySelector("details");
  const pages = [...root.querySelectorAll<HTMLAnchorElement>("[data-page]")];
  const status = root.querySelector<HTMLElement>("[role=status]")!;
  const reset = root.querySelector<HTMLButtonElement>("[data-reset]")!;
  const cards = [...root.querySelectorAll<HTMLElement>(".post-card")].map(card => ({
    card,
    tags: [...card.querySelectorAll(".tag")].map(tag => tag.textContent.trim()),
    text: normalize([...card.querySelectorAll(".card-title, .card-desc, .tag")]
      .map(el => el.textContent).join(" ")),
  }));

  function render(url: URL) {
    const terms = normalize(search.value).trim().split(/\s+/);
    const topic = url.searchParams.get("tag") || "";
    const matches = cards.filter(({ tags, text }) =>
      (!topic || tags.includes(topic)) && terms.every(term => text.includes(term))
    );
    const total = matches.length;
    const count = Math.ceil(total / pageSize);
    const requested = Number(url.searchParams.get("page"));
    const current = Number.isInteger(requested) && requested > 0 && requested <= count ? requested : 1;
    const start = (current - 1) * pageSize;
    const visible = new Set(matches.slice(start, start + pageSize));
    for (const item of cards) item.card.hidden = !visible.has(item);

    for (const button of topics) button.setAttribute("aria-pressed", String(topic === button.dataset.topic));
    if (extra) {
      const selected = extra.querySelector("[aria-pressed=true]");
      extra.querySelector("summary")!.classList.toggle("selected", !!selected);
      extra.querySelector("summary span")!.textContent = selected ? topic : "More tags";
    }
    reset.hidden = !topic && !search.value;
    status.textContent = total === 0 ? "No posts found. Try another search or tag."
      : count > 1 ? `Showing ${start + 1}–${Math.min(start + pageSize, total)} of ${total} posts`
      : `${total} ${total === 1 ? "post" : "posts"}`;

    root.querySelector("nav")!.hidden = count <= 1;
    const pageUrl = new URL(url);
    pageUrl.hash = "";
    for (const link of pages) {
      const key = link.dataset.page;
      const n = key === "prev" ? current - 1 : key === "next" ? current + 1 : Number(key);
      link.hidden = n < 1 || n > count;
      if (n === current) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
      if (n === 1) pageUrl.searchParams.delete("page");
      else pageUrl.searchParams.set("page", String(n));
      link.href = pageUrl.href;
    }
  }

  function restore() {
    const url = new URL(location.href);
    search.value = url.searchParams.get("q") || "";
    render(url);
  }

  function filter(topic: string, typing = false) {
    if (extra?.open && !typing) {
      if (extra.contains(document.activeElement)) extra.querySelector("summary")!.focus();
      extra.open = false;
    }
    const url = new URL(location.href);
    url.searchParams.delete("page");
    url.hash = "";
    if (topic) url.searchParams.set("tag", topic);
    else url.searchParams.delete("tag");
    if (search.value.trim()) url.searchParams.set("q", search.value.trim());
    else url.searchParams.delete("q");
    if (typing) history.replaceState(null, "", url);
    else history.pushState(null, "", url);
    render(url);
  }

  search.oninput = () => filter(new URL(location.href).searchParams.get("tag") || "", true);
  for (const button of topics) {
    button.onclick = () => filter(button.getAttribute("aria-pressed") === "true" ? "" : button.dataset.topic!);
  }
  reset.onclick = () => {
    search.value = "";
    filter("");
    search.focus();
  };
  window.addEventListener("popstate", restore);
  restore();
  root.querySelector<HTMLElement>("[data-tools]")!.hidden = false;
}
