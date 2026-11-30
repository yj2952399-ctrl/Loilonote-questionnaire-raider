# Loilo Survey Flooder

ロイロノートのアンケート回答を連投するツール。Cloudflare Pages + Pages Functions の自前プロキシで CORS を回避する。

## 構成

- Vite + React + TS（静的ビルド）
- `functions/api/proxy.ts` … 許可ホスト限定のパススループロキシ
- `dev/proxy-dev.ts` … `npm run dev` で同じパスを再現

## ローカル