# Google Apps Script 設定手順

## 1. スプレッドシートを作る

シート名を `posts` にし、1行目に以下のヘッダーを置いてください。

```csv
id,lat,lng,title,description,category,iconColor,iconSize,link,image,visible,updatedAt
```

最小必須列は `lat`, `lng`, `title` です。

## 2. Apps Script を作る

Google スプレッドシートから `拡張機能 > Apps Script` を開き、`Code.gs` の中身を貼り付けます。

次を変更してください。

```js
const SHEET_ID = 'PUT_YOUR_SPREADSHEET_ID_HERE';
const SHEET_NAME = 'posts';
```

`SHEET_ID` はスプレッドシートURLの `/d/` と `/edit` の間の文字列です。

## 3. Web アプリとしてデプロイ

`デプロイ > 新しいデプロイ > 種類: ウェブアプリ` を選びます。

- 次のユーザーとして実行: 自分
- アクセスできるユーザー: 全員

発行された `/exec` URL を開き、末尾に `?format=svg` を付けて SVG が表示されればOKです。

```text
https://script.google.com/macros/s/AKfycbxxxxxxxxxxxxxxxx/exec?format=svg
```

## 4. GitHub Pages 側に設定

`config.js` の `citizenLayerEndpoint` に `/exec` URL を貼ります。`?format=svg` は付けなくてOKです。
