// @vitest-environment jsdom
import { beforeEach, expect, it, vi } from "vitest";
import { measurementId, setupAnalytics } from "../src/lib/analytics";

const tag = () => document.head.querySelectorAll("script");
const click = (name: string) => document.querySelector<HTMLButtonElement>(`[data-${name}]`)!.click();
function render() {
  document.body.innerHTML = `<div data-analytics="G-TEST123456">
    <button data-settings hidden></button>
    <section hidden><button data-accept></button><button data-decline></button></section>
  </div>`;
  setupAnalytics(document.body.firstElementChild as HTMLElement);
}

beforeEach(() => {
  vi.restoreAllMocks();
  localStorage.clear();
  document.head.replaceChildren();
  Reflect.deleteProperty(window, "dataLayer");
});

it("keeps unconfigured builds dormant and rejects invalid measurement IDs", () => {
  expect(measurementId("")).toBeUndefined();
  expect(() => measurementId("G-TEST123&other=1")).toThrow();
  setupAnalytics(document.createElement("div"));
  expect(tag()).toHaveLength(0);
});

it("does not contact Google before consent or on a later visit after declining", () => {
  render();
  expect(document.querySelector("section")!.hidden).toBe(false);
  expect(tag()).toHaveLength(0);
  click("decline");
  render();
  expect(document.querySelector("section")!.hidden).toBe(true);
  expect(tag()).toHaveLength(0);
});

it("loads one tag on acceptance and lets the visitor withdraw consent", () => {
  render();
  click("accept");
  expect(tag()[0].src).toBe("https://www.googletagmanager.com/gtag/js?id=G-TEST123456");
  expect(Reflect.get(window, "dataLayer")[1][1]).toBe("G-TEST123456");
  click("settings");
  click("accept");
  expect(tag()).toHaveLength(1);
  document.cookie = "_ga=123; Path=/; Domain=cagatayuresin.com; Secure";
  document.cookie = "theme=dark";
  click("settings");
  click("decline");
  expect(Reflect.get(window, "ga-disable-G-TEST123456")).toBe(true);
  expect(document.cookie).toBe("theme=dark");
  expect(localStorage.getItem("analytics-consent")).toBe("no");
});

it("restores acceptance without prompting on every page", () => {
  localStorage.setItem("analytics-consent", "yes");
  render();
  expect(tag()).toHaveLength(1);
  expect(document.querySelector("section")!.hidden).toBe(true);
});

it("still allows declining when storage is unavailable", () => {
  const blocked = () => { throw new Error("storage disabled"); };
  vi.spyOn(Storage.prototype, "getItem").mockImplementation(blocked);
  vi.spyOn(Storage.prototype, "setItem").mockImplementation(blocked);
  render();
  click("decline");
  expect(tag()).toHaveLength(0);
  expect(document.querySelector("section")!.hidden).toBe(true);
});
