(() => {
  "use strict";

  // Hero video controls
  const video = document.getElementById("hero-video");
  const vidToggle = document.getElementById("vid-toggle");
  const vidSlow = document.getElementById("vid-slow");
  const vidScrub = document.getElementById("vid-scrub");
  const vidTime = document.getElementById("vid-time");

  function syncVid() {
    if (!video || !vidToggle) return;
    vidToggle.textContent = video.paused ? "Play" : "Pause";
    vidToggle.setAttribute("aria-pressed", String(video.paused));
  }

  if (video) {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) video.pause();
    video.addEventListener("play", syncVid);
    video.addEventListener("pause", syncVid);
    video.addEventListener("timeupdate", () => {
      if (!video.duration || !isFinite(video.duration)) return;
      if (vidScrub) vidScrub.value = ((video.currentTime / video.duration) * 100).toFixed(1);
      if (vidTime) vidTime.textContent = `${video.currentTime.toFixed(1)}s`;
    });
    syncVid();
  }
  if (vidToggle && video) {
    vidToggle.addEventListener("click", () => {
      if (video.paused) video.play().catch(() => {});
      else video.pause();
    });
  }
  if (vidSlow && video) {
    vidSlow.addEventListener("click", () => {
      const slow = video.playbackRate > 0.75;
      video.playbackRate = slow ? 0.5 : 1.0;
      vidSlow.setAttribute("aria-pressed", String(slow));
    });
  }
  if (vidScrub && video) {
    vidScrub.addEventListener("input", () => {
      if (!video.duration || !isFinite(video.duration)) return;
      video.currentTime = (Number(vidScrub.value) / 100) * video.duration;
    });
  }

  // Step 1: Simple interactive yaw slider lighting up the active Teal Elf card
  function smoothstep01(x) {
    const t = Math.max(0, Math.min(1, x));
    return t * t * (3 - 2 * t);
  }

  const yawSlider = document.getElementById("yaw-slider");
  const yawReadout = document.getElementById("yaw-readout");
  const cFront = document.getElementById("card-front");
  const cSide = document.getElementById("card-side");
  const cBack = document.getElementById("card-back");

  function updateYaw() {
    if (!yawSlider) return;
    const raw = Number(yawSlider.value);
    const abs = Math.abs(raw);

    const wMp = 1.0 - smoothstep01((abs - 28) / 30);
    const w6d = 0.45 + 0.55 * smoothstep01((abs - 18) / 22);
    const wSm = 0.20 + 0.85 * smoothstep01((abs - 75) / 35);
    const tot = wMp + w6d + wSm;

    const pMp = Math.round((wMp / tot) * 100);
    const p6d = Math.round((w6d / tot) * 100);
    const pSm = Math.max(0, 100 - pMp - p6d);

    cFront && cFront.classList.toggle("is-active", abs < 32);
    cSide && cSide.classList.toggle("is-active", abs >= 32 && abs <= 95);
    cBack && cBack.classList.toggle("is-active", abs > 95);

    const parts = [];
    if (pMp > 0) parts.push(`MediaPipe ${pMp}%`);
    if (p6d > 0) parts.push(`6DRepNet ${p6d}%`);
    if (pSm > 0) parts.push(`SAM-3D ${pSm}%`);

    const sign = raw > 0 ? `+${raw}` : `${raw}`;
    if (yawReadout) yawReadout.textContent = `${sign}\u00B0 \u00B7 ${parts.join(" / ")}`;
  }

  if (yawSlider) yawSlider.addEventListener("input", updateYaw);
  updateYaw();

  // Step 3: Before / After clearance drag slider on clean Teal Elf v5
  const CMP = {
    f063: {
      before: "assets/elf/elf_cmp_f063_before.jpg",
      after: "assets/elf/elf_cmp_f063_after.jpg",
      src: "assets/elf/elf_cmp_f063_src.jpg",
      note: "Direct FK shoves both arms straight through the chest. intent-retarget keeps both crossed forearms and gloved hands clearly in front.",
    },
    f124: {
      before: "assets/elf/elf_cmp_f124_before.jpg",
      after: "assets/elf/elf_cmp_f124_after.jpg",
      src: "assets/elf/elf_cmp_f124_src.jpg",
      note: "Direct FK buries the left hand under the skirt hem and hides the raised palm behind the bangs. intent-retarget clears both.",
    },
    f011: {
      before: "assets/elf/elf_cmp_f011_before.jpg",
      after: "assets/elf/elf_cmp_f011_after.jpg",
      src: "assets/elf/elf_cmp_f011_src.jpg",
      note: "During the hop, radial waist-hinged skirt clearance (8 bones, zero femur weights) keeps the pleated teal skirt clean with hands outside.",
    },
    f164: {
      before: "assets/elf/elf_cmp_f164_before.jpg",
      after: "assets/elf/elf_cmp_f164_after.jpg",
      src: "assets/elf/elf_cmp_f164_src.jpg",
      note: "Direct FK drives the right sleeve across her nose and eyes. intent-retarget preserves the head tilt and lifts the face cleanly open.",
    },
  };

  const baBox = document.getElementById("ba-box");
  const baBefore = document.getElementById("ba-before");
  const baAfter = document.getElementById("ba-after");
  const cmpSrc = document.getElementById("cmp-src");
  const cmpNote = document.getElementById("cmp-note");

  function setSplit(pct) {
    if (!baBox) return;
    baBox.style.setProperty("--split", `${Math.max(5, Math.min(95, pct)).toFixed(1)}%`);
  }

  document.querySelectorAll(".tab").forEach((btn) => {
    btn.addEventListener("click", () => {
      const k = btn.dataset.cmp;
      const item = CMP[k];
      if (!item) return;
      if (baBefore) baBefore.src = item.before;
      if (baAfter) baAfter.src = item.after;
      if (cmpSrc) cmpSrc.src = item.src;
      if (cmpNote) cmpNote.textContent = item.note;
      setSplit(50);
      document.querySelectorAll(".tab").forEach((t) => {
        const on = t.dataset.cmp === k;
        t.classList.toggle("is-active", on);
        t.setAttribute("aria-selected", String(on));
      });
    });
  });

  if (baBox) {
    let down = false;
    const move = (cx) => {
      const r = baBox.getBoundingClientRect();
      if (r.width > 0) setSplit(((cx - r.left) / r.width) * 100);
    };
    baBox.addEventListener("pointerdown", (e) => {
      down = true;
      baBox.setPointerCapture(e.pointerId);
      move(e.clientX);
    });
    baBox.addEventListener("pointermove", (e) => { if (down) move(e.clientX); });
    baBox.addEventListener("pointerup", () => { down = false; });
    baBox.addEventListener("pointercancel", () => { down = false; });
  }

  // Step 4: 3 tiny copyable commands
  const CMDS = {
    bash: {
      install: `git clone https://github.com/leacvikas0/intent-mocap.git
git clone https://github.com/leacvikas0/intent-retarget.git
python -m pip install -e "./intent-mocap[face]" "./intent-retarget[preview]"`,
      capture: `python -m intent_mocap capture-head \\
  --video clip.mp4 --output runs/mp_head.npz \\
  --expressions-out runs/face.npz --overwrite
python -m intent_mocap fuse-head \\
  --mediapipe runs/mp_head.npz --repnet runs/repnet_head.npz \\
  --output runs/head_pose.npz`,
      retarget: `python -m intent_retarget retarget --solver unified \\
  --flowhmr runs/flowhmr_latest.npz --rig-npz runs/rig_rest.npz \\
  --wilor-hands runs/wilor_hands.npz --head-pose runs/head_pose.npz \\
  --face-expressions runs/face.npz --output runs/out.npz --overwrite
blender -b --factory-startup --python blender/bake_motion.py -- \\
  --rig elf.glb --npz runs/out.npz --output-glb runs/animated.glb`,
    },
    ps: {
      install: `git clone https://github.com/leacvikas0/intent-mocap.git
git clone https://github.com/leacvikas0/intent-retarget.git
python -m pip install -e ".\\intent-mocap[face]" ".\\intent-retarget[preview]"`,
      capture: `python -m intent_mocap capture-head \`
  --video clip.mp4 --output runs\\mp_head.npz \`
  --expressions-out runs\\face.npz --overwrite
python -m intent_mocap fuse-head \`
  --mediapipe runs\\mp_head.npz --repnet runs\\repnet_head.npz \`
  --output runs\\head_pose.npz`,
      retarget: `python -m intent_retarget retarget --solver unified \`
  --flowhmr runs\\flowhmr_latest.npz --rig-npz runs\\rig_rest.npz \`
  --wilor-hands runs\\wilor_hands.npz --head-pose runs\\head_pose.npz \`
  --face-expressions runs\\face.npz --output runs\\out.npz --overwrite
blender -b --factory-startup --python blender/bake_motion.py -- \`
  --rig elf.glb --npz runs\\out.npz --output-glb runs\\animated.glb`,
    },
  };

  let shell = "bash";
  function renderCmds() {
    ["install", "capture", "retarget"].forEach((k) => {
      const el = document.getElementById(`cmd-${k}`);
      if (el) el.textContent = CMDS[shell][k];
    });
    document.querySelectorAll(".shell-btn").forEach((b) => {
      const on = b.dataset.shell === shell;
      b.classList.toggle("is-active", on);
      b.setAttribute("aria-pressed", String(on));
    });
  }
  document.querySelectorAll(".shell-btn").forEach((b) => {
    b.addEventListener("click", () => {
      shell = b.dataset.shell;
      renderCmds();
    });
  });
  document.querySelectorAll(".copy-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const txt = CMDS[shell][btn.dataset.copy] || "";
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(txt).then(() => {
          btn.textContent = "Copied";
          setTimeout(() => { btn.textContent = "Copy"; }, 1200);
        }).catch(() => {});
      }
    });
  });
  renderCmds();
})();
