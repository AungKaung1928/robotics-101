# Fact check

Status: **every chapter's English text read once, 2026-12-17.** Doubtful claims were checked against primary sources (docs.ros.org, REPs, gazebosim.org, ROBOTIS, the Nav2, rclcpp and MoveIt `humble` source) and the files of TF-Transform-Explorer. Japanese and Burmese were compared with the English for numbers, names and inverted meaning.

## Corrected on 2026-12-17

| Ch | Was | Now | Source |
|---|---|---|---|
| 0.1, 0.6 | a remote-controlled machine "is not a robot"; "every robot" runs the loop | autonomous versus teleoperated robots | ifr.org/industrial-robots ("a degree of autonomy") |
| 0.11 | Kilted shown as supported | Kilted ended Nov 30, 2026 | docs.ros.org Releases |
| 0.12 | counted Levels 1-4 and EP only (30 chapters) | all 39 later chapters | the chapter files (`scope.test.ts`) |
| 0.3 | LiDAR "spins" by definition | measures with laser light; this one spins | |
| 0.9 | controller gives wheel speeds | controller gives speed commands | Nav2 controller server output (Twist) |
| 1.1, 1.2 | real scans return inf / -inf | the simulator does; some real drivers do not | REP 117; ROBOTIS `hlds_laser_publisher.cpp:104-112` |
| 1.1 (JA) | stop point was inverted | closer to the wall | |
| 0.1 find-it | motion measured in `base_link` | speeds are given in `base_link` | nav_msgs/Odometry |
| 2.2 | topics have one publisher; name is the only link; 3 subscribers | many publishers; found by name; 4 subscriptions | Understanding ROS 2 Topics; nav2_params.yaml |
| 2.4 | a goal inside a wall always aborts | a walled-off area | `navfn_planner.cpp` (tolerance 0.5 m) |
| 2.6 | every terminal needs both sources | `install/setup.bash` loads its underlay | Creating a Workspace |
| 3.4 | SLAM sends map to odom in the lab; 2 source links off by 6 lines | a test program sends it; links fixed | TF-Transform-Explorer |
| 3.6 | question left out the facts its answer used | stated | |
| 4.3 | AMCL starts with guesses everywhere | true for the figure; nav2_amcl starts around an initial pose | humble `amcl_node.cpp` |
| 5.1 | Python `%` is never negative | with a positive divisor | Python language reference |
| 5.3 | Jazzy links in a Humble chapter | Humble | |
| 5.5 | a failing transition goes to error handling; blocked timer ticks all run | only ERROR or an exception does; missed ticks are skipped | humble `lifecycle_node_interface_impl.hpp`, rcl `timer.c` |
| 5.6 | MoveIt fix: do not attach | demo workaround; normally use `touch_links` | MoveIt 2 planning scene tutorial |
| 6.2 | "elbow up" drew the elbow down left of the shoulder | fixed in `arm.ts`, tested | |
| EP2 | every message carries a stamp; one topic can arrive out of order | sensor messages; one sender stays in order | |
| several | 6 Nav2 documentation links returned 404 | new docs.nav2.org addresses | |

Not re-measured: timings quoted from the source repos' own logs (patrol runs, `/cmd_vel` rate, 0.93 m jump), the Python and C++ benchmark, ISO 8373 itself (taken from the IFR quotation). Burmese has no independent native review.

## Source project changes taken over on 2027-01-01

TF-Transform-Explorer changed on 2026-12-28 to 12-31; the pages now follow its main branch at 6c7e1fb (English, Japanese and Burmese).

