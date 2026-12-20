(() => {
  "use strict";

  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Reveal choreography
  const revealEls = document.querySelectorAll(".reveal");
  if (prefersReduced || !("IntersectionObserver" in window)) {
    revealEls.forEach((el) => el.classList.add("is-in"));
  } else {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -24px 0px" }
    );
    revealEls.forEach((el) => io.observe(el));
    const hero = document.querySelector(".hero");
    const teaser = document.querySelector(".teaser");
    if (hero) requestAnimationFrame(() => hero.classList.add("is-in"));
    if (teaser) setTimeout(() => teaser.classList.add("is-in"), 110);
  }

  // Hero looping video controls + scrub bar
  const video = document.getElementById("hero-video");
  const vidToggleBtn = document.getElementById("vid-toggle-btn");
  const vidToggleLabel = document.getElementById("vid-toggle-label");
  const vidIconPause = document.getElementById("vid-icon-pause");
  const vidIconPlay = document.getElementById("vid-icon-play");
  const vidSpeedBtn = document.getElementById("vid-speed-btn");
  const vidScrub = document.getElementById("vid-scrub");
  const vidTime = document.getElementById("vid-time");

  function syncPlayState() {
    if (!video) return;
    const paused = video.paused;
    if (vidToggleLabel) vidToggleLabel.textContent = paused ? "Play" : "Pause";
    if (vidIconPause) vidIconPause.hidden = paused;
    if (vidIconPlay) vidIconPlay.hidden = !paused;
    if (vidToggleBtn) vidToggleBtn.setAttribute("aria-pressed", String(paused));
  }

  function toggleVideo() {
    if (!video) return;
    if (video.paused) {
      video.play().catch(() => {});
    } else {
      video.pause();
    }
    syncPlayState();
  }

  if (video) {
    if (prefersReduced) video.pause();
    video.addEventListener("play", syncPlayState);
    video.addEventListener("pause", syncPlayState);
    video.addEventListener("timeupdate", () => {
      if (!video.duration || !isFinite(video.duration)) return;
      if (vidScrub) vidScrub.value = ((video.currentTime / video.duration) * 100).toFixed(1);
      if (vidTime) vidTime.textContent = `${video.currentTime.toFixed(1)}s`;
    });
    syncPlayState();
  }
  if (vidToggleBtn) vidToggleBtn.addEventListener("click", toggleVideo);
  if (vidSpeedBtn && video) {
    vidSpeedBtn.addEventListener("click", () => {
      const slow = video.playbackRate > 0.75;
      video.playbackRate = slow ? 0.5 : 1.0;
      vidSpeedBtn.setAttribute("aria-pressed", String(slow));
    });
  }
  if (vidScrub && video) {
    vidScrub.addEventListener("input", () => {
      if (!video.duration || !isFinite(video.duration)) return;
      video.currentTime = (Number(vidScrub.value) / 100) * video.duration;
    });
  }

  // Before / After drag comparison scenes (every tab shares matching source frame!)
  const SCENES = {
    cheek: {
      before: "assets/hero_mina_naive.png",
      after: "assets/hero_mina_intent.png",
      src: "assets/hero_mina_src.png",
      srcTime: "6.83 s",
      leftLabel: "Naive FK",
      rightLabel: "intent-retarget",
      title: "Cheek tilt and hand placement",
      desc: "Naive FK pulls the hand across the nose and mouth. intent-retarget tracks head roll toward the raised shoulder, offsets the wrist to jaw height, and lets the open palm cradle the outer cheek.",
      stat: "Head pitch median: -13.65\u00B0 (FlowHMR) to -0.38\u00B0 (fused)",
      split: 50,
    },
    wave: {
      before: "assets/hero_wave_naive.png",
      after: "assets/hero_wave_intent.png",
      src: "assets/hero_wave_src.png",
      srcTime: "5.17 s",
      leftLabel: "Naive FK",
      rightLabel: "intent-retarget",
      title: "Raised palm and finger fan",
      desc: "Solving true symmetric MANO rest phalanx directions keeps thumb, index, middle, ring, and pinky strictly ordered instead of scissoring across stylized chibi hands.",
      stat: "MANO rest calibration: 0.1\u00B0 to 0.2\u00B0 RMS",
      split: 50,
    },
    cross: {
      before: "assets/hero_cross_naive.png",
      after: "assets/hero_cross_intent.png",
      src: "assets/hero_cross_src.png",
      srcTime: "2.62 s",
      leftLabel: "Naive FK",
      rightLabel: "intent-retarget",
      title: "Arm-cross sagittal ordering",
      desc: "Episode-consistent depth ordering commits one wrist cleanly in front of the other across the full crossing hold, preventing mid-gesture pops and elbow flips.",
      stat: "Peak 1-frame 3D step: 82.7 mm to 11.5 mm",
      split: 50,
    },
    hop: {
      before: "assets/hop_before.jpg",
      after: "assets/hop_after.jpg",
      src: "assets/strip/src_046s.jpg",
      srcTime: "0.46 s",
      leftLabel: "Earlier flare (22\u00B0)",
      rightLabel: "Root-only flare",
      title: "High-knee hop skirt clearance",
      desc: "Flaring only root garment chains (12 Hem bones) down to knee height removes the large thigh tear and nested apron notch at the 0.46 s peak (a small gap remains mid-hop around 1.3 s). The root-only render pass also added a soft floor shadow for airborne depth.",
      stat: "Root-only skirt flare: 12 bones, 20.1\u00B0 peak (38\u00B0 cap)",
      split: 50,
    },
  };

  const baFrame = document.getElementById("ba-frame");
  const baBefore = document.getElementById("ba-before");
  const baAfter = document.getElementById("ba-after");
  const baRange = document.getElementById("ba-range");
  const baLeftLabel = document.getElementById("ba-left-label");
  const baRightLabel = document.getElementById("ba-right-label");
  const baSrc = document.getElementById("ba-src");
  const baSrcTime = document.getElementById("ba-src-time");
  const sceneTitle = document.getElementById("scene-title");
  const sceneDesc = document.getElementById("scene-desc");
  const sceneStat = document.getElementById("scene-stat");

  function setSplit(pct) {
    const clamped = Math.max(4, Math.min(96, pct));
    if (baFrame) baFrame.style.setProperty("--split", `${clamped.toFixed(1)}%`);
    if (baRange) baRange.value = String(Math.round(clamped));
  }

  function setScene(key) {
    const s = SCENES[key];
    if (!s) return;
    if (baBefore) baBefore.src = s.before;
    if (baAfter) baAfter.src = s.after;
    if (baLeftLabel) baLeftLabel.textContent = s.leftLabel;
    if (baRightLabel) baRightLabel.textContent = s.rightLabel;
    if (sceneTitle) sceneTitle.textContent = s.title;
    if (sceneDesc) sceneDesc.textContent = s.desc;
    if (sceneStat) sceneStat.textContent = s.stat;
    if (baSrc) baSrc.src = s.src;
    if (baSrcTime) baSrcTime.textContent = s.srcTime;
    setSplit(s.split);
    document.querySelectorAll(".seg-tab").forEach((btn) => {
      const active = btn.dataset.scene === key;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", String(active));
    });
  }

  document.querySelectorAll(".seg-tab").forEach((btn) => {
    btn.addEventListener("click", () => setScene(btn.dataset.scene));
  });

  if (baFrame) {
    let dragging = false;
    const updateFromClientX = (clientX) => {
      const rect = baFrame.getBoundingClientRect();
      if (rect.width <= 0) return;
      setSplit(((clientX - rect.left) / rect.width) * 100);
    };
    baFrame.addEventListener("pointerdown", (e) => {
      dragging = true;
      baFrame.setPointerCapture(e.pointerId);
      updateFromClientX(e.clientX);
    });
    baFrame.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      updateFromClientX(e.clientX);
    });
    baFrame.addEventListener("pointerup", () => { dragging = false; });
    baFrame.addEventListener("pointercancel", () => { dragging = false; });
  }
  if (baRange) {
    baRange.addEventListener("input", () => setSplit(Number(baRange.value)));
  }

  // Adaptive Head & Gaze exact smoothstep formula from intent_mocap/adaptive_head_gaze.py
  function smoothstep01(x) {
    const t = Math.max(0, Math.min(1, x));
    return t * t * (3 - 2 * t);
  }

  const yawSlider = document.getElementById("yaw-slider");
  const sam3dToggle = document.getElementById("sam3d-toggle");
  const yawVal = document.getElementById("yaw-val");
  const dialYawText = document.getElementById("dial-yaw-text");
  const dialRay = document.getElementById("dial-ray");
  const dialDot = document.getElementById("dial-dot");
  const regimeBadge = document.getElementById("regime-badge");
  const gazeRoute = document.getElementById("gaze-route");
  const wMpVal = document.getElementById("w-mp-val");
  const w6dVal = document.getElementById("w-6d-val");
  const wSmVal = document.getElementById("w-sm-val");
  const wMpBar = document.getElementById("w-mp-bar");
  const w6dBar = document.getElementById("w-6d-bar");
  const wSmBar = document.getElementById("w-sm-bar");

  function updateHeadDial() {
    if (!yawSlider) return;
    const rawYaw = Number(yawSlider.value);
    const absYaw = Math.abs(rawYaw);
    const useSam3d = Boolean(sam3dToggle && sam3dToggle.checked);

    const rawMp = 1.0 - smoothstep01((absYaw - 28.0) / 30.0);
    const raw6d = 0.45 + 0.55 * smoothstep01((absYaw - 18.0) / 22.0);
    const rawSm = useSam3d ? (0.20 + 0.85 * smoothstep01((absYaw - 75.0) / 35.0)) : 0.0;
    const total = rawMp + raw6d + rawSm;

    const pMp = total > 0 ? (rawMp / total) * 100 : 0;
    const p6d = total > 0 ? (raw6d / total) * 100 : 0;
    const pSm = total > 0 ? (rawSm / total) * 100 : 0;

    const labelStr = rawYaw > 0 ? `+${rawYaw}\u00B0` : `${rawYaw}\u00B0`;
    if (yawVal) yawVal.textContent = labelStr;
    if (dialYawText) dialYawText.textContent = labelStr;

    const rad = (rawYaw * Math.PI) / 180;
    const r = 82;
    const px = 170 + r * Math.sin(rad);
    const py = 136 - r * Math.cos(rad);
    if (dialRay) {
      dialRay.setAttribute("x2", px.toFixed(1));
      dialRay.setAttribute("y2", py.toFixed(1));
    }
    if (dialDot) {
      dialDot.setAttribute("cx", px.toFixed(1));
      dialDot.setAttribute("cy", py.toFixed(1));
    }

    // Warm brass for Profile (never error terracotta!)
    let regime = "Frontal";
    let regClass = "regime-tag";
    let rayColor = "#1B5E63";
    if (absYaw > 95) {
      regime = "Rear";
      regClass = "regime-tag is-rear";
      rayColor = "#525962";
    } else if (absYaw >= 32) {
      regime = "Profile";
      regClass = "regime-tag is-profile";
      rayColor = "#9A6B26";
    }

    if (dialRay) dialRay.setAttribute("stroke", rayColor);
    if (dialDot) dialDot.setAttribute("fill", rayColor);
    if (regimeBadge) {
      regimeBadge.textContent = regime;
      regimeBadge.className = regClass;
    }
    if (gazeRoute) {
      gazeRoute.textContent =
        rawMp > 0.01
          ? "Gaze: MediaPipe iris + Gaze-LLE"
          : "Gaze: Gaze-LLE scene attention";
    }

    if (wMpVal) wMpVal.textContent = `${Math.round(pMp)}%`;
    if (w6dVal) w6dVal.textContent = `${Math.round(p6d)}%`;
    if (wSmVal) wSmVal.textContent = useSam3d ? `${Math.round(pSm)}%` : "Off";
    if (wMpBar) wMpBar.style.width = `${pMp.toFixed(1)}%`;
    if (w6dBar) w6dBar.style.width = `${p6d.toFixed(1)}%`;
    if (wSmBar) wSmBar.style.width = `${pSm.toFixed(1)}%`;
  }

  if (yawSlider) yawSlider.addEventListener("input", updateHeadDial);
  if (sam3dToggle) sam3dToggle.addEventListener("change", updateHeadDial);
  updateHeadDial();

  // Dedicated Desktop + Mobile SVGs for legible Arm-Crossing chart on every viewport
  function buildCrossingSvg(svg, beforeArr, afterArr, cfg) {
    if (!svg || !beforeArr || !afterArr) return;
    const ns = "http://www.w3.org/2000/svg";
    const mk = (tag, attrs, text) => {
      const el = document.createElementNS(ns, tag);
      Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, String(v)));
      if (text !== undefined) el.textContent = text;
      return el;
    };

    svg.innerHTML = "";
    const { W, H, padL, padR, padT, padB, ticks, fSize, annoSize, strokeW } = cfg;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const yMin = -16;
    const yMax = 30;
    const n = beforeArr.length;

    const xOf = (i) => padL + (i / (n - 1)) * plotW;
    const yOf = (v) => padT + ((yMax - v) / (yMax - yMin)) * plotH;

    [-10, 0, 10, 20, 30].forEach((val) => {
      const y = yOf(val);
      svg.appendChild(
        mk("line", {
          x1: padL,
          y1: y,
          x2: W - padR,
          y2: y,
          stroke: val === 0 ? "#B8BEB7" : "#ECEDE9",
          "stroke-width": val === 0 ? 1.2 : 1,
          "stroke-dasharray": val === 0 ? "4 3" : "",
        })
      );
      svg.appendChild(
        mk("text", { x: padL - 8, y: y + 4, "text-anchor": "end", class: "chart-axis-text", "font-size": fSize }, `${val}`)
      );
    });

    ticks.forEach((idx) => {
      if (idx >= n) return;
      svg.appendChild(
        mk("text", { x: xOf(idx), y: H - padB + 17, "text-anchor": "middle", class: "chart-axis-text", "font-size": fSize }, `f${idx}`)
      );
    });

    svg.appendChild(
      mk("text", { x: padL + plotW / 2, y: H - 5, "text-anchor": "middle", class: "chart-axis-title", "font-size": fSize }, "Crossing episode frame")
    );
    svg.appendChild(
      mk(
        "text",
        {
          x: cfg.yTitleX || 13,
          y: padT + plotH / 2,
          "text-anchor": "middle",
          class: "chart-axis-title",
          "font-size": fSize,
          transform: `rotate(-90 ${cfg.yTitleX || 13} ${padT + plotH / 2})`,
        },
        cfg.yTitle
      )
    );

    const pathOf = (arr) =>
      arr.map((v, i) => `${i === 0 ? "M" : "L"}${xOf(i).toFixed(1)},${yOf(v).toFixed(1)}`).join(" ");

    svg.appendChild(
      mk("path", {
        d: pathOf(beforeArr),
        fill: "none",
        stroke: "#A63D28",
        "stroke-width": strokeW,
        "stroke-linejoin": "round",
        "stroke-linecap": "round",
      })
    );
    svg.appendChild(
      mk("path", {
        d: pathOf(afterArr),
        fill: "none",
        stroke: "#1B5E63",
        "stroke-width": strokeW + 0.3,
        "stroke-linejoin": "round",
        "stroke-linecap": "round",
      })
    );

    // f3 -> f4 cross onset + vertical bracket for f8 -> f9 Z drop
    svg.appendChild(
      mk("circle", { cx: xOf(4), cy: yOf(beforeArr[4]), r: 3.6, fill: "#A63D28", stroke: "#FDFCFB", "stroke-width": 1.3 })
    );
    if (cfg.onsetLabel) {
      svg.appendChild(
        mk("text", { x: xOf(4) - 6, y: yOf(beforeArr[4]) - 9, "text-anchor": "middle", class: "chart-anno", "font-size": annoSize - 0.8, fill: "#8B2F1D" }, cfg.onsetLabel)
      );
    }
    svg.appendChild(
      mk("circle", { cx: xOf(8), cy: yOf(beforeArr[8]), r: 4, fill: "#A63D28", stroke: "#FDFCFB", "stroke-width": 1.5 })
    );
    svg.appendChild(
      mk("circle", { cx: xOf(9), cy: yOf(beforeArr[9]), r: 4, fill: "#A63D28", stroke: "#FDFCFB", "stroke-width": 1.5 })
    );
    if (cfg.dropBracket) {
      const bx = xOf(9) + 7;
      svg.appendChild(mk("path", {
        d: `M${bx - 3},${yOf(beforeArr[8])} L${bx},${yOf(beforeArr[8])} L${bx},${yOf(beforeArr[9])} L${bx - 3},${yOf(beforeArr[9])}`,
        fill: "none", stroke: "#A63D28", "stroke-width": 1.2, opacity: 0.75,
      }));
    }
    svg.appendChild(
      mk("text", { x: cfg.dropX !== undefined ? cfg.dropX : Math.min(W - padR - 4, xOf(8) + 8), y: yOf(beforeArr[8]) - 9, "text-anchor": cfg.dropAnchor, class: "chart-anno", "font-size": annoSize, fill: "#8B2F1D" }, cfg.dropLabel)
    );

    // Peak +5.8 mm Z (f7) dropped cleanly into empty open space
    const peakIdx = afterArr.indexOf(Math.max(...afterArr));
    const px = xOf(cfg.peakTextIdx !== undefined ? cfg.peakTextIdx : peakIdx);
    const py = yOf(afterArr[peakIdx]);
    const labelY = yOf(cfg.peakLabelY !== undefined ? cfg.peakLabelY : -8.5);
    svg.appendChild(
      mk("circle", { cx: xOf(peakIdx), cy: py, r: 4, fill: "#1B5E63", stroke: "#FDFCFB", "stroke-width": 1.5 })
    );
    svg.appendChild(
      mk("line", { x1: xOf(peakIdx), y1: py + 4, x2: xOf(peakIdx), y2: labelY - 12, stroke: "#1B5E63", "stroke-width": 1.1, "stroke-dasharray": "2 2", opacity: 0.75 })
    );
    svg.appendChild(
      mk("text", { x: px, y: labelY, "text-anchor": "middle", class: "chart-anno", "font-size": annoSize, fill: "#1B5E63" }, cfg.peakLabel(afterArr[peakIdx], peakIdx))
    );
  }

  fetch("data/live_telemetry.json")
    .then((r) => (r.ok ? r.json() : null))
    .then((data) => {
      if (!data || !data.crossing_fix) return;
      const b = data.crossing_fix.before_fwd_mm;
      const a = data.crossing_fix.after_fwd_mm;
      buildCrossingSvg(document.getElementById("crossing-svg"), b, a, {
        W: 680, H: 232, padL: 52, padR: 22, padT: 26, padB: 44,
        ticks: [0, 4, 8, 12, 16, 20, 23],
        fSize: 11.8, annoSize: 11.8, strokeW: 2.5,
        yTitle: "Z-depth offset (mm)",
        onsetLabel: "onset +23.2 mm",
        dropBracket: true,
        dropAnchor: "start",
        dropLabel: "f8 to f9: -23.7 mm Z",
        peakLabel: (v, i) => `Peak +${v.toFixed(1)} mm Z (f${i})`,
      });
      buildCrossingSvg(document.getElementById("crossing-svg-mobile"), b, a, {
        W: 360, H: 228, padL: 52, padR: 12, padT: 26, padB: 44,
        ticks: [0, 8, 16, 23],
        fSize: 11.2, annoSize: 10.6, strokeW: 2.6,
        yTitle: "Z offset (mm)",
        yTitleX: 11,
        onsetLabel: "+23.2",
        dropBracket: true,
        dropAnchor: "start",
        dropLabel: "f8-f9: -23.7",
        peakTextIdx: 5.5,
        peakLabelY: -10.5,
        peakLabel: (v, i) => `+${v.toFixed(1)} (f${i})`,
      });
    })
    .catch(() => {});

  // Quick Start snippets (real verified CLI commands + editable install line!)
  const SNIPPETS = {
    full: {
      bash: `git clone https://github.com/leacvikas0/intent-mocap.git
git clone https://github.com/leacvikas0/intent-retarget.git
python -m pip install -e "./intent-mocap[face]" "./intent-retarget[preview]"
mkdir -p runs/out

# 1. GPU body, hands & 6DRepNet (optional Modal)
#    Or supply your own SMPL-H / MANO NPZ files
MODAL_PROFILE=my-profile python intent-mocap/intent_mocap/flowhmr_modal.py \\
  --video clip.mp4 --output-dir runs/out
MODAL_PROFILE=my-profile modal run intent-mocap/intent_mocap/wilor_modal.py \\
  --video clip.mp4 --bbox-npz runs/out/bbox.npz --output runs/out/wilor_hands.npz
MODAL_PROFILE=my-profile modal run intent-mocap/intent_mocap/head_gaze_experts_modal.py \\
  --video clip.mp4 --bbox-npz runs/out/bbox.npz --output-dir runs/out

# 2. CPU head pose, 52 ARKit blendshapes & fuse
python -m intent_mocap capture-head --video clip.mp4 \\
  --output runs/out/mp_head.npz \\
  --expressions-out runs/out/face_expressions.npz --overwrite
python -m intent_mocap fuse-head --mediapipe runs/out/mp_head.npz \\
  --repnet runs/out/repnet_head.npz --output runs/out/head_pose.npz

# 3. Export target rig rest mesh (Blender 5.2+)
blender --background --factory-startup \\
  --python blender/export_canonical_npz.py -- \\
  --input character.glb --rest-only --include-mesh \\
  --output runs/out/rig_rest.npz

# 4. Solve intent retargeting & bake GLB
python -m intent_retarget retarget --solver unified \\
  --flowhmr runs/out/flowhmr_latest.npz --rig-npz runs/out/rig_rest.npz \\
  --wilor-hands runs/out/wilor_hands.npz --head-pose runs/out/head_pose.npz \\
  --face-expressions runs/out/face_expressions.npz \\
  --gaze-intent --auto-face-contacts --auto-skirt-clearance \\
  --fps 24 --output runs/out/retargeted.npz --overwrite
blender --background --factory-startup --python blender/bake_motion.py -- \\
  --rig character.glb --npz runs/out/retargeted.npz \\
  --output-glb runs/out/animated.glb`,
      ps: `git clone https://github.com/leacvikas0/intent-mocap.git
git clone https://github.com/leacvikas0/intent-retarget.git
python -m pip install -e ".\\intent-mocap[face]" ".\\intent-retarget[preview]"
New-Item -ItemType Directory -Force runs\\out | Out-Null

# 1. GPU body, hands & 6DRepNet (optional Modal)
#    Or supply your own SMPL-H / MANO NPZ files
$env:MODAL_PROFILE = "my-profile"
python intent-mocap\\intent_mocap\\flowhmr_modal.py \`
  --video clip.mp4 --output-dir runs\\out
modal run intent-mocap\\intent_mocap\\wilor_modal.py \`
  --video clip.mp4 --bbox-npz runs\\out\\bbox.npz --output runs\\out\\wilor_hands.npz
modal run intent-mocap\\intent_mocap\\head_gaze_experts_modal.py \`
  --video clip.mp4 --bbox-npz runs\\out\\bbox.npz --output-dir runs\\out

# 2. CPU head pose, 52 ARKit blendshapes & fuse
python -m intent_mocap capture-head --video clip.mp4 \`
  --output runs\\out\\mp_head.npz \`
  --expressions-out runs\\out\\face_expressions.npz --overwrite
python -m intent_mocap fuse-head --mediapipe runs\\out\\mp_head.npz \`
  --repnet runs\\out\\repnet_head.npz --output runs\\out\\head_pose.npz

# 3. Export target rig rest mesh (Blender 5.2+)
blender --background --factory-startup \`
  --python blender/export_canonical_npz.py -- \`
  --input character.glb --rest-only --include-mesh \`
  --output runs\\out\\rig_rest.npz

# 4. Solve intent retargeting & bake GLB
python -m intent_retarget retarget --solver unified \`
  --flowhmr runs\\out\\flowhmr_latest.npz --rig-npz runs\\out\\rig_rest.npz \`
  --wilor-hands runs\\out\\wilor_hands.npz --head-pose runs\\out\\head_pose.npz \`
  --face-expressions runs\\out\\face_expressions.npz \`
  --gaze-intent --auto-face-contacts --auto-skirt-clearance \`
  --fps 24 --output runs\\out\\retargeted.npz --overwrite
blender --background --factory-startup --python blender/bake_motion.py -- \`
  --rig character.glb --npz runs\\out\\retargeted.npz \`
  --output-glb runs\\out\\animated.glb`,
    },
    mocap: {
      bash: `git clone https://github.com/leacvikas0/intent-mocap.git
cd intent-mocap
python -m pip install -e ".[face]"

# Synthetic sanity check (< 1 s CPU)
python -m intent_mocap demo-synthetic --output-dir runs/demo_bundle

# Real video head, blendshapes, gaze & semantic beats
python -m intent_mocap capture-head \\
  --video clip.mp4 \\
  --output runs/clip/head_pose.npz \\
  --expressions-out runs/clip/face_expressions.npz \\
  --overwrite

python -m intent_mocap extract-intent \\
  --head-pose runs/clip/head_pose.npz \\
  --face-expressions runs/clip/face_expressions.npz \\
  --wilor-hands runs/clip/wilor_hands.npz \\
  --output runs/clip/intent_beats.json

python -m intent_mocap validate runs/clip`,
      ps: `git clone https://github.com/leacvikas0/intent-mocap.git
Set-Location intent-mocap
python -m pip install -e ".[face]"

# Synthetic sanity check (< 1 s CPU)
python -m intent_mocap demo-synthetic --output-dir runs\\demo_bundle

# Real video head, blendshapes, gaze & semantic beats
python -m intent_mocap capture-head \`
  --video clip.mp4 \`
  --output runs\\clip\\head_pose.npz \`
  --expressions-out runs\\clip\\face_expressions.npz \`
  --overwrite

python -m intent_mocap extract-intent \`
  --head-pose runs\\clip\\head_pose.npz \`
  --face-expressions runs\\clip\\face_expressions.npz \`
  --wilor-hands runs\\clip\\wilor_hands.npz \`
  --output runs\\clip\\intent_beats.json

python -m intent_mocap validate runs\\clip`,
    },
    retarget: {
      bash: `git clone https://github.com/leacvikas0/intent-retarget.git
cd intent-retarget
python -m pip install -e ".[preview]"

# CPU-only synthetic demo (intent + walk + climb + chirality)
python -m intent_retarget demo --output runs/demo --overwrite

# Standalone unified retarget onto any rig rest NPZ
python -m intent_retarget retarget --solver unified \\
  --flowhmr bundle/flowhmr_latest.npz \\
  --rig-npz rig_rest.npz \\
  --head-pose bundle/head_pose.npz \\
  --face-expressions bundle/face_expressions.npz \\
  --gaze-intent --auto-face-contacts --auto-skirt-clearance \\
  --fps 24 --output runs/out/retargeted.npz --overwrite`,
      ps: `git clone https://github.com/leacvikas0/intent-retarget.git
Set-Location intent-retarget
python -m pip install -e ".[preview]"

# CPU-only synthetic demo (intent + walk + climb + chirality)
python -m intent_retarget demo --output runs\\demo --overwrite

# Standalone unified retarget onto any rig rest NPZ
python -m intent_retarget retarget --solver unified \`
  --flowhmr bundle\\flowhmr_latest.npz \`
  --rig-npz rig_rest.npz \`
  --head-pose bundle\\head_pose.npz \`
  --face-expressions bundle\\face_expressions.npz \`
  --gaze-intent --auto-face-contacts --auto-skirt-clearance \`
  --fps 24 --output runs\\out\\retargeted.npz --overwrite`,
    },
  };

  let activeCodeTab = "full";
  let activeShell = "bash";
  const codeBody = document.getElementById("code-body");
  const copyBtn = document.getElementById("copy-btn");

  function escHtml(s) {
    return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  function highlightShell(raw) {
    // Single-pass tokenizer so HTML attributes are never re-matched
    return raw.split("\n").map((line) => {
      if (line.trimStart().startsWith("#")) {
        return `<span class="tok-com">${escHtml(line)}</span>`;
      }
      const tokenRe = /("(?:\\.|[^"])*"|(?:^|\s)--?[a-zA-Z0-9-]+(?=\s|$)|^\s*(?:git|python|blender|mkdir|cd|Set-Location|New-Item|modal)\b)/g;
      let out = "";
      let last = 0;
      let m;
      while ((m = tokenRe.exec(line)) !== null) {
        out += escHtml(line.slice(last, m.index));
        const tok = m[0];
        if (tok.startsWith('"')) {
          out += `<span class="tok-str">${escHtml(tok)}</span>`;
        } else if (tok.trimStart().startsWith("-")) {
          const lead = tok.slice(0, tok.length - tok.trimStart().length);
          out += `${lead}<span class="tok-flag">${escHtml(tok.trimStart())}</span>`;
        } else {
          const lead = tok.slice(0, tok.length - tok.trimStart().length);
          out += `${lead}<span class="tok-cmd">${escHtml(tok.trimStart())}</span>`;
        }
        last = tokenRe.lastIndex;
      }
      out += escHtml(line.slice(last));
      return out;
    }).join("\n");
  }

  function renderCode() {
    if (!codeBody) return;
    codeBody.innerHTML = highlightShell(SNIPPETS[activeCodeTab][activeShell]);
    document.querySelectorAll(".code-tab").forEach((btn) => {
      const active = btn.dataset.codeTab === activeCodeTab;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", String(active));
    });
    document.querySelectorAll(".shell-btn").forEach((btn) => {
      const active = btn.dataset.shell === activeShell;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
    });
  }

  document.querySelectorAll(".code-tab").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeCodeTab = btn.dataset.codeTab;
      renderCode();
    });
  });
  document.querySelectorAll(".shell-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeShell = btn.dataset.shell;
      renderCode();
    });
  });
  document.querySelectorAll("[data-jump-tab]").forEach((link) => {
    link.addEventListener("click", () => {
      activeCodeTab = link.dataset.jumpTab;
      renderCode();
    });
  });
  if (copyBtn) {
    copyBtn.addEventListener("click", () => {
      const text = SNIPPETS[activeCodeTab][activeShell];
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(() => {
          copyBtn.textContent = "Copied";
          setTimeout(() => { copyBtn.textContent = "Copy"; }, 1400);
        }).catch(() => {});
      }
    });
  }
  renderCode();
})();
