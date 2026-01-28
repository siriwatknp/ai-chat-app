# AI Chat App

Learning resource for integrating Firebase AI Logic with Vercel AI SDK (`useChat` hook).

## Phases

### Phase 1: Basic Setup & Text Chat

- ~~Vite + React + TypeScript (latest)~~ ✅ Done
- ~~`@ai-sdk/react` — `useChat` hook~~ ✅ Done
- ~~Material UI~~ ✅ Done
- ~~Chat UI with message list + input~~ ✅ Done
- mui-treasury theme + ai-elements

```bash
npx shadcn@latest add https://mui-treasury.com/r/ai-elements.json
npx shadcn@latest add https://www.mui-treasury.com/r/ai-elements.json
```

- Firebase config + custom transport for Firebase AI Logic

```bash
npx shadcn@latest add https://www.mui-treasury.com/r/firebase-chat-transport.json
```

- ~~Simple text chat template, pull the source and copy source to replace in App.tsx~~ ✅ Done

```bash
npx shadcn@latest add https://www.mui-treasury.com/r/firebase-generate-text.json
```

### Phase 2: Tool Calling

**template**: https://www.mui-treasury.com/r/firebase-tool-calling.json
**Demo**: "Show me posts from [user name]" → triggers multi-tool chain:

1. `getUserByName(name)` → returns user object with `id`
2. `getPostsByUserId(id)` → returns posts array

**Tasks**:

Firestore tools:

- ~~Create `getUserByName` tool - query users collection by `name` field~~ ✅ Done
- ~~Create `getPostsByUserId` tool - query posts collection by `userId` field~~ ✅ Done
- ~~Wire tools to Firebase AI Logic~~ ✅ Done

Context7 tool via Cloud Function:

- ~~Create Cloud Function endpoint for Context7 search~~ ✅ Done
- ~~Use Context7 API: https://context7.com/docs/api-reference/search/search-for-libraries~~ ✅ Done
- ~~Create `searchLibraryDocs` tool that calls the Cloud Function~~ ✅ Done
- ~~Handle API key securely via Firebase secrets~~ ✅ Done

Multi-tool demonstration:

- ~~Test user posts flow (2 sequential tool calls)~~ ✅ Done
- ~~Test Context7 search independently~~ ✅ Done

### Phase 3: Reasoning (Thinking)

**template**: https://www.mui-treasury.com/r/firebase-thinking-model.json

- ~~Gemini thinking mode~~ ✅ Done
- ~~Collapsible reasoning UI~~ ✅ Done

### Phase 4: Multimodal

**template**: https://www.mui-treasury.com/r/firebase-image-generation.json
**template2**: https://www.mui-treasury.com/r/firebase-analyze-image.json

- ~~Image upload + text → Gemini~~ ✅ Done

### Phase 5: Google Search Grounding

**template**: https://www.mui-treasury.com/r/firebase-google-search-grouding.json

- ~~Grounding + citations display~~ ✅ Done

### Phase 6: Polish & Docs

- UI cleanup
- Setup instructions
