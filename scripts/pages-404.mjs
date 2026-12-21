import { readFile, writeFile } from "node:fs/promises";

const base = (process.env.NEXT_PUBLIC_BASE_PATH ?? "").replace(/\/$/, "");
const home = `${base}/` || "/";
const html = await readFile("out/404.html", "utf8");
const inject = `<script>(function(){try{sessionStorage.setItem("lph-spa-redirect",location.pathname+location.search+location.hash);location.replace(${JSON.stringify(home)});}catch(e){}})();</script>`;
if (!html.includes("lph-spa-redirect")) {
  await writeFile("out/404.html", html.replace("<head>", `<head>${inject}`));
}
console.log("pages-404: wrote GitHub Pages fallback");
