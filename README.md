# こども霞が関見学デー プログラム検索

令和8年度「こども霞が関見学デー」の府省庁等プログラムを、キーワードと各種条件から探せる静的Webサイトです。

## 主な機能

- タイトル、内容、会場、府省庁、対象などを横断するテキスト検索
- 府省庁、開催日、対象、事前申込み、参加形式による絞り込み
- 子供と保護者のどちらにも読みやすいレスポンシブ表示
- 各プログラムの問合せ先、備考、公式参考URLの表示
- PDFから再生成できる分離済みJSONデータ

## 開発

```bash
npm install
npm run dev
```

本番用ビルドと検証:

```bash
npm run build
node --test tests/search.test.mjs tests/rendered-html.test.mjs
npm run lint
```

`npm run build` の静的ファイルは `out/` に出力されます。

## GitHub Pages への公開

`main` ブランチへ変更をマージすると、GitHub Actions が静的サイトをビルドして
GitHub Pages へ公開します。初回のみ、リポジトリの **Settings > Pages** で
**Source** を **GitHub Actions** に設定してください。

## プログラムデータの更新

Python 3と `pdfplumber` が必要です。

```bash
python3 -m pip install pdfplumber
npm run data:extract -- /path/to/latest-programs.pdf
```

抽出結果は `app/data/programs.json` に保存されます。PDFの表見出しや基準日が変更された場合は、`scripts/extract-programs.py` のフィールド対応と府省庁名の抽出条件を確認してください。

## データについて

- 出典: [文部科学省 こども霞が関見学デー](https://www.mext.go.jp/a_menu/ikusei/kengaku/)
- 基準日: 2026年7月23日
- プログラム数: 426件
- 府省庁等: 29
- PDFページ数: 144ページ

掲載内容や申込状況は変更される場合があります。参加前に文部科学省や各府省庁等の公式ページで最新情報を確認してください。
