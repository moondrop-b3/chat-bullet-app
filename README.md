# chat-bullet-app

ライブ配信・イベント向けのデスクトップ弾幕オーバーレイアプリ。

## 概要

スマートフォンやPCのブラウザからコメントを投稿すると、デスクトップの透過オーバーレイウィンドウに弾幕として流れる。

- **オーバーレイウィンドウ**: 透過・クリックスルーで常時最前面に表示
- **管理画面**: モード切替・弾幕設定・オーバーレイ表示制御・コメントログ確認
- **投稿フォーム**: 同一ネットワーク上のブラウザから名前・コメントを投稿できる

## 使い方

### ホストモード

管理画面でホストモードを選択するとHTTPサーバーが起動する。表示されたURLをスマートフォン等のブラウザで開くと投稿フォームにアクセスできる。

### クライアントモード

別のPCで起動したホストのIPアドレスとポートを入力して接続する。オーバーレイはそのホストからコメントを受信して表示する。

## 機能

- コメントを弾幕として画面に流す
  - サイズ: 小 / 中 / 大
  - 表示位置: 流れる / 上部固定 / 下部固定
- マルチモニター対応・オーバーレイ範囲の画面上ドラッグ編集
- 弾幕設定: 表示時間・文字サイズ・カラーロック

## 開発

```bash
npm install
npm run dev
```

## 本番利用

### ビルド済みバイナリの生成

```bash
# Windows
npm run build:win

# Mac
npm run build:mac
```

`dist/` に実行ファイルが生成される。

### ビルド後の動作確認

```bash
npm run build   # トランスパイル
npm start       # ビルド成果物をそのまま起動
```

## 技術スタック

- [Electron](https://www.electronjs.org/) + [electron-vite](https://electron-vite.org/)
- [Vue 3](https://vuejs.org/) + TypeScript + [Tailwind CSS](https://tailwindcss.com/)
- [better-sqlite3](https://github.com/WiseLibs/better-sqlite3)
- Express + WebSocket
