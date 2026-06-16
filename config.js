// GitHub Pages 側で差し替える設定は基本ここだけです。
// Google Apps Script を Web アプリとしてデプロイしたあと、/exec で終わる URL を入れてください。
// 例: https://script.google.com/macros/s/AKfycbxxxxxxxxxxxxxxxx/exec
export const CONFIG = {
  appTitle: 'SVGMap 市民投稿マップ',

  // Apps Script の /exec URL。末尾に ?format=svg は付けなくてOKです。
  citizenLayerEndpoint: 'https://script.google.com/macros/s/AKfycby4u-ptS3mPFO_mh-o833xD4zHr6PfvXKyfpxShKq0-aJ0KXpEgYWMdfrUojtOiK0tF-g/exec',

  // true: 市民投稿レイヤーを初期表示 / false: 初期非表示
  citizenLayerVisible: true,

  // OSM ベースマップを初期表示
  baseMapVisible: true,

  // デバッグ用。true にすると生成された Container.svg を console に出します。
  debug: false,
};
