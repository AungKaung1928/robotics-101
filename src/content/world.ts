// The arena and robot of TF-Transform-Explorer, read from its files (file:line in `source`).
// Units: metres, radians, seconds (REP 103).

export type Box = { kind: 'box'; name: string; x: number; y: number; w: number; h: number; yaw: number }
export type Disc = { kind: 'disc'; name: string; x: number; y: number; r: number }
export type Shape = Box | Disc

const WALL = 0.2
// worlds/explorer_world.sdf:47-140 (pose x y z roll pitch yaw; box size x y z; cylinder radius)
export const WALLS: Box[] = [
  { kind: 'box', name: 'wall_north', x: 0, y: 5, w: 10, h: WALL, yaw: 0 },
  { kind: 'box', name: 'wall_south', x: 0, y: -5, w: 10, h: WALL, yaw: 0 },
  { kind: 'box', name: 'wall_east', x: 5, y: 0, w: 10, h: WALL, yaw: 1.5708 },
  { kind: 'box', name: 'wall_west', x: -5, y: 0, w: 10, h: WALL, yaw: 1.5708 },
]
export const OBSTACLES: Shape[] = [
  { kind: 'box', name: 'box1', x: 2, y: 2, w: 1, h: 1, yaw: 0 },
  { kind: 'disc', name: 'cylinder1', x: -2, y: -2, r: 0.5 },
  { kind: 'box', name: 'box2', x: -2, y: 3, w: 1.5, h: 0.5, yaw: 0.5 },
]
export const WORLD: Shape[] = [...WALLS, ...OBSTACLES]

// Measured in the source repo (README 'Measured', two ~2 min runs, RTF ~1).
export const MEASURED = { scanHz: [4.5, 4.8], odomHz: [25, 27], cmdVelHz: 20.0 }

export const SLAM_MAX_LASER_RANGE = 3.5 // config/slam_params.yaml:12 (the LiDAR's own maximum; 12.0 before 2026-12-28)
export const SLAM_RESOLUTION = 0.05 // config/slam_params.yaml:11
// config/slam_params.yaml:13-14, :49: a scan joins the map only after this much motion; the map is republished every 5 s.
export const SLAM = { minTravel: 0.5, minHeading: 0.5, mapUpdateS: 5.0, tfPublishS: 0.02 } // tfPublishS: :47

export const LIDAR = {
  hz: 5, // description/turtlebot3_burger.urdf.xacro:168
  samples: 360, // :174
  minAngle: -3.141592, // :176
  maxAngle: 3.141592, // :177
  minRange: 0.12, // :181
  maxRange: 3.5, // :182
  rangeResolution: 0.015, // :183
  noiseStd: 0.01, // :185-188 gaussian, mean 0
}

export const NAV2 = {
  controllerHz: 20, // config/nav2_params.yaml:18
  maxVelX: 0.26, // :39
  goalTolerance: 0.25, // :31
  yawGoalTolerance: 0.25, // :32 (rad)
  accLimX: 1.0, // :45 (speeding up; 1.0 since 2026-12-28, 2.5 before)
  decelLimX: 2.5, // :48 (braking; the file writes it as -2.5)
  progressRadius: 0.5, // :27 required_movement_radius
  progressTime: 10.0, // :28 movement_time_allowance (s)
  planner: 'NavFn', // :153 nav2_navfn_planner/NavfnPlanner
  useAstar: false, // :155 (false = Dijkstra)
  allowUnknown: true, // :156
  recoveries: ['spin', 'backup', 'wait'], // :165
  costmapResolution: 0.05, // :81 (local costmap)
  globalCostmapResolution: 0.05, // :119
  globalRobotRadius: 0.22, // :118
  globalCostScaling: 3.0, // :143
  globalInflationRadius: 0.55, // :144
  localWindow: 3, // :78-80, rolling_window: true, width = height = 3 m
  raytraceMaxRange: 3.0, // :104 (local voxel layer clears free space up to here)
  obstacleMaxRange: 2.5, // :106 (and marks obstacles up to here)
  robotRadius: 0.22, // :82
  costScaling: 3.0, // :86
  inflationRadius: 0.55, // :87
}

// README.md:5 of the source repo
export const STACK = ['ROS 2 Humble', 'Gazebo Harmonic', 'SLAM', 'Nav2']

export const SOURCE_REPO = 'https://github.com/AungKaung1928/TF-Transform-Explorer'

export const LAUNCH_NAV2_S = 10 // CONTEXT.md "Stage delays": Nav2 starts 10 s after launch
export const LAUNCH_NODES_S = 9 // launch/tf_explorer.launch.py:123-136: his 4 nodes, patrol_node among them, start at 9 s
export const PATROL_WAIT_S = 15 // include/tf_explorer/patrol_node.hpp:28 startup_delay, counted from patrol_node start
export const TF_MAX_JUMP = 0.5 // src/tf_anomaly_detector.cpp:16 (origin/main 6c7e1fb)
export const TF_MAX_AGE = 1.0 // src/tf_anomaly_detector.cpp:15 (origin/main 6c7e1fb)
export const TF_CHECK_PERIOD = 0.5 // src/tf_anomaly_detector.cpp:43, 500 ms timer
export const BASE_TO_SCAN = { x: -0.032, y: 0, z: 0.172, yaw: 0 } // description/turtlebot3_burger.urdf.xacro:118
// Odometry publishes odom → base_footprint (xacro:153-154); base_footprint → base_link only lifts 1 cm (xacro:12-16),
// so in the plane it is the identity.
export const FOOTPRINT_TO_BASE = { x: 0, y: 0, z: 0.01, yaw: 0 } // z: xacro:16
export const ODOM_CONFIG_HZ = 30 // xacro:148 odom_publish_frequency

/** Plan positions of the 7 waypoints (m) and the side their label sits on. Drawn for this page, not the robot's patrol code. */
export const WAYPOINTS: { x: number; y: number; side: 'left' | 'right' }[] = [
  { x: -3.5, y: -4, side: 'right' },
  { x: 0.3, y: -4, side: 'right' },
  { x: 3.6, y: -2.4, side: 'left' },
  { x: 3.8, y: 0.5, side: 'left' },
  { x: 3.6, y: 3.8, side: 'left' },
  { x: 0.4, y: 2, side: 'left' },
  { x: -3.8, y: -0.2, side: 'right' },
]
