# SVGMap 市民投稿レイヤー GitHub Pages テンプレート

GitHub Pages に置くだけで SVGMap を公開し、Google スプレッドシート由来の「市民投稿」レイヤーを重ねるテンプレートです。

## 構成

```text
.
├── .nojekyll
├── index.html
├── style.css
├── config.js
├── js/app.js
├── Container.static.example.svg
├── sample-posts.csv
└── gas/
    ├── Code.gs
    └── README.md
```

## 使い方

### 1. Google スプレッドシートを作る

`sample-posts.csv` の列構成でシートを作ります。シート名は `posts` にしてください。

最小必須列は次の3つです。

```text
lat,lng,title
```

推奨列は以下です。

```text
id,lat,lng,title,description,category,iconColor,iconSize,link,image,visible,updatedAt
```

### 2. Apps Script を設定する

`gas/Code.gs` を Apps Script に貼り付け、次を変更します。

```js
const SHEET_ID = 'PUT_YOUR_SPREADSHEET_ID_HERE';
const SHEET_NAME = 'posts';
```

Web アプリとしてデプロイし、`/exec` URL を取得します。

### 3. GitHub Pages 側の URL を差し替える

`config.js` のここを差し替えます。

```js
citizenLayerEndpoint: 'https://script.google.com/macros/s/xxxxxxxxxxxxxxxx/exec',
```

`?format=svg` は `js/app.js` 側で自動付与します。

### 4. GitHub Pages に公開する

リポジトリ直下にこのテンプレートを置き、GitHub の `Settings > Pages` から公開します。

- Source: Deploy from a branch
- Branch: main
- Folder: / root

## レイヤーの仕組み

このテンプレートは `js/app.js` が起動時に `Container.svg` 相当の XML を生成し、以下の2レイヤーを SVGMap に渡します。

```xml
<animation
  title="OpenStreetMap(Global)"
  xlink:href="https://svgmap.github.io/svgmapAppLayers/basemaps/dynamicOSM_r11.svg"
  class="basemap switch"
  visibility="visible" />

<animation
  title="市民投稿"
  xlink:href="https://script.google.com/macros/s/xxxxxxxxxxxxxxxx/exec?format=svg"
  visibility="visible" />
```

静的な `Container.svg` として管理したい場合は、`Container.static.example.svg` を `Container.svg` にリネームし、`index.html` / `js/app.js` を使わず通常の `data-src="./Container.svg"` 方式に変更できます。

## トラブルシュート

### 「データ読み込み中」で止まる

まず Apps Script の `/exec?format=svg` をブラウザで直接開き、SVGまたはXMLが返るか確認してください。

確認ポイント:

- Web アプリの公開範囲が「全員」になっているか
- `/dev` URL ではなく `/exec` URL を使っているか
- `SHEET_ID` と `SHEET_NAME` が正しいか
- シートに `lat`, `lng` が数値で入っているか
- Apps Script を編集後、再デプロイしたか

### 市民投稿レイヤーが出ない

Chrome DevTools の Network で Apps Script の URL を確認してください。403 / 404 / HTML のログイン画面が返っている場合、Web アプリのデプロイ設定が原因です。

### 既存の Container.svg に手で足したい

既存の `Container.svg` に以下を追加してください。

```xml
<animation
  title="市民投稿"
  x="-18000" y="-9000" width="36000" height="18000"
  xlink:href="https://script.google.com/macros/s/xxxxxxxxxxxxxxxx/exec?format=svg"
  visibility="visible" />
```

`x`, `y`, `width`, `height` は世界全体を覆う指定です。
