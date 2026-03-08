import fs from "fs"


const data = fs.readFileSync("te_full.txt", "utf8");

const lines = data.split("\n");

const teluguWords = lines
  .map(line => line.split(" ")[0]) // remove number
  .filter(Boolean)
  .map(word => word.trim())
  .filter(word => /^[\u0C00-\u0C7F]+$/.test(word)); // keep only Telugu characters


const unique = [...new Set(teluguWords)];

fs.writeFileSync("telugu_dict.txt", unique.join("\n"));

console.log("Clean dictionary created with", unique.length, "words");