import { readFileSync } from "node:fs";
import { JSDOM } from "jsdom";

let failures = 0;

function check(label, ok, detail) {
  if (ok) {
    console.log("PASS " + label + (detail ? " — " + detail : ""));
  } else {
    failures += 1;
    console.log("FAIL " + label + (detail ? " — " + detail : ""));
  }
}

for (const file of ["script.js", "sw.js"]) {
  const code = readFileSync(file, "utf8");
  try {
    new Function(code);
    check("syntax " + file, true);
  } catch (err) {
    check("syntax " + file, false, err.message);
  }
}

for (const file of ["styles.css", "updates.html", "index.html"]) {
  const text = readFileSync(file, "utf8");
  if (file.endsWith(".css")) {
    check("css braces " + file, text.split("{").length === text.split("}").length);
  } else {
    check("no version-check marker left as static", text.includes("site v"), file);
  }
}

const script = readFileSync("script.js", "utf8");

function runPage(page) {
  return new Promise((resolve) => {
    const html = readFileSync(page, "utf8").replace(
      /<script src="script\.js[^"]*"><\/script>/,
      "<script>" + script + "</script>"
    );
    const errors = [];
    const dom = new JSDOM(html, {
      runScripts: "dangerously",
      url: "https://kindergames509-stack.github.io/kinderrtwitch-site/" + page,
      pretendToBeVisual: true,
      beforeParse(window) {
        window.matchMedia =
          window.matchMedia ||
          (() => ({ matches: false, addListener() {}, removeListener() {} }));
        window.IntersectionObserver = class {
          constructor(cb) {
            this.cb = cb;
          }
          observe(el) {
            this.cb([{ isIntersecting: true, target: el }]);
          }
          unobserve() {}
          disconnect() {}
        };
        window.addEventListener("error", (e) => errors.push(e.message));
      },
    });
    setTimeout(() => {
      const d = dom.window.document;
      const stamp = d.getElementById("site-version");
      check(page + " runs without errors", errors.length === 0, errors.join(" | "));
      check(page + " footer stamp set", !!stamp && stamp.textContent.includes("all systems running"), stamp && stamp.textContent);
      if (page === "index.html") {
        check("snowflakes spawned", d.querySelectorAll(".snowflake").length === 70, d.querySelectorAll(".snowflake").length + "/70");
        check("lights spawned", d.querySelectorAll(".bulb").length === 44, d.querySelectorAll(".bulb").length + "/44");
        check("music preview visible", !d.getElementById("prestream-music").hidden);
        const idle = script.includes("const NEXT_STREAM = null");
        check(
          idle ? "countdown hidden when idle" : "countdown visible when scheduled",
          idle ? d.getElementById("countdown").hidden : !d.getElementById("countdown").hidden,
          (d.getElementById("countdown-text").textContent || "").trim()
        );
        const reveals = d.querySelectorAll(".reveal");
        const visible = d.querySelectorAll(".reveal.visible");
        check("sections revealed", visible.length === reveals.length, visible.length + "/" + reveals.length);
      }
      dom.window.close();
      resolve();
    }, 1200);
  });
}

await runPage("index.html");
await runPage("updates.html");

if (failures > 0) {
  console.log(failures + " check(s) FAILED");
  process.exit(1);
}
console.log("ALL CHECKS PASSED");
