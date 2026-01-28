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

- Simple text chat template, pull the source and copy source to replace in App.tsx

```bash
npx shadcn@latest add https://www.mui-treasury.com/r/firebase-generate-text.json
```

### Phase 2: Tool Calling

- Firestore tools: `getUsers`, `getPosts`
- Context7 tool via Cloud Function
- Multi-tool demonstration

### Phase 3: Reasoning (Thinking)

- Gemini thinking mode
- Collapsible reasoning UI

### Phase 4: Multimodal

- Image upload + text → Gemini

### Phase 5: Google Search Grounding

- Grounding + citations display

### Phase 6: Polish & Docs

- UI cleanup
- Setup instructions
