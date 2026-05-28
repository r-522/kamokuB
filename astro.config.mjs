import { defineConfig } from 'astro/config';
import react from '@astrojs/react';

// 擬似言語学習アプリの設定。
// 問題・解説などのコンテンツはすべてビルド時に確定するため、本アプリは静的サイトとして出力する。
// 解答・トレース表・履歴といったインタラクティブ部分だけを React の Island として水和する。
// SSR を使わないので Vercel 用の adapter は付けない（Vercel は静的出力を自動検出してデプロイできる）。
export default defineConfig({
  integrations: [react()],
  // output は既定の 'static'。
});
