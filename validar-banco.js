// Validador del banco de preguntas de Por Fin Apto (rama fuente: data*.js)
// Uso: node validar-banco.js [ruta-a-la-rama-fuente]
// Comprueba: ids únicos, 3 opciones no vacías y distintas, explicación y
// enunciado no vacíos, tema conocido. Imprime el recuento por banco.
const fs = require("fs"), path = require("path"), vm = require("vm");
const D = process.argv[2] || __dirname;
const ctx = {}; vm.createContext(ctx);
const src = ["data.js","data2.js","data3.js","data4.js","scenes.js"]
  .map(f => fs.readFileSync(path.join(D,f),"utf8").replace(/^if \(typeof module[^\n]*$/gm,""))
  .join("\n");
vm.runInContext(src + "\n;this.__={RAW,RAW2,RAW3,RAW4,VIDEOS,ALLQ,THEMES};", ctx);
const {RAW,RAW2,RAW3,RAW4,VIDEOS,ALLQ,THEMES} = ctx.__;
let errores = [];
const ids = new Map();
for (const q of ALLQ) {
  if (!q.id) errores.push("pregunta sin id: " + JSON.stringify(q.q||"").slice(0,60));
  else if (ids.has(q.id)) errores.push("id duplicado: " + q.id);
  else ids.set(q.id, q);
  if (!q.q || !String(q.q).trim()) errores.push(q.id + ": enunciado vacío");
  if (!Array.isArray(q.o) || q.o.length !== 3) errores.push(q.id + ": no tiene 3 opciones");
  else {
    if (q.o.some(o => !String(o).trim())) errores.push(q.id + ": opción vacía");
    if (new Set(q.o.map(o=>String(o).trim())).size !== 3) errores.push(q.id + ": opciones repetidas");
  }
  if (!q.e || !String(q.e).trim()) errores.push(q.id + ": explicación vacía");
  if (THEMES && q.t && !THEMES[q.t]) errores.push(q.id + ": tema desconocido " + q.t);
}
console.log(`RAW=${RAW.length} RAW2=${RAW2.length} RAW3=${RAW3.length} RAW4=${RAW4.length} VIDEOS=${VIDEOS.length}`);
console.log(`Texto: ${RAW.length+RAW2.length+RAW3.length+RAW4.length} · Vídeo: ${VIDEOS.length} · Total ALLQ: ${ALLQ.length} · Ids únicos: ${ids.size}`);
if (errores.length) { console.error("ERRORES:\n" + errores.join("\n")); process.exit(1); }
console.log("Banco válido: sin ids duplicados, 3 opciones y explicación en todas.");
