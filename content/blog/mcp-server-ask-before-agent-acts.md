---
title: How to make an MCP server ask before an agent acts
description: The approval step I built into ClipHub's MCP server, why the model should not answer for the user, and the clients where it is still weaker than I want.
date: 2026-12-23
draft: true
---

This week Google DeepMind [published a security agent](https://deepmind.google/blog/bringing-real-time-security-oversight-to-ai-agents/) that checks what another agent is about to do before it does it. Each action ends in one of three verdicts: allow, ask or deny. Most of those decisions are made in ordinary code, and a model is called only for specific checks.

I care most about "ask". It is the verdict I had to build for ClipHub, my Windows app that turns a Counter-Strike 2 demo into an edited video. Its MCP server lets Claude or ChatGPT run the app from a chat, and some of what it can do takes over your PC for minutes or deletes files for good.

I built that server to speed up my own work, and I wanted the process to stay as deterministic as possible. ClipHub has a lot of tools for making videos. Left alone, a model just starts making them. Sometimes the result is not quite what you wanted, and you have lost the time it took.

So I prefer that the person says what they want first: a long video or a Short, and what it should have. At the very least, they should confirm before it starts.

## Decide which actions deserve a question

If every call asks, people stop reading the questions. So reading is free. ClipHub asks in three cases:

- It is about to launch the game.
- It is about to render for minutes.
- The change cannot be undone, such as deleting a video or merging two teams.

The list lives in the server, next to each tool. The model does not judge whether something is risky, so a persuasive prompt cannot talk it out of asking.

## Ask the person, not the model

The easy version is a `confirm: true` argument on the tool. It looks like a safeguard, but the model fills in the arguments. It can send `true` on the first try.

MCP has a better way, called elicitation. The server returns a question, the client shows it to the person, and the answer comes back to the server. If the answer is anything other than "accept", nothing starts:

```go
if answer.Action != "accept" {
	return approval{}, errApprovalDeclined
}
```

## Tie the answer to one exact request

An approval for one video must not work for another. ClipHub signs the tool, the job and the full request with a key that exists only while the server is running:

```go
mac := hmac.New(sha256.New, a.key)
for _, part := range [][]byte{[]byte(spec.Tool), []byte(spec.JobID), body} {
	mac.Write(part)
	mac.Write([]byte{0})
}
```

If the agent changes the request after you say yes, the signature no longer matches and the server asks again.

## Write a question someone can answer

"Allow this tool?" tells you nothing. The question names the player, the map, the rounds and the options, or the files that will go and the space they free.

Some of that text comes from strangers. Players choose their own names, and a name can be written to look like part of the question. Before a name reaches the approval text, the server removes control characters and quote marks and cuts it at 64 characters.

## Where it is still weak

Not every client supports elicitation. For those, the server hands out a code that works once and expires after 10 minutes, and the tool description tells the model to ask the user before sending it back. The model cannot invent a code, but it can use the one it was given without asking anyone. In those clients, the last step still depends on the model behaving.

## Where I draw the line

I would give the agent a lot of freedom with most actions. Starting a render, making the cuts and producing the video are mechanical work, and none of it needs a human decision. What I want to keep is the decision before that: which video, how long and with what in it.

ClipHub can work that way. By default it asks before each render. Once you trust the process, you can turn on a switch that lets renders start without asking, and there is a separate one for deleting videos and captures. Both are off at first, and no tool can change them. Only the person can, inside the app.

The code is public: [approval.go](https://github.com/rechedev9/cliphub/blob/main/cmd/zv-mcp/approval.go) has the whole approval step, and the [server docs](https://github.com/rechedev9/cliphub/blob/main/docs/studio-mcp.md#approval) list every tool that asks.
