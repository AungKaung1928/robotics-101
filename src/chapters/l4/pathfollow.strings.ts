/** "Robot follows a path" text, EN + JA, same keys. Burmese: English per string until the pipeline runs. */
export const PATHFOLLOW_STRINGS = {
  en: {
    head: 'Watch the robot follow a planned path',
    intro: 'A planner searches the grid for the shortest way to the goal that does not touch the box (A* search), then the robot drives it cell by cell. Speed 0.2 m/s and 0.5 m cells are choices of this page.',
    play: 'Play', pause: 'Pause', step: 'Step', reset: 'Reset',
    goal: 'goal', path: 'path', pose: 'pose',
    view3d: 'See it in 3D', view2d: 'Back to the flat view', no3d: '3D is not available in this browser, so the flat view stays.',
    cells: '{n} cells', fig: 'Room seen from above: the box, the planned path and the robot',
  },
  ja: {
    head: 'ロボットが計画した道すじをたどるのを見る',
    intro: 'プランナーがグリッドを探して、箱にふれずにゴールまで行くいちばん短い道を見つけ（A* 探索）、ロボットがそれを1マスずつ走る。速さ 0.2 m/s とマス 0.5 m はこのページの設定。',
    play: '再生', pause: '一時停止', step: '1ステップ', reset: 'リセット',
    goal: 'ゴール', path: '道すじ', pose: '姿勢',
    view3d: '3D で見る', view2d: '平面の図にもどる', no3d: 'このブラウザでは 3D が使えないので、平面の図のまま。',
    cells: '{n} マス', fig: '上から見た部屋：箱、計画した道すじ、ロボット',
  },
}
