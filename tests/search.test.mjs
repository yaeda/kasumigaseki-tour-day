import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";

const dataUrl = new URL("../app/data/programs.json", import.meta.url);

test("PDFから全プログラムを抽出できている", async () => {
  const data = JSON.parse(await readFile(dataUrl, "utf8"));
  assert.equal(data.meta.totalPages, 144);
  assert.equal(data.meta.totalPrograms, 426);
  assert.equal(data.programs.length, 426);
  assert.ok(data.agencies.length >= 29);
});

test("各プログラムに検索・フィルター用の項目がある", async () => {
  const data = JSON.parse(await readFile(dataUrl, "utf8"));
  for (const program of data.programs) {
    assert.ok(program.id);
    assert.ok(program.agency);
    assert.ok(program.title);
    assert.ok(Array.isArray(program.days) && program.days.length > 0);
    assert.ok(Array.isArray(program.audiences) && program.audiences.length > 0);
    assert.ok(program.registrationType);
    assert.ok(program.format);
  }
});
