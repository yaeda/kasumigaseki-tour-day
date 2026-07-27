import assert from "node:assert/strict";
import test from "node:test";

async function render() {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);

  return worker.fetch(
    new Request("http://localhost/", {
      headers: { accept: "text/html" },
    }),
    {
      ASSETS: {
        fetch: async () => new Response("Not found", { status: 404 }),
      },
    },
    {
      waitUntil() {},
      passThroughOnException() {},
    },
  );
}

test("プログラム検索ページをサーバーレンダリングする", async () => {
  const response = await render();
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);

  const html = await response.text();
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
  const response = await render();
  const html = await response.text();
  assert.match(html, /id="program-search"/);
  assert.match(html, /すべての府省庁/);
  assert.match(html, /すべての対象/);
  assert.match(html, /すべての申込方法/);
  assert.match(html, /もっと見る/);
});
