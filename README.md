<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/hero-dark.svg">
  <img src="assets/hero-light.svg" width="100%" alt="Hoàng Quang Đạt, AI engineer in training. An agent answers three questions about my work and cites the README behind each answer.">
</picture>

I'm a student learning to build LLM agents. Most of my time goes into retrieval, getting a model to say no when it should, and testing whether a change actually helped. I've also done computer vision, and I write the apps around the models, usually in FastAPI, Spring Boot or Next.js.

## Things I've built

**MediBrief**<br>
A team project from the AI20K Build Phase program, where I was tech lead. It reads a diabetes patient's record before a follow-up visit and writes a short summary for the doctor. Every sentence links to its source, and safety warnings come from fixed clinical rules, not from the AI. I built the agent and ran the system in production. On 40 simulated cases it covered 96.7% of the required facts, and 2 doctors and 8 medical and pharmacy students tried it. [Demo](https://c5-app-t111.duckdns.org) (simulated data, needs an account)

**[Real-time deepfake detection](https://github.com/QDat18/realtime-deepfake-detection)**<br>
My research project at university. It watches a video call and flags faces that look manipulated, at 25 to 30 frames per second. It won first prize in my faculty and second prize across the university.

**[Face recognition for attendance](https://github.com/QDat18/face-recognition-attendance)**<br>
A class team project that checks people in by camera. I trained MobileNetV2 and ResNet-50 with ArcFace loss, then moved the models to ONNX Runtime so they run on a normal CPU. It can recognize several faces at once.

**[Study assistant](https://github.com/QDat18/ai-exam-platform)**<br>
Part of an online exam site I wrote for students at my university. Upload a PDF or Word file and it cleans up the text, then uses Llama 3.3 on Groq to summarize it and answer questions about it. [Demo](https://hvnh-exam.vercel.app/login) (needs an account)

## Latest pushes

<!-- latest -->
- [Face recognition for attendance](https://github.com/QDat18/face-recognition-attendance), 2026-12-25
- [Capstone agent product](https://github.com/QDat18/K5-L3A-Track3-Day28-HoangQuangDat-2A202603808-Capstone-Product), 2026-12-15
- [SplitDebt](https://github.com/QDat18/SplitDebt), 2026-12-15
- [Vietnamese voice agent](https://github.com/QDat18/K5-L3A-Track3-Day26-HoangQuangDat-2A202603808-VoiceAgent), 2026-12-12
- [MCP and AI gateway](https://github.com/QDat18/K5-L3A-Track3-Day24-HoangQuangDat-2A202603808-MCP-A2A-AI-Gateway), 2026-12-10
<!-- /latest -->

## Play a round

Ô ăn quan is a Vietnamese folk game, usually played on the ground with pebbles. I made a version you can play in the browser against a kid named Tí. On the Self-taught level he uses a tiny neural network that learned by playing 200,160 games against itself. It's about even with my hand-written hard bot. Going first helps a lot, so let him start if you want a real fight.

<a href="https://qdat18.github.io/QDat18/game/">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/game-dark.svg">
    <img src="assets/game-light.svg" width="100%" alt="Ô ăn quan, a Vietnamese folk game. Two village children replay a recorded game between bots. Click to play.">
  </picture>
</a>

Two more games are in 3D, and Tí thinks differently in each.

<table>
  <tr>
    <td width="50%"><a href="https://qdat18.github.io/QDat18/game/ca-ro/"><img src="assets/play-caro.png" width="100%" alt="Five in a row in 3D. Tí sits behind a board of red X and green O pieces. Click to play."></a></td>
    <td width="50%"><a href="https://qdat18.github.io/QDat18/game/oan-tu-ti/"><img src="assets/play-rps.png" width="100%" alt="Rock paper scissors in 3D. Tí plays scissors against an open hand. Click to play."></a></td>
  </tr>
  <tr>
    <td valign="top"><b><a href="https://qdat18.github.io/QDat18/game/ca-ro/">Five in a row</a></b><br>A small network that learned from 11,520 games against itself, plus a few tactics I wrote in. Together they won 42 of 60 games against my hard bot and lost 7. The network alone won 3.</td>
    <td valign="top"><b><a href="https://qdat18.github.io/QDat18/game/oan-tu-ti/">Rock paper scissors</a></b><br>Tí starts out knowing nothing and learns your habits while you play. After each round you can see what it expected. Play truly at random and it has no edge.</td>
  </tr>
</table>
