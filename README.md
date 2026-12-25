<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/hero-dark.svg">
  <img src="assets/hero-light.svg" width="100%" alt="Hoàng Quang Đạt, AI engineer in training. An agent answers three questions about my work and cites the report behind each answer.">
</picture>

I'm a student learning to build LLM agents. Most of my time goes into retrieval, getting a model to say no when it should, and testing whether a change actually helped. I also write the apps around the agents, usually in Flutter, Spring Boot or FastAPI.

## Things I've built

**[LoRA SFT on a 0.6B model](https://github.com/QDat18/K5-L3A-Track3-Day21-HoangQuangDat-2A202603808-LoRASFT)**<br>
I fine-tuned Qwen3-0.6B to call tools, on a laptop with 6 GB of GPU memory. With the best prompt I could write, it solved 27% of the tasks three times out of three. After tuning it was 97%, and each solved task used 3.8 times fewer tokens. [Report](https://github.com/QDat18/K5-L3A-Track3-Day21-HoangQuangDat-2A202603808-LoRASFT/blob/HEAD/submission/REPORT.md)

**[Agent knowledge base](https://github.com/QDat18/K5-L3B-Track3-Day17-HoangQuangDat-2A202603808-GraphRagAndKnowledgeGraphs)**<br>
I gave one model the same 110 pages in six different ways, from plain RAG to a knowledge graph. Plain RAG, split by headings, got 96% on 25 questions. The expensive options didn't clearly beat it, so I'd start with plain RAG. [Report](https://github.com/QDat18/K5-L3B-Track3-Day17-HoangQuangDat-2A202603808-GraphRagAndKnowledgeGraphs/blob/HEAD/REPORT.md)

**[Vietnamese voice agent](https://github.com/QDat18/K5-L3A-Track3-Day26-HoangQuangDat-2A202603808-VoiceAgent)**<br>
It takes questions from students and answers them out loud, using a knowledge base. In my test it got 10 of 12 right and turned down all 4 questions it had no business answering. A reply takes about 2.9 seconds. [Evaluation](https://github.com/QDat18/K5-L3A-Track3-Day26-HoangQuangDat-2A202603808-VoiceAgent/blob/HEAD/docs/EVALUATION.md)

**[SplitDebt](https://github.com/QDat18/SplitDebt)**<br>
An app for splitting group expenses that I built with a team, in Flutter and Spring Boot. The chat bot tries fixed rules first and only asks a model when none of them match. Nothing the model suggests is saved until someone confirms it.

The first three are coursework from the AI20K program and use its starter code.

## Latest pushes

<!-- latest -->
- [Capstone agent product](https://github.com/QDat18/K5-L3A-Track3-Day28-HoangQuangDat-2A202603808-Capstone-Product), 2026-12-15
- [SplitDebt](https://github.com/QDat18/SplitDebt), 2026-12-15
- [Vietnamese voice agent](https://github.com/QDat18/K5-L3A-Track3-Day26-HoangQuangDat-2A202603808-VoiceAgent), 2026-12-12
- [MCP and AI gateway](https://github.com/QDat18/K5-L3A-Track3-Day24-HoangQuangDat-2A202603808-MCP-A2A-AI-Gateway), 2026-12-10
- [Self-improving agent](https://github.com/QDat18/K5-L3A-Track3-Day23-HoangQuangDat-2A202603808-Self-Improving-Agents), 2026-12-09
<!-- /latest -->

## Play a round

Ô ăn quan is a Vietnamese folk game, usually played on the ground with pebbles. I made a version you can play in the browser against a kid named Tí. On the Self-taught level he uses a tiny neural network that learned by playing 200,160 games against itself. It's about even with my hand-written hard bot. Going first helps a lot, so let him start if you want a real fight.

<a href="https://qdat18.github.io/QDat18/game/">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/game-dark.svg">
    <img src="assets/game-light.svg" width="100%" alt="Ô ăn quan, a Vietnamese folk game. Two village children replay a recorded game between bots. Click to play.">
  </picture>
</a>
