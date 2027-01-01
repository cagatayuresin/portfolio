// @vitest-environment jsdom
import { expect, it } from "vitest";
import { setupBlog } from "../src/lib/blog";

it("filters the full archive, keeps links shareable and restores browser history", () => {
  history.replaceState(null, "", "/blog/?page=2&utm_source=test");
  const root = document.createElement("section");
  root.innerHTML = `
    <div data-tools hidden>
      <input type="search">
      <button data-topic=""></button><button data-topic="python"></button>
      <details><summary><span></span></summary><button data-topic="static-analysis"></button></details>
      <span role="status"></span><button data-reset></button>
    </div>
    ${Array.from({ length: 8 }, (_, i) => `
      <article class="post-card">
        <h2 class="card-title">Post ${i}</h2>
        <p class="card-desc">${i === 7 ? "Kaggle dataset" : "DevOps"}</p>
        <a class="tag">python</a>
        ${i === 7 ? '<a class="tag">static-analysis</a>' : ""}
      </article>`).join("")}
    <nav><a data-page="prev"></a><a data-page="1"></a><a data-page="2"></a><a data-page="next"></a></nav>`;
  document.body.append(root);
  setupBlog(root);
  const el = (selector: string) => root.querySelector<HTMLElement>(selector)!;
  const visible = () => root.querySelectorAll(".post-card:not([hidden])").length;
  const input = root.querySelector("input")!;
  const search = (value: string) => {
    input.value = value;
    input.dispatchEvent(new Event("input"));
  };
  expect(visible()).toBe(2);
  expect(el("[data-page=next]").hidden).toBe(true);
  expect(el("[data-page=prev]").getAttribute("href")).not.toContain("page=");
  expect(el("[aria-current=page]").dataset.page).toBe("2");
  el("[data-topic=python]").click();
  expect(visible()).toBe(6);
  expect(location.search).toBe("?utm_source=test&tag=python");
  expect(el("[data-page=next]").getAttribute("href")).toContain("tag=python&page=2");
  search("  KAGGLE  post ");
  expect(visible()).toBe(1);
  expect(el("[role=status]").textContent).toBe("1 post");
  expect(el("nav").hidden).toBe(true);
  search("static analysis");
  expect(visible()).toBe(1);
  const details = root.querySelector("details")!;
  details.open = true;
  el("[data-topic=static-analysis]").focus();
  el("[data-topic=static-analysis]").click();
  expect(details.open).toBe(false);
  expect(el("summary span").textContent).toBe("static-analysis");
  search("devops");
  expect(visible()).toBe(0);
  expect(el("[role=status]").textContent).toContain("No posts");
  el("[data-reset]").click();
  expect(visible()).toBe(6);
  expect(input.value).toBe("");
  expect(document.activeElement).toBe(input);
  el("[data-topic=python]").click();
  el("[data-topic=python]").click();
  expect(location.search).toBe("?utm_source=test");
  history.replaceState(null, "", "/blog/?q=DevOps&page=999");
  window.dispatchEvent(new PopStateEvent("popstate"));
  expect(visible()).toBe(6);
  expect(input.value).toBe("DevOps");
  expect(el("[role=status]").textContent).toContain("1–6 of 7");
  history.replaceState(null, "", "/blog/?q=devops&page=2");
  window.dispatchEvent(new PopStateEvent("popstate"));
  expect(visible()).toBe(1);
  expect(el("[data-page=prev]").getAttribute("href")).toContain("q=devops");
});
