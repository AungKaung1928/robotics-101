/** Chapter 4.6 text, EN + JA, same keys. Burmese: English per string until lane my adds src/i18n/my JSON. */
export const PATHPLAN_STRINGS = {
  en: {
    title: 'Path planning',
    learn: 'You will learn: the global planner searches costmap cells from the robot to the goal. Each step costs its distance plus the cell\'s cost; lethal cells are walls. It returns the cheapest path.',
    lines: [
      'BFS: spreads out evenly, ignores cell cost. Dijkstra: always expands the cheapest cell so far. A*: Dijkstra plus a guess of the distance left, so it searches toward the goal.',
      'Cells near walls carry inflation cost, so the cheapest path keeps a gap from walls.',
      'This course\'s robot: planner_server runs nav2_navfn_planner/NavfnPlanner with use_astar: false (Dijkstra), tolerance: 0.5, allow_unknown: true. Nav2 also ships the Smac planners.',
      'The planner draws the whole route; the controller (DWB here) then follows it, see 4.8 goal. The BFS code chapter is the same search, as code.',
    ],
    algo: 'search', play: 'Play', pause: 'Pause', step: 'Step', again: 'Restart',
    visited: 'cells visited', pathLen: 'path cells',
    challenge: 'Challenge: open floor, no walls. A* and Dijkstra both find a shortest path. Which visits fewer cells?',
    choices: ['A*: the distance guess pulls the search toward the goal', 'Dijkstra: it checks fewer directions', 'Both the same'],
    solved: 'Solved:', notYet: 'Not yet:',
    modelNote: 'Model: 4-neighbour grid, step cost 1 plus the cell cost; NavFn itself works on the costmap with its own cost function.',
  },
  ja: {
    title: '経路計画',
    learn: '学ぶこと: グローバルプランナーは、ロボットからゴールまでコストマップのセルを探索します。各ステップのコストは距離 + セルのコスト、致命セルは壁です。最も安い経路を返します。',
    lines: [
      'BFS: 均等に広がり、セルのコストを無視。Dijkstra: その時点で最も安いセルを常に展開。A*: Dijkstra に残り距離の見積もりを足し、ゴールの方向へ探索します。',
      '壁の近くのセルには膨張(inflation)コストがあるので、最も安い経路は壁から距離をとります。',
      'このコースのロボット: planner_server は nav2_navfn_planner/NavfnPlanner を use_astar: false(Dijkstra)、tolerance: 0.5、allow_unknown: true で動かします。Nav2 には Smac プランナーもあります。',
      'プランナーは経路全体を描き、コントローラー(ここでは DWB)がそれをたどります(4.8 ゴール参照)。BFS のコードの章は同じ探索をコードで書いたものです。',
    ],
    algo: '探索', play: '再生', pause: '一時停止', step: '1ステップ', again: '最初から',
    visited: '訪問セル数', pathLen: '経路のセル数',
    challenge: '問題: 壁のない空いた床。A* も Dijkstra も最短経路を見つけます。訪問セルが少ないのはどちら?',
    choices: ['A*: 距離の見積もりが探索をゴールへ引き寄せる', 'Dijkstra: 調べる方向が少ない', 'どちらも同じ'],
    solved: '正解:', notYet: 'まだ:',
    modelNote: 'モデル: 4近傍グリッド、ステップのコストは 1 + セルのコスト。NavFn 自体は独自のコスト関数でコストマップ上を探索します。',
  },
}
