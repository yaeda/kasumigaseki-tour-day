import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";

async function render() {
  return readFile(new URL("../out/index.html", import.meta.url), "utf8");
}

test("プログラム検索ページを静的HTMLに出力する", async () => {
  const html = await render();
  assert.match(html, /<html lang="ja">/i);
  assert.match(html, /<title>こども霞が関見学デー プログラム検索<\/title>/i);
  assert.match(html, /やってみたい！を/);
  assert.match(html, /プログラムを探す/);
  assert.match(html, /426/);
  assert.match(html, /内閣官房/);
  assert.match(html, /VRで北方領土などの景色を見てみよう/);
  assert.doesNotMatch(html, /codex-preview|SkeletonPreview|react-loading-skeleton/);
});

test("検索とフィルターの操作要素を出力する", async () => {
  const html = await render();
  assert.match(html, /id="program-search"/);
  assert.match(html, /すべての府省庁/);
  assert.match(html, /すべての対象/);
  assert.match(html, /すべての申込方法/);
  assert.match(html, /もっと見る/);
});
