# Fact check

Status: **pilot, Level 4 done for general claims; Level 2 started.** Checked 2026-12-06 against the Nav2 and ROS 2 `humble` branch source (not the rolling docs: defaults differ by distro).
Not checked yet: Levels 0, 1, 3, 5, 6, EP, and most of Level 2 (see the last rows).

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

Wrong claims found so far: none.
