const form = document.getElementById("login-form");
const password = document.getElementById("password");
const error = document.getElementById("error");
const main = document.getElementById("main");

let animationFrame = null;
let flyingObjects = [];
let lastFrameTime = 0;
let starsCreated = false;

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const input = password.value.trim().toLowerCase();

  if (input === "kapibobek") {
    document.getElementById("login-screen").style.display = "none";
    main.style.display = "block";

    createStars();
    startFlyingImages();
  } else {
    error.style.display = "block";
    password.value = "";
    password.focus();
  }
});

password.addEventListener("input", () => {
  error.style.display = "none";
});

function createStars() {
  if (starsCreated) return;
  starsCreated = true;

  const isMobile = window.innerWidth < 600;
  const amount = isMobile ? 12 : 25;

  for (let i = 0; i < amount; i++) {
    const star = document.createElement("div");
    star.className = "star";
    star.textContent = "✡";
    star.style.left = Math.random() * 100 + "%";
    star.style.fontSize = (isMobile ? 20 : 30) +
      Math.random() * (isMobile ? 25 : 50) + "px";
    star.style.animationDuration = (6 + Math.random() * 10) + "s";
    star.style.animationDelay = (Math.random() * 8) + "s";
    main.appendChild(star);
  }
}

/* USTAWIENIA ZDJĘĆ: rozmiar na komputerze i prędkość */
const imageSettings = [
  { size: 105, speedX: 2.2, speedY: 1.8 },  // sigma.png
  { size: 155, speedX: -2.7, speedY: 2.1 }, // sigma2.png
  { size: 125, speedX: 2.5, speedY: -2.4 } // sigma3.png
];

function startFlyingImages() {
  const images = document.querySelectorAll(".flying-image");
  const isMobile = window.innerWidth < 600;

  flyingObjects = images.map((image, index) => {
    const settings = imageSettings[index];
    const size = settings.size * (isMobile ? 0.75 : 1);

    image.style.setProperty("--image-size", size + "px");

    return {
      element: image,
      size,
      x: Math.random() * Math.max(0, window.innerWidth - size),
      y: Math.random() * Math.max(0, window.innerHeight - size),
      vx: settings.speedX * (isMobile ? 0.8 : 1),
      vy: settings.speedY * (isMobile ? 0.8 : 1)
    };
  });

  if (animationFrame !== null) {
    cancelAnimationFrame(animationFrame);
  }

  lastFrameTime = 0;
  animationFrame = requestAnimationFrame(animateImages);
}

/* RUCH I ODBIJANIE OD KRAWĘDZI */
function animateImages(timestamp) {
  if (!lastFrameTime) lastFrameTime = timestamp;

  // Ruch zależy od czasu, więc pozostaje podobny na ekranach 60/120 Hz.
  const delta = Math.min((timestamp - lastFrameTime) / 16.67, 2);
  lastFrameTime = timestamp;

  const width = main.clientWidth;
  const height = main.clientHeight;

  flyingObjects.forEach((object) => {
    const maxX = Math.max(0, width - object.size);
    const maxY = Math.max(0, height - object.size);

    object.x += object.vx * delta;
    object.y += object.vy * delta;

    if (object.x <= 0) {
      object.x = 0;
      object.vx = Math.abs(object.vx);
    } else if (object.x >= maxX) {
      object.x = maxX;
      object.vx = -Math.abs(object.vx);
    }

    if (object.y <= 0) {
      object.y = 0;
      object.vy = Math.abs(object.vy);
    } else if (object.y >= maxY) {
      object.y = maxY;
      object.vy = -Math.abs(object.vy);
    }

    object.element.style.transform =
      `translate3d(${object.x}px, ${object.y}px, 0)`;
  });

  animationFrame = requestAnimationFrame(animateImages);
}

/* DOPASOWANIE PO ZMIANIE ROZMIARU LUB OBRÓCENIU TELEFONU */
function fitImagesToScreen() {
  if (main.style.display !== "block" || flyingObjects.length === 0) return;

  const isMobile = window.innerWidth < 600;

  flyingObjects.forEach((object, index) => {
    const newSize = imageSettings[index].size * (isMobile ? 0.75 : 1);
    object.size = newSize;
    object.element.style.setProperty("--image-size", newSize + "px");

    object.x = Math.min(object.x, Math.max(0, main.clientWidth - newSize));
    object.y = Math.min(object.y, Math.max(0, main.clientHeight - newSize));
  });
}

window.addEventListener("resize", fitImagesToScreen);
window.addEventListener("orientationchange", () => {
  setTimeout(fitImagesToScreen, 150);
});

document.addEventListener("visibilitychange", () => {
  if (document.hidden && animationFrame !== null) {
    cancelAnimationFrame(animationFrame);
    animationFrame = null;
  } else if (!document.hidden && main.style.display === "block" && animationFrame === null) {
    lastFrameTime = 0;
    animationFrame = requestAnimationFrame(animateImages);
  }
});
