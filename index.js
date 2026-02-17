const express = require('express');
const ytdl = require('@distube/ytdl-core');
const app = express();

// 公開サーバー（Render等）のポート、または3000番を使用
const PORT = process.env.PORT || 3000;

// publicフォルダを公開
app.use(express.static('public'));

app.get('/download', async (req, res) => {
    const videoURL = req.query.url;

    if (!videoURL) {
        return res.status(400).send('URLを入力してください');
    }

    try {
        console.log('動画情報を取得中...');
        const info = await ytdl.getInfo(videoURL);
        
        // ファイル名として使えない文字を安全なものに置換
        const title = info.videoDetails.title.replace(/[\\\/:*?"<>|]/g, "");

        // ブラウザに「ファイルとしてダウンロード」させる設定
        res.header('Content-Disposition', `attachment; filename="${encodeURIComponent(title)}.mp4"`);

        console.log(`ダウンロード開始: ${title}`);

        // 映像と音声がセット(audioandvideo)の中で最高画質を選択
        ytdl(videoURL, {
            quality: 'highest',
            filter: 'audioandvideo'
        })
        .on('error', (err) => {
            console.error('配信エラー:', err);
            if (!res.headersSent) res.status(500).send('ダウンロード中にエラーが発生しました');
        })
        .on('end', () => {
            console.log('完了しました！');
        })
        .pipe(res);

    } catch (err) {
        console.error('取得エラー:', err);
        res.status(500).send('動画の取得に失敗しました。URLが正しいか、または制限された動画でないか確認してください。');
    }
});

app.listen(PORT, () => {
    console.log(`====================================`);
    console.log(`Server is running!`);
    console.log(`URL: http://localhost:${PORT}`);
    console.log(`====================================`);
});