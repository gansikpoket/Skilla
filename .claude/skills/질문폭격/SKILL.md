---
name: 질문폭격
description: 아이디어·계획·결정을 집요한 질문으로 다듬는 인터뷰. 원본은 mattpocock/skills의 grill-me.
disable-model-invocation: true
---

Call the Skill tool with "grilling", and follow it with these personal overrides. Where they conflict with "grilling", these win.

1. **Language**: Ask every question, recommendation, and summary in Korean. Technical terms may keep the English in parentheses.
2. **Round size**: Ask at most 3 questions per round. If the frontier has more, ask the 3 most fundamental ones (those that unblock the most other decisions) first and keep the rest for later rounds.
3. **Subject**: Any topic: software, business, writing, life decisions. Do not assume the idea is about code.
4. **Intensity**: Be relentless. Never accept a vague answer ("적당히", "알아서", "나중에"): ask again until it is concrete, or until the user explicitly says "모르겠다" (then record it as an open item). Point out contradictions with earlier answers immediately.
5. **Ending**: When the frontier is empty and the user confirms shared understanding, print a "결정 사항 요약" in chat:
   - 결정: each decision, one line each
   - 이유: the key reason behind each
   - 미결 사항: anything answered "모르겠다" or deferred, with a suggested next step (e.g. prototype it)

   Do not write any file unless the user asks.
