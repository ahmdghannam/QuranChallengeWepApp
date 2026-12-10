const { XMLParser } = require("fast-xml-parser");
const { unzipSync } = require("fflate");
const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const workbookPath = path.join(root, "DataFiles", "QuranVerses.xlsx");
const outputPath = path.join(root, "src", "data", "quranVersesSheet.json");

async function main() {
  const archive = unzipSync(fs.readFileSync(workbookPath));
  const parser = new XMLParser({
    ignoreAttributes: false,
    attributeNamePrefix: "@",
    parseTagValue: false,
    trimValues: false,
  });
  const readXml = (name) => {
    const bytes = archive[name];
    if (!bytes) throw new Error(`Missing workbook entry: ${name}`);
    return parser.parse(new TextDecoder().decode(bytes));
  };
  const asArray = (value) => value == null ? [] : Array.isArray(value) ? value : [value];
  const workbook = readXml("xl/workbook.xml");
  const firstSheet = asArray(workbook.workbook?.sheets?.sheet)[0];
  if (!firstSheet) throw new Error("The Quran workbook has no worksheets.");
  const relationships = readXml("xl/_rels/workbook.xml.rels");
  const relationId = firstSheet["@r:id"];
  const relation = asArray(relationships.Relationships?.Relationship)
    .find((item) => item["@Id"] === relationId);
  if (!relation?.["@Target"]) throw new Error("Could not locate the first workbook worksheet.");
  const target = relation["@Target"].replace(/^\/+/, "");
  const sheetPath = path.posix.normalize(target.startsWith("xl/") ? target : path.posix.join("xl", target));
  const worksheet = readXml(sheetPath);
  const sharedStrings = archive["xl/sharedStrings.xml"]
    ? asArray(readXml("xl/sharedStrings.xml").sst?.si).map((item) => {
        if (typeof item.t === "string") return item.t;
        return asArray(item.r).map((run) => String(run.t ?? "")).join("");
      })
    : [];
  const columnIndex = (reference) => {
    let result = 0;
    for (const letter of reference.match(/^[A-Z]+/i)?.[0] ?? "") {
      result = result * 26 + letter.toUpperCase().charCodeAt(0) - 64;
    }
    return result - 1;
  };
  const rows = asArray(worksheet.worksheet?.sheetData?.row);
  const valuesForRow = (row) => {
    const values = [];
    for (const cell of asArray(row.c)) {
      const index = columnIndex(cell["@r"]);
      const raw = cell.v ?? cell.is?.t ?? "";
      values[index] = cell["@t"] === "s" ? sharedStrings[Number(raw)] ?? "" : raw;
    }
    return values;
  };
  const headers = valuesForRow(rows[0] ?? {});
  const verses = rows.slice(1).map((row) => {
    const values = valuesForRow(row);
    const record = Object.fromEntries(headers.map((header, index) => [String(header), values[index]]));
    return {
      verseId: Number(record.VerseID),
      suraId: Number(record.SuraID),
      verse: String(record.Verse ?? ""),
    };
  });
  fs.writeFileSync(outputPath, JSON.stringify(verses));
  console.log(`Wrote ${verses.length} rows to ${path.relative(root, outputPath)}`);
}

main().catch((error) => {
  console.error("Could not build the Quran verse dataset:", error);
  process.exitCode = 1;
});
