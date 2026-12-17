/** Chapter 3.6 text, EN + JA. Same keys in both. */
export const CALIB_STRINGS = {
  en: {
    title: 'Sensor calibration: making the camera and the laser agree',
    learn: 'You will learn: the two kinds of calibration, and why a few centimetres of error put detections in the wrong place.',
    lines: [
      'Intrinsic: the camera\'s own lens numbers (focal length, image centre, distortion). Found once with a checkerboard (ROS 2 camera_calibration, OpenCV calibrateCamera) ; the camera driver then publishes them on camera_info.',
      'Extrinsic: where the camera sits relative to the laser and base_link. It is a fixed transform in the TF tree (chapter 3.3), for example from static_transform_publisher.',
      'The orange dots are the laser hits on the box, drawn into the camera image with your extrinsic guess. Move the sliders until they sit on the box.',
    ],
    gridAlt: 'A checkerboard seen through the lens: straight lines bend, more towards the edges.', applyIntr: 'apply intrinsics',
    offset: 'camera offset y (m)', yaw: 'camera yaw (degrees)',
    good: 'Good: dots on the box', off: (cm: string, px: string) => `Off by ${cm} cm at the box (${px} px)`,
    question: 'After the camera was bumped, the laser dots sit 10 cm left of every object in the image. Straight lines still look straight. Intrinsic or extrinsic problem?',
    options: { intrinsic: 'intrinsic', extrinsic: 'extrinsic' },
    right: 'Right: a shift that appears after the camera was moved, with straight lines still straight, points at the camera pose (extrinsic). Lens distortion bends lines, more towards the edges. A wrong image centre (intrinsic) can also shift everything, which is why the checkerboard step comes first.',
    wrong: 'Not quite: lens distortion would bend the dots, not shift all of them by the same amount.',
  },
  ja: {
    title: 'センサのキャリブレーション:カメラとレーザーを一致させる',
    learn: '学ぶこと:2種類のキャリブレーションと、数センチの誤差で検出が間違った場所になる理由。',
    lines: [
      '内部パラメータ:カメラ自身のレンズの数値(焦点距離、画像中心、歪み)。チェッカーボードで一度求め(ROS 2 camera_calibration、OpenCV calibrateCamera)、カメラドライバがその値を camera_info に配信する。',
      '外部パラメータ:カメラがレーザーや base_link に対してどこにあるか。TFツリー(3.3章)の固定の変換で、例えば static_transform_publisher で配信する。',
      'オレンジの点は箱に当たったレーザーを、あなたの外部パラメータの推測でカメラ画像に描いたもの。点が箱に重なるまでスライダーを動かそう。',
    ],
    gridAlt: 'レンズ越しに見たチェッカーボード：直線が曲がり、画像の端ほど大きく曲がる。', applyIntr: '内部パラメータを適用',
    offset: 'カメラの横ずれ y(m)', yaw: 'カメラの向き(度)',
    good: '良好:点が箱に重なっている', off: (cm: string, px: string) => `箱の位置で ${cm} cm ずれ(${px} px)`,
    question: 'カメラにぶつかった後、レーザーの点が画像の全ての物体より10 cm左にある。直線はまっすぐなまま。内部と外部、どちらの問題?',
    options: { intrinsic: '内部パラメータ', extrinsic: '外部パラメータ' },
    right: '正解:カメラを動かした後に現れ、直線がまっすぐなままのずれは、カメラの姿勢(外部パラメータ)を示す。レンズの歪みは線を曲げ、画像の端ほど大きい。画像中心(内部パラメータ)の誤りでも全体がずれるので、チェッカーボードの手順を先に行う。',
    wrong: '惜しい:レンズの歪みなら点は曲がって並び、全部が同じだけずれることはない。',
  },
}
