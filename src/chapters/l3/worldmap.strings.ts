export const WORLDMAP_STRINGS = {
  en: {
    title: 'Robot in the world',
    caption: 'Stop {n} of {total}: the LiDAR rays stop at the first wall. Cells a ray crosses become free, the wall cell becomes occupied.',
    figure: 'Top-down room. The robot stops, scans, and the occupancy map fills in from what the rays hit.',
    legend: 'grey = unknown, white = free, black = occupied',
  },
  ja: {
    title: '部屋の中のロボット',
    caption: '停止 {n} / {total}：LiDAR の光線は最初の壁で止まります。光線が通ったセルは空き、壁のセルは占有になります。',
    figure: '部屋を真上から見た図。ロボットが止まってスキャンし、光線が当たった所から占有格子地図が埋まっていきます。',
    legend: '灰 = 未知、白 = 空き、黒 = 占有',
  },
}
