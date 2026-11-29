if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("sw.js").catch(() => {});
}

const toggle = document.querySelector(".nav-toggle");
const navLinks = document.querySelector(".nav-links");

toggle.addEventListener("click", () => {
  const open = navLinks.classList.toggle("open");
  toggle.setAttribute("aria-expanded", String(open));
});

navLinks.addEventListener("click", (event) => {
  if (event.target.tagName === "A") {
    navLinks.classList.remove("open");
    toggle.setAttribute("aria-expanded", "false");
  }
});

document.querySelectorAll("[data-discord-user]").forEach((el) => {
  el.setAttribute("title", "Discord user: kinder_games871 — copy this username into Discord to add me");
});

const snowLayer = document.getElementById("snow");
const flakeChars = ["❄", "❅", "❆", "•"];
const flakeCount = 70;

for (let i = 0; i < flakeCount; i++) {
  const flake = document.createElement("span");
  flake.className = "snowflake";
  flake.textContent = flakeChars[Math.floor(Math.random() * flakeChars.length)];
  flake.style.left = Math.random() * 100 + "vw";
  flake.style.fontSize = 8 + Math.random() * 16 + "px";
  flake.style.opacity = 0.3 + Math.random() * 0.7;
  flake.style.setProperty("--drift", (Math.random() * 80 - 40) + "px");
  flake.style.animationDuration = 6 + Math.random() * 10 + "s";
  flake.style.animationDelay = -(Math.random() * 16) + "s";
  snowLayer.appendChild(flake);
}

const bulbs = document.querySelector(".bulbs");
const bulbCount = 44;

for (let i = 0; i < bulbCount; i++) {
  const bulb = document.createElement("span");
  bulb.className = "bulb " + (i % 2 === 0 ? "red" : "green");
  bulb.style.left = ((i + 0.5) / bulbCount) * 100 + "%";
  bulb.style.animationDelay = (i % 5) * 0.32 + "s";
  bulbs.appendChild(bulb);
}
