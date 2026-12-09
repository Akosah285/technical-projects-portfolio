import { act, type ReactNode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SiteNav } from "./SiteNav";
import { ProjectExplorer } from "./ProjectExplorer";
import { ScrollReveal } from "./ScrollReveal";
import { FaqAccordion } from "./FaqAccordion";
import { GameOfLifePlayer } from "@/app/courses/[course]/[theme]/[slug]/GameOfLifePlayer";
import { PongPlayer } from "@/app/courses/[course]/[theme]/[slug]/PongPlayer";
import { SpeedControlPlayer } from "@/app/courses/[course]/[theme]/[slug]/SpeedControlPlayer";
import { QuicksortPlayer } from "@/app/courses/[course]/[theme]/[slug]/QuicksortPlayer";

const navigation = vi.hoisted(() => ({
  pathname: "/",
  replace: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  usePathname: () => navigation.pathname,
  useRouter: () => ({ replace: navigation.replace }),
  useSearchParams: () => new URLSearchParams("theme=loops"),
}));

let container: HTMLDivElement;
let root: Root;

function render(element: ReactNode) {
  act(() => root.render(element));
}

function button(name: string) {
  const found = [...container.querySelectorAll("button")].find(
    (element) => (element.getAttribute("aria-label") ?? element.textContent?.trim()) === name,
  );
  if (!found) throw new Error(`Missing button: ${name}`);
  return found;
}

beforeEach(() => {
  Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
  navigation.pathname = "/";
  navigation.replace.mockClear();
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: query === "(prefers-reduced-motion: reduce)",
    media: query,
    onchange: null,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    addListener: vi.fn(),
    removeListener: vi.fn(),
    dispatchEvent: vi.fn(),
  }));
  vi.spyOn(document, "visibilityState", "get").mockReturnValue("visible");
  vi.spyOn(window, "requestAnimationFrame").mockReturnValue(1);
  vi.spyOn(window, "cancelAnimationFrame").mockImplementation(() => {});
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("portfolio navigation", () => {
  it.each([
    ["/", "Home"],
    ["/about/", "About"],
    ["/courses/intro-to-programming/interactive-worlds/pong/", "Courses"],
  ])("exposes the current section for %s", (pathname, label) => {
    navigation.pathname = pathname;
    render(<SiteNav />);
    const current = container.querySelectorAll("nav [aria-current]");
    expect(current).toHaveLength(1);
    expect(current[0].textContent).toBe(label);
  });

  it("announces which theme filter is selected", () => {
    render(
      <ProjectExplorer
        courseSlug="intro-to-programming"
        tone="blue"
        themes={[{ slug: "loops", title: "Loops", count: 1 }]}
        projects={[{
          slug: "example",
          title: "Example",
          summary: "An example project",
          course: "intro-to-programming",
          theme: "loops",
        }]}
      />,
    );
    const filters = container.querySelectorAll("aside button");
    expect(filters[0].getAttribute("aria-pressed")).toBe("false");
    expect(filters[1].getAttribute("aria-pressed")).toBe("true");
    act(() => filters[0].dispatchEvent(new MouseEvent("click", { bubbles: true })));
    expect(navigation.replace).toHaveBeenCalledWith(
      "/courses/intro-to-programming/",
      { scroll: false },
    );
  });
});

