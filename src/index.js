<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>TalkApocalypse – Companion App</title>
  <style>
    :root {
      --bg: #ffde03;
      --card: #ffffff;
      --ink: #111111;
      --accent: #ff2a5f;
      --accent-2: #00d2ff;
      --ok: #00c853;
    }

    * { box-sizing: border-box; }

    body {
      margin: 0;
      padding: 16px;
      font-family: "Trebuchet MS", "Arial Black", sans-serif;
      background:
        radial-gradient(circle at 20px 20px, rgba(0, 0, 0, 0.08) 2px, transparent 0) 0 0 / 28px 28px,
        var(--bg);
      color: var(--ink);
      display: flex;
      justify-content: center;
      min-height: 100vh;
    }

    .app {
      width: 100%;
      max-width: 960px;
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .brand-banner {
      background: #000000;
      border: 4px solid var(--ink);
      box-shadow: 6px 6px 0 var(--ink);
      padding: 10px 16px;
      display: grid;
      grid-template-columns: 76px 1fr 76px;
      align-items: center;
      gap: 12px;
    }

    .header-judge {
      width: 68px;
      height: 68px;
      object-fit: cover;
      object-position: top center;
      justify-self: center;
      border-radius: 999px;
      border: 2px solid rgba(255, 255, 255, 0.25);
      opacity: 0.65;
      transform: scale(0.94);
      transition: transform 0.15s ease, opacity 0.15s ease, box-shadow 0.15s ease;
    }

    /* Face inward toward the center logo */
    .header-judge.judge-left {
      transform: scaleX(-1) scale(0.94);
    }

    .header-judge.judge-right {
      transform: scale(0.94);
    }

    .header-judge.active {
      opacity: 1;
      border-color: var(--bg);
      box-shadow: 0 0 0 2px var(--bg);
    }

    .header-judge.judge-left.active {
      transform: scaleX(-1) scale(1.05);
    }

    .header-judge.judge-right.active {
      transform: scale(1.05);
    }

    .brand-logo-wrap {
      display: flex;
      align-items: center;
      justify-content: center;
      min-width: 0;
    }

    .brand-logo {
      display: block;
      max-height: 84px;
      width: auto;
      max-width: 100%;
      object-fit: contain;
    }

    @media (max-width: 600px) {
      .brand-banner {
        grid-template-columns: 52px 1fr 52px;
        padding: 8px 10px;
        gap: 8px;
      }

      .header-judge {
        width: 48px;
        height: 48px;
      }

      .brand-logo {
        max-height: 60px;
      }
    }

    .panel {
      background: var(--card);
      border: 4px solid var(--ink);
      box-shadow: 6px 6px 0 var(--ink);
      padding: 16px;
    }

    .controls-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
      gap: 12px;
      margin-bottom: 12px;
    }

    label {
      display: flex;
      flex-direction: column;
      gap: 6px;
      font-size: 13px;
      font-weight: 800;
      text-transform: uppercase;
    }

    select, input, textarea {
      width: 100%;
      border: 3px solid var(--ink);
      background: #fff;
      color: var(--ink);
      padding: 9px 11px;
      font-family: inherit;
      font-size: 15px;
    }

    textarea {
      min-height: 92px;
      resize: vertical;
    }

    .debate-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
      gap: 16px;
    }

    .team-card {
      border: 4px solid var(--ink);
      box-shadow: 6px 6px 0 var(--ink);
      padding: 14px;
      background: var(--card);
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .team-for { border-top: 12px solid var(--accent-2); }
    .team-against { border-top: 12px solid var(--accent); }

    .team-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      flex-wrap: wrap;
    }

    .team-title {
      font-size: 20px;
      font-weight: 900;
      text-transform: uppercase;
      margin: 0;
    }

    .round-block {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }

    .round-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      flex-wrap: wrap;
      font-size: 13px;
      font-weight: 800;
      text-transform: uppercase;
    }

    .input-with-mic {
      display: flex;
      gap: 8px;
      align-items: stretch;
    }

    .input-with-mic textarea {
      flex: 1;
    }

    .mic-btn {
      min-width: 92px;
      display: flex;
      align-items: center;
      justify-content: center;
      text-align: center;
      padding: 8px 10px;
      font-size: 13px;
    }

    .mic-btn.recording {
      background: var(--accent);
      color: #fff;
    }

    .timer-btn {
      padding: 5px 10px;
      font-size: 13px;
      background: var(--bg);
    }

    .timer-btn.running {
      background: var(--ok);
      color: #fff;
    }

    .timer-btn.done {
      background: var(--accent);
      color: #fff;
    }

    .action-bar {
      display: flex;
      flex-wrap: wrap;
      gap: 12px;
      align-items: center;
    }

    button {
      border: 3px solid var(--ink);
      box-shadow: 4px 4px 0 var(--ink);
      background: var(--accent-2);
      color: var(--ink);
      font-family: inherit;
      font-size: 15px;
      font-weight: 900;
      text-transform: uppercase;
      padding: 11px 16px;
      cursor: pointer;
    }

    button.primary { background: var(--accent); color: #fff; }
    button.ok { background: var(--ok); color: #fff; }
    button.secondary { background: #fff; }
    button:active { transform: translate(2px, 2px); box-shadow: 2px 2px 0 var(--ink); }
    button:disabled { opacity: 0.6; cursor: not-allowed; }

    .badge {
      display: inline-block;
      border: 2px solid var(--ink);
      background: var(--bg);
      padding: 4px 10px;
      font-size: 12px;
      font-weight: 900;
      text-transform: uppercase;
    }

    .badge.live { background: var(--ok); color: #
