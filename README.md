# Duct Tape (working name), v1.0

A personal project: a short chat that asks eight questions about how your team works, then shows how ready it looks for AI and where the risks are.

**Try it:** https://akmcgill.github.io/duct-tape-ui/04-chatbot-prototype.html (about 3 minutes, no sign-up)

This is a frozen prototype, shared for feedback. It isn't a launched product.

## How it works
- Pick a role, type an industry, then choose one of three descriptions for each question. They score 1, 3 or 5.
- Scores roll up into three areas: operational core (40%), human and adoption (35%), governance and data (25%).
- Four risks turn the overall result red on their own, so a good average can't hide a serious problem.
- The chat is scripted. There is no AI model behind this version.

## Your answers
They stay in your browser tab and disappear when you refresh. Nothing is saved or sent. GitHub hosts the page and Google supplies the fonts, so both see an ordinary web visit.

## What's here
- `04-chatbot-prototype.html`: the chat
- `index.html` and `01` to `03`: three landing page directions
- `scoring/scoring.js`: the scoring step from a separate working build (Botpress for the chat, n8n for scoring, Notion for results). That build was never published, and its n8n workspace is now offline.

## What I learned
- **Keep the math in code.** When the AI calculated scores, it got them wrong. Moving scoring into one piece of code fixed that.
- **Averages hide risk.** One person holding all the knowledge can disappear inside a healthy score, so some answers override it.
- **The joins break first.** The chat tool sent the same scores in three different formats in one session.
- **People volunteer their workarounds.** In early interviews, those stories told me more than anything else. I want a later version to build on that.

## Known limits
- Fixed questions, with canned replies to anything off script
- Reactions vary only a little by role, and industry doesn't change the questions
- One person's view, not a validated benchmark
- Email and booking aren't connected

Karina McGill, 2026. Shared for viewing and feedback; no license is granted for reuse.