describe("Game of Life keyboard editing", () => {
  it("moves focus between cells and toggles the focused cell with Space", () => {
    render(<GameOfLifePlayer />);
    const first = container.querySelector<SVGRectElement>('[role="gridcell"][tabindex="0"]');
    expect(first).not.toBeNull();
    if (!first) return;
    act(() => {
      first.focus();
      first.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
    });
    const focused = container.querySelector<SVGRectElement>('[role="gridcell"][tabindex="0"]');
    expect(focused?.getAttribute("aria-colindex")).toBe("2");
    act(() => focused?.dispatchEvent(new KeyboardEvent("keydown", { key: " ", bubbles: true })));
    expect(focused?.getAttribute("aria-selected")).toBe("true");
    expect(container.textContent).toContain("alive 1");
    expect(container.querySelectorAll('[role="gridcell"][tabindex="0"]')).toHaveLength(1);
  });

  it("keeps arrow navigation inside the grid and supports row-end navigation", () => {
    render(<GameOfLifePlayer />);
    const first = container.querySelector<SVGRectElement>('[role="gridcell"][tabindex="0"]');
    expect(first).not.toBeNull();
    if (!first) return;
    act(() => first.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowLeft", bubbles: true })));
    expect(container.querySelector('[tabindex="0"]')?.getAttribute("aria-colindex")).toBe("1");
    act(() => first.dispatchEvent(new KeyboardEvent("keydown", { key: "End", bubbles: true })));
    expect(container.querySelector('[tabindex="0"]')?.getAttribute("aria-colindex")).toBe("50");
  });
});

describe("user-controlled motion", () => {
  it("lets a reduced-motion visitor step through Pong without starting animation", () => {
    render(<PongPlayer />);
    expect(window.requestAnimationFrame).not.toHaveBeenCalled();
    act(() => button("Step").click());
    expect(container.querySelector("canvas")?.getAttribute("aria-label")).toContain("playing");
    expect(window.requestAnimationFrame).not.toHaveBeenCalled();
    expect(container.textContent).not.toContain("Disable the OS");
    act(() => button("Play with motion").click());
    expect(window.requestAnimationFrame).toHaveBeenCalled();
    act(() => button("Pause").click());
    expect(window.cancelAnimationFrame).toHaveBeenCalled();
  });

  it("does not start speed-control playback until requested and allows pausing", () => {
    render(<SpeedControlPlayer />);
    expect(window.requestAnimationFrame).not.toHaveBeenCalled();
    act(() => button("Play").click());
    expect(window.requestAnimationFrame).toHaveBeenCalled();
    act(() => button("Pause").click());
    expect(window.cancelAnimationFrame).toHaveBeenCalled();
  });

  it("keeps reveal content visible when reduced motion is requested", () => {
    render(<ScrollReveal>Portfolio content</ScrollReveal>);
    expect(container.firstElementChild?.className).not.toContain("opacity-0");
    expect(container.textContent).toBe("Portfolio content");
  });

  it("suspends playback while the tab is hidden and resumes only an already-playing demo", () => {
    const visibility = vi.spyOn(document, "visibilityState", "get");
    render(<SpeedControlPlayer />);
    act(() => button("Play").click());
    vi.mocked(window.requestAnimationFrame).mockClear();
    act(() => {
      visibility.mockReturnValue("hidden");
      document.dispatchEvent(new Event("visibilitychange"));
    });
    expect(window.cancelAnimationFrame).toHaveBeenCalled();
    expect(window.requestAnimationFrame).not.toHaveBeenCalled();
    act(() => {
      visibility.mockReturnValue("visible");
      document.dispatchEvent(new Event("visibilitychange"));
    });
    expect(window.requestAnimationFrame).toHaveBeenCalled();
  });
});

describe("featured Quicksort playback", () => {
  it("uses the new trace length after reshuffling", () => {
    render(<QuicksortPlayer />);
    act(() => button("Reshuffle").click());
    let remaining = 1000;
    while (!button("Step forward").disabled && remaining > 0) {
      act(() => button("Step forward").click());
      remaining--;
    }
    expect(remaining).toBeGreaterThan(0);
    const progress = container.querySelector("section > div span")?.textContent?.match(/step (\d+) \/ (\d+)/);
    expect(progress?.[1]).toBe(progress?.[2]);
  });
});

describe("FAQ transitions", () => {
  it("connects each answer to its question and makes collapsed answers inert", () => {
    render(
      <FaqAccordion items={[
        { q: "First question", a: <a href="/first/">First answer link</a> },
        { q: "Second question", a: <a href="/second/">Second answer link</a> },
      ]} />,
    );
    const [first, second] = container.querySelectorAll("button");
    const firstAnswer = document.getElementById(first.getAttribute("aria-controls") ?? "");
    const secondAnswer = document.getElementById(second.getAttribute("aria-controls") ?? "");
    expect(firstAnswer).not.toBeNull();
    expect(secondAnswer).not.toBeNull();
    expect(secondAnswer?.getAttribute("aria-labelledby")).toBe(second.id);
    expect(secondAnswer?.hasAttribute("inert")).toBe(true);

    act(() => {
      second.focus();
      second.click();
    });
    expect(document.activeElement).toBe(second);
    expect(first.getAttribute("aria-expanded")).toBe("false");
    expect(firstAnswer?.hasAttribute("inert")).toBe(true);
    expect(second.getAttribute("aria-expanded")).toBe("true");
    expect(secondAnswer?.hasAttribute("inert")).toBe(false);
    expect(secondAnswer?.getAttribute("aria-hidden")).toBe("false");

    act(() => second.click());
    expect(secondAnswer?.hasAttribute("inert")).toBe(true);
    expect(second.getAttribute("aria-expanded")).toBe("false");
  });
});
