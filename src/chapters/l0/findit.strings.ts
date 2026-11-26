// Find it on the robot (Level 0, meet chapter). Topic and frame names stay in English in every language.
export const FINDIT_STRINGS = {
  en: {
    head: 'Find it on the robot',
    parts: { lidar: 'LiDAR', chassis: 'Chassis', wheels: 'Drive wheels' },
    q: {
      distance: 'Which part measures the distance to the wall?',
      carry: 'Which part holds every other part in place?',
      drive: 'Which part turns speed commands into motion?',
    },
    why: {
      distance: 'Its driver publishes those readings on the topic {topic}, in the frame {frame}.',
      carry: 'Its frame is {frame}: every other part is placed relative to it.',
      drive: 'They follow the commands on the topic {topic}; the motion is measured in the frame {frame}.',
    },
    later: 'Later, in ROS 2:',
    list: 'Parts',
    hint: 'Hint',
    hints: { distance: 'It sits on top and spins.', carry: 'The plates everything is screwed to.', drive: 'Two of them, one on each side.' },
    skip: 'Skip',
    next: 'Next question',
    tryAgain: 'Not this one. Try another part.',
    right: 'Right.',
    score: 'Points: {n} of {max} (only a first try without a hint counts)',
  },
  ja: {
    head: 'ロボットのどこ？',
    parts: { lidar: 'LiDAR', chassis: 'シャーシ', wheels: '駆動輪' },
    q: {
      distance: '壁までの距離を測る部品はどれ？',
      carry: '他のすべての部品を支えている部品はどれ？',
      drive: '速度指令を動きに変える部品はどれ？',
    },
    why: {
      distance: 'そのドライバーは計測値をトピック {topic} に、フレーム {frame} で出す。',
      carry: 'そのフレームは {frame}。他の部品はすべてこれを基準に置かれる。',
      drive: 'トピック {topic} の指令に従う。動きはフレーム {frame} で測る。',
    },
    later: 'あとで ROS 2 で学ぶ:',
    list: '部品',
    hint: 'ヒント',
    hints: { distance: '上に載っていて回る。', carry: 'すべてがねじ留めされている板。', drive: '左右に1つずつ、2つある。' },
    skip: 'スキップ',
    next: '次の問題',
    tryAgain: 'これではない。別の部品を選ぼう。',
    right: '正解。',
    score: '得点: {n} / {max}（ヒントなしの最初の1回だけ数える）',
  },
}
