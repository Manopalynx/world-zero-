// Activate the updated offline shell before loading the module graph. This
// avoids mixing a cached earlier engine with new content after a release.
if ("serviceWorker" in navigator) {
  try {
    const registration = await navigator.serviceWorker.register("./sw.js", {
      updateViaCache: "none",
    });
    if (!registration.installing && !registration.waiting)
      await registration.update();
    const worker = registration.installing || registration.waiting;
    if (worker && worker.state !== "activated")
      await new Promise((resolve, reject) => {
        const check = () => {
          if (worker.state === "activated") {
            clearTimeout(timeout);
            resolve();
          } else if (worker.state === "redundant") {
            clearTimeout(timeout);
            reject(Error("Offline update unavailable"));
          }
        };
        const timeout = setTimeout(
          () => reject(Error("Offline update timed out")),
          10000,
        );
        worker.addEventListener("statechange", check);
        check();
      });
  } catch {
    /* A browser without service workers can still play online. */
  }
}
// Refresh the stylesheet through the active worker alongside the new engine.
for (const stylesheet of document.querySelectorAll('link[rel="stylesheet"]'))
  stylesheet.href =
    stylesheet.getAttribute("href").split("?")[0] + "?release=0.5.0";
await import("./app.js");
