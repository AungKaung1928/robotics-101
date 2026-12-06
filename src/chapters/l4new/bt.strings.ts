/** Chapter 4.7 text, EN + JA, same keys. Burmese: English per string until lane my adds src/i18n/my JSON. */
export const BT_STRINGS = {
  en: {
    title: 'Behavior trees',
    learn: 'You will learn: Nav2\'s bt_navigator decides what to do next with a behavior tree (BehaviorTree.CPP). The tree is ticked many times a second; every box answers SUCCESS, FAILURE or RUNNING.',
    lines: [
      'Sequence: run the children in order, stop at the first FAILURE.',
      'Fallback: try the next child when one fails, stop at the first SUCCESS.',
      'RecoveryNode: if the main branch fails, run the recovery branch, then try the main branch again. In Nav2\'s default tree, NavigateRecovery allows 6 retries.',
      'This course\'s robot: bt_navigator loads NavigateToPoseNavigator and NavigateThroughPosesNavigator; behavior_server offers spin, backup and wait.',
    ],
    block: 'Block the path', unblock: 'Clear the path', play: 'Play', pause: 'Pause', step: 'Tick step',
    keys: 'Keyboard on the tree: Space = one step, Enter = play / pause.',
    result: 'tree result', steps: 'step',
    challenge: 'Challenge: FollowPath returns FAILURE inside a RecoveryNode. What runs next?',
    choices: ['The recovery branch, then the main branch again', 'The whole tree stops with FAILURE', 'FollowPath is ticked again at once'],
    solved: 'Solved:', notYet: 'Not yet:',
    modelNote: 'Model: a simplified tree. The real default tree uses a PipelineSequence with a RateController for replanning and several recoveries (clear costmaps, spin, wait, back up).',
  },
  ja: {
    title: 'ビヘイビアツリー',
    learn: '学ぶこと: Nav2 の bt_navigator は、次に何をするかをビヘイビアツリー(BehaviorTree.CPP)で決めます。ツリーは1秒に何度も tick され、各ボックスは SUCCESS、FAILURE、RUNNING のどれかを返します。',
    lines: [
      'Sequence: 子を順に実行し、最初の FAILURE で止まる。',
      'Fallback: 子が失敗したら次の子を試し、最初の SUCCESS で止まる。',
      'RecoveryNode: メインの枝が失敗したらリカバリーの枝を実行し、もう一度メインの枝を試す。Nav2 の標準ツリーでは NavigateRecovery のリトライは 6 回。',
      'このコースのロボット: bt_navigator は NavigateToPoseNavigator と NavigateThroughPosesNavigator を読み込み、behavior_server は spin、backup、wait を提供します。',
    ],
    block: '経路をふさぐ', unblock: '経路を空ける', play: '再生', pause: '一時停止', step: '1ステップ',
    keys: 'ツリー上のキーボード: Space = 1ステップ、Enter = 再生 / 一時停止。',
    result: 'ツリーの結果', steps: 'ステップ',
    challenge: '問題: RecoveryNode の中で FollowPath が FAILURE を返しました。次に実行されるのは?',
    choices: ['リカバリーの枝、そのあと再びメインの枝', 'ツリー全体が FAILURE で止まる', 'FollowPath がすぐにもう一度 tick される'],
    solved: '正解:', notYet: 'まだ:',
    modelNote: 'モデル: 簡略化したツリー。実際の標準ツリーは再計画のために RateController 付きの PipelineSequence を使い、複数のリカバリー(コストマップ消去、spin、wait、backup)を持ちます。',
  },
}