| Ch | Was | Now | Source |
|---|---|---|---|
| 4.8 | Nav2 speeds up with at most 2.5 m/s², full speed in 0.1 s; 4 m goal at least 14.5 s | 1.0 m/s², 0.26 s; 14.6 s (braking still 2.5 m/s²) | `config/nav2_params.yaml:45`, `:48` |
| 0.5 | brake limit 2.5 m/s² cited as lines 45-48 | same value, line 48 only | `config/nav2_params.yaml:48` |
| 2.5 | `ros2 param set` changes the stored value but not the node | the parameter is read-only, the change is refused | `src/tf_anomaly_detector.cpp:13-16`; run on the real node 2027-01-01: refused, 0.943 m jump flagged against 0.50 m |
| 4.1 | SLAM may use beams up to 12 m, the sensor sets the limit | SLAM uses beams up to 3.5 m, the same as the LiDAR's own limit | `config/slam_params.yaml:12`, `description/turtlebot3_burger.urdf.xacro:182` |
| 4.10 | patrol waits up to 5 s for Nav2's action server, then retries | it asks without waiting and tries again every 2 s | `include/tf_explorer/patrol_node.hpp:29`, `:74-77` |
| 2.1 to 2.7, EP2 | line numbers of the cited launch file, build file and nodes | moved with the code, same facts | `npm test` with `TFE_REPO` set |

## Claims confirmed on 2026-12-06 (Nav2 and ROS 2 `humble` source)

| Ch | Claim | Source | Status |
|---|---|---|---|
| 4.3 | `recovery_alpha_slow` and `recovery_alpha_fast` default to 0.0 (recovery off) | navigation2 humble `nav2_amcl/src/amcl_node.cpp:164,170` | confirmed |
| 4.7 | Default tree: `NavigateRecovery` allows 6 retries | humble `nav2_bt_navigator/behavior_trees/navigate_to_pose_w_replanning_and_recovery.xml:9` | confirmed |
| 4.7 | Default tree uses a `PipelineSequence` with a `RateController` for replanning | same file, lines 10-11 (`hz="1.0"`) | confirmed |
| 4.7 | `bt_navigator` loads `NavigateToPoseNavigator` and `NavigateThroughPosesNavigator` | humble `nav2_bt_navigator/src/bt_navigator.cpp:125-126` | confirmed |
| 4.6 | NavFn defaults: `tolerance` 0.5, `use_astar` false, `allow_unknown` true | humble `nav2_navfn_planner/src/navfn_planner.cpp:84-89` | confirmed (the course config value is pinned to the repo config by tests) |
| 4.5 | Keepout filter plugin `KeepoutFilter` exists in `nav2_costmap_2d` | humble `nav2_costmap_2d/plugins/costmap_filters/keepout_filter.cpp:50` | confirmed (exact plugin string in `costmap_filters.xml` not read: open) |
| 4.5 | `CostmapFilterInfo` `type` 0 is the keepout filter | humble `nav2_msgs/msg/CostmapFilterInfo.msg` (0: keepout/lanes) | confirmed |
| 4.2 | `ekf_node` publishes `odometry/filtered`; `publish_tf` defaults to true | robot_localization `humble-devel` `src/ros_filter.cpp:856,1994` | confirmed (the transform is odom to base_link only with the default `world_frame`) |
| 4.3 | `nav2_amcl` publishes the map to odom transform | humble `nav2_amcl/src/amcl_node.cpp:1016` (`sendTransform`) | confirmed |
| 4.7 | `behavior_server` offers spin, backup, wait | humble `nav2_bringup/params/nav2_params.yaml:302-310` (also `drive_on_heading`, `assisted_teleop`) | confirmed |
| 4.4 | Inflation cost: 254 at distance 0, 253 inside the inscribed radius, else 252 x exp(-k x (d - r)) | humble `nav2_costmap_2d/include/nav2_costmap_2d/inflation_layer.hpp:148-162`, `cost_values.hpp:43-44` | confirmed |
| 4.5 | Plugin string `nav2_costmap_2d::KeepoutFilter` | humble `nav2_costmap_2d/costmap_plugins.xml:24` | confirmed |
| 4.1, 4.8, 4.9, 4.10 | grid, goal tolerance, patrol, bring-up | numbers come from the course repo's own config and are pinned to code by `npm test`; general Nav2 statements in these chapters not read | open (config-derived, not a Nav2 claim) |
| 2.x | `ros2 topic pub` sends once per second without `--rate` | ros2cli humble `ros2topic/verb/pub.py:171` (`default=1.0`) | confirmed |
| 2.6 | `colcon build` creates `build/`, `install/`, `log/` next to `src/`; source `/opt/ros/<distro>` then `install/setup.bash` | standard colcon behaviour, not looked up this pass | open |
| 2.1-2.7 | all other Level 2 statements | keyword scan surfaced only the rows above; rest not read | open |

