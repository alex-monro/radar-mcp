/*
   Test pages for the scan tool, served from strings on http://localhost:4100.
   Dev only, never shipped. Start with `npm run serve-test-pages`, stop with Ctrl-C.
  
     /clean           A page with nothing wrong. Scan says no violations. (AC-6)
     /broken          Six planted problems: html-has-lang, image-alt (5 images),
                      button-name, link-name, label, color-contrast. (AC-5)
     /redirect-file   302 to file:///etc/hosts. Must be "Couldn't check". (AC-10 a)
     /leave-to-blank  An http page that sends itself to about:blank.
                      Must be "Couldn't check". (AC-10 b)
     /cookie          The clean page, plus an image with no alt if the request
                      sent any cookie. Proves scans send no cookies. (AC-13)
     /hang            Never answers. Must time out as "Couldn't check". (AC-8)
     /busy            Loads, then blocks its main thread forever as soon as
                      axe-core is injected (window.axe is set). Must stop
                      after 60 seconds as "Couldn't check ... longer than".
     anything else    404. Must be "Couldn't check ... HTTP status 404". (AC-9)
  
   Every request's path and Cookie header is printed here, to the terminal.
   Add a page: add a path here and a case below.
   Uses Node's own http module: https://nodejs.org/api/http.html
 */
import { createServer } from "node:http";

const PORT = 4100;

// A small grey square, inline, so the images need no extra files.
const IMG = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='10'/%3E";

const page = (body, { lang = ' lang="en"', head = "" } = {}) => `<!doctype html>
<html${lang}>
<head><meta charset="utf-8"><title>Radar test page</title>${head}</head>
<body style="color:#000;background:#fff">
<main>
${body}
</main>
</body>
</html>`;

const cleanBody = `<h1>Clean test page</h1>
<p>Nothing on this page should be reported.</p>
<img src="${IMG}" alt="A grey square">
<label for="name">Your name</label> <input id="name" type="text">
<button type="button">Send</button>
<a href="/broken">Go to the broken page</a>`;

const brokenBody = `<h1>Broken test page</h1>
<img class="hero" src="${IMG}">
<div id="gallery">
<img src="${IMG}"><img src="${IMG}"><img src="${IMG}"><img src="${IMG}">
</div>
<button id="menu-button" type="button"></button>
<a id="empty-link" href="/clean"></a>
<input id="unlabelled" type="text">
<p id="low-contrast" style="color:#aaa;background:#fff">This grey text is hard to read.</p>`;

function send(res, status, html, headers = {}) {
  res.writeHead(status, { "Content-Type": "text/html; charset=utf-8", ...headers });
  res.end(html);
}

const server = createServer((req, res) => {
  const path = new URL(req.url ?? "/", `http://localhost:${PORT}`).pathname;
  console.log(`${req.method} ${path}  Cookie: ${req.headers.cookie ?? "(none)"}`);

  switch (path) {
    case "/clean":
      return send(res, 200, page(cleanBody));
    case "/broken":
      return send(res, 200, page(brokenBody, { lang: "" }));
    case "/redirect-file":
      res.writeHead(302, { Location: "file:///etc/hosts" });
      return res.end();
    case "/leave-to-blank":
      return send(
        res,
        200,
        page("<h1>Leaving</h1>", { head: '<script>location.replace("about:blank")</script>' }),
      );
    case "/cookie": {
      const extra = req.headers.cookie
        ? `\n<p>cookie seen</p>\n<img id="cookie-seen" src="${IMG}">`
        : "";
      return send(res, 200, page(cleanBody + extra));
    }
    case "/busy":
      return send(
        res,
        200,
        page("<h1>Busy</h1>", {
          /*
            Hangs the moment axe-core is injected, so load completes and
            analyze's first page.evaluate always blocks.
           */
          head: '<script>Object.defineProperty(window, "axe", { set() { while (true) {} }, get() {} })</script>',
        }),
      );
    case "/hang":
      return; // Hold the request open and never answer.
    default:
      return send(res, 404, page("<h1>Not found</h1>"));
  }
});

server.on("error", (error) => {
  if (error.code === "EADDRINUSE") {
    console.error(`Port ${PORT} is in use. Stop the other serve-test-pages server and try again.`);
  } else {
    console.error(`Test pages could not start: ${error.message}`);
  }
  process.exit(1);
});

// /hang keeps a connection open, so close every connection before exiting.
process.on("SIGINT", () => {
  server.closeAllConnections();
  server.close(() => process.exit(0));
});

server.listen(PORT, "localhost", () => {
  console.log(`Test pages on http://localhost:${PORT} (Ctrl-C to stop)`);
});
