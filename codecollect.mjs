// Собирает весь проект в один файл codestate.txt для загрузки в Claude Project.
// Запуск из корня репозитория: node codecollect.mjs
import fs from "node:fs";
import path from "node:path";

const juuri = process.cwd();
const ulostulo = "codestate.txt";
const ohitettavatKansiot = new Set(["node_modules", ".git", "target", "gen", "dist", "icons"]);
// family.json / forest-family.json / settings.json — личные данные, в снимок не идут
const ohitettavatTiedostot = new Set([
  "package-lock.json", "Cargo.lock", ".env", ulostulo, "codecollect.mjs", "tree.txt",
  "family.json", "forest-family.json", "settings.json",
]);
const tekstipaatteet = new Set([".js", ".mjs", ".html", ".css", ".json", ".md", ".rs", ".toml", ".yml", ".yaml"]);
const tekstinimet = new Set([".gitignore", ".gitattributes"]);

const tiedostot = [];
const kay = (kansio) => {
  for (const nimi of fs.readdirSync(kansio).sort()) {
    const polku = path.join(kansio, nimi);
    if (fs.statSync(polku).isDirectory()) {
      if (!ohitettavatKansiot.has(nimi)) kay(polku);
    } else if (!ohitettavatTiedostot.has(nimi)) {
      tiedostot.push(path.relative(juuri, polku).replaceAll("\\", "/"));
    }
  }
};
kay(juuri);

const versio = JSON.parse(fs.readFileSync("package.json", "utf-8")).version;
let ulos = `# KMM-wallpaper ${versio}, снимок от ${new Date().toLocaleString("fi-FI")}\n\n# Tiedostot\n${tiedostot.join("\n")}\n`;
let mukana = 0;
for (const t of tiedostot) {
  if (!tekstipaatteet.has(path.extname(t)) && !tekstinimet.has(path.basename(t))) continue;
  ulos += `\n\n===== ${t} =====\n` + fs.readFileSync(t, "utf-8");
  mukana++;
}
fs.writeFileSync(ulostulo, ulos);
console.log(`Valmis: ${mukana} tiedostoa, ${Math.round(Buffer.byteLength(ulos) / 1024)} KB -> ${ulostulo}`);
