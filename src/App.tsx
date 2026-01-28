import React, { useState } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import CircularProgress from "@mui/material/CircularProgress";
import Typography from "@mui/material/Typography";
import { useChat } from "@ai-sdk/react";
import { stepCountIs, tool } from "ai";
import { Bot, CopyIcon, RefreshCwIcon, SquareIcon } from "lucide-react";
import { z } from "zod";
import {
  collection,
  query,
  where,
  getDocs,
  type DocumentData,
} from "firebase/firestore";
import { httpsCallable } from "firebase/functions";
import { app, db, functions } from "@/lib/firebase-setup";
import { FirebaseChatTransport } from "@/mui-treasury/firebase/firebase-chat-transport";
import {
  Conversation,
  ConversationContent,
  ConversationScrollButton,
} from "@/mui-treasury/components/ai-conversation";
import {
  Message,
  MessageAvatar,
  MessageContent,
} from "@/mui-treasury/components/ai-message";
import { Loader } from "@/mui-treasury/components/ai-loader";
import {
  PromptInput,
  PromptInputBody,
  PromptInputSubmit,
  PromptInputTextarea,
  PromptInputToolbar,
  type PromptInputMessage,
} from "@/mui-treasury/components/ai-prompt-input";
import { Response } from "@/mui-treasury/components/ai-response";
import { Action, Actions } from "@/mui-treasury/components/ai-actions";
import {
  Suggestion,
  Suggestions,
} from "@/mui-treasury/components/ai-suggestion";
import {
  Tool,
  ToolContent,
  ToolHeader,
  ToolInput,
  ToolOutput,
} from "@/mui-treasury/components/ai-tool";
import {
  Reasoning,
  ReasoningContent,
  ReasoningTrigger,
} from "@/mui-treasury/components/ai-reasoning";

const SUGGESTED_PROMPTS = [
  "Explain quantum computing in simple terms",
  "Show me posts from Leanne Graham",
  "Search React hooks documentation",
];

export default function App() {
  const [inputValue, setInputValue] = useState("");

  const transport = React.useMemo(
    () =>
      app && db && functions
        ? new FirebaseChatTransport({
            firebaseApp: app,
            modelParams: {
              model: "gemini-2.5-flash",
              systemInstruction: `You are a helpful AI assistant that thinks through problems step by step.
You have access to tools for querying user data and searching library documentation.
When the user asks about posts from a user, first use getUserByName to find the user, then use getPostsByUserId with the user's id.
When the user asks to search for library documentation, use searchLibraryDocs tool.
Always respond in a concise and clear manner using Markdown format.`,
              generationConfig: {
                thinkingConfig: {
                  includeThoughts: true,
                  thinkingBudget: 2048,
                },
              },
            },
            tools: {
              getUserByName: tool({
                description:
                  "Get a user by their name from the users collection",
                inputSchema: z.object({
                  name: z.string().describe("The user's name to search for"),
                }),
                execute: async ({ name }) => {
                  const usersRef = collection(db!, "users");
                  const q = query(usersRef, where("name", "==", name));
                  const snapshot = await getDocs(q);
                  if (snapshot.empty) {
                    return { error: `No user found with name: ${name}` };
                  }
                  const doc = snapshot.docs[0];
                  return { id: doc.id, ...doc.data() } as DocumentData;
                },
              }),
              getPostsByUserId: tool({
                description:
                  "Get all posts by a user ID from the posts collection",
                inputSchema: z.object({
                  userId: z.string().describe("The user's ID"),
                }),
                execute: async ({ userId }) => {
                  const postsRef = collection(db!, "posts");
                  const q = query(postsRef, where("userId", "==", userId));
                  const snapshot = await getDocs(q);
                  if (snapshot.empty) {
                    return {
                      posts: [],
                      message: `No posts found for user ID: ${userId}`,
                    };
                  }
                  const posts = snapshot.docs.map((doc) => ({
                    id: doc.id,
                    ...doc.data(),
                  }));
                  return { posts };
                },
              }),
              searchLibraryDocs: tool({
                description:
                  "Search for library documentation using Context7. Use this when users ask about library docs, how to use a library, or need code examples.",
                inputSchema: z.object({
                  libraryName: z
                    .string()
                    .describe(
                      "The library name to search for (e.g., 'react', 'vue', 'express')",
                    ),
                  query: z
                    .string()
                    .describe("The specific question or topic to search for"),
                }),
                execute: async ({ libraryName, query: searchQuery }) => {
                  const searchContext7 = httpsCallable(
                    functions!,
                    "searchContext7",
                  );
                  const result = await searchContext7({
                    libraryName,
                    query: searchQuery,
                  });
                  return result.data;
                },
              }),
            },
            stopWhen: stepCountIs(5),
          })
        : null,
    [],
  );

  const { messages, status, error, sendMessage, stop, regenerate } = useChat({
    id: "firebase-tool-calling",
    transport: transport!,
  });

  const handleSubmit = (
    message: PromptInputMessage,
    event: React.FormEvent,
  ) => {
    event.preventDefault();
    const text = message.text?.trim();
    if (!text) return;

    sendMessage({ text });
    setInputValue("");
  };

  const handleSuggestionClick = (suggestion: string) => {
    setInputValue(suggestion);
  };

  const handleCopy = async (text: string) => {
    await navigator.clipboard.writeText(text);
  };

  const showSuggestions = messages.length === 0 && status === "ready";

  if (!app) {
    return (
      <Box
        sx={{
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          p: 2,
        }}
      >
        <Typography color="text.secondary">
          Firebase not configured. Please set up Firebase config in .env
        </Typography>
      </Box>
    );
  }

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        maxWidth: 768,
        mx: "auto",
        width: "100%",
        height: "100%",
      }}
    >
      <Box
        sx={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
        }}
      >
        <Conversation>
          <ConversationContent>
            {messages.length === 0 && status === "ready" ? (
              <Box
                sx={{
                  flex: 1,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexDirection: "column",
                  gap: 2,
                  color: "text.tertiary",
                }}
              >
                <Bot size={48} />
                <Typography variant="h4" sx={{ fontWeight: 500 }}>
                  AI Assistant
                </Typography>
                <Typography color="text.secondary">
                  Ask anything - I'll think it through
                </Typography>
              </Box>
            ) : (
              <Box sx={{ display: "flex", flexDirection: "column" }}>
                {messages.map((message) => {
                  const messageText = message.parts
                    ?.filter((part) => part.type === "text")
                    .map((part) => part.text)
                    .join("\n");

                  return (
                    <Message key={message.id} from={message.role}>
                      <MessageAvatar
                        name={message.role === "user" ? "You" : "AI"}
                      />
                      <MessageContent variant="flat">
                        {message.parts?.map((part, index) => {
                          if (part.type === "reasoning") {
                            const reasoningPart = part as {
                              type: "reasoning";
                              text: string;
                              state?: "streaming" | "done";
                            };
                            return (
                              <Reasoning
                                key={index}
                                isStreaming={reasoningPart.state === "streaming"}
                              >
                                <ReasoningTrigger />
                                <ReasoningContent>
                                  {reasoningPart.text}
                                </ReasoningContent>
                              </Reasoning>
                            );
                          }
                          if (part.type === "text") {
                            if (
                              message.role === "assistant" &&
                              part.state !== "done" &&
                              !part.text
                            ) {
                              return null;
                            }
                            return message.role === "assistant" ? (
                              <Response key={index}>{part.text}</Response>
                            ) : (
                              <Box key={index}>{part.text}</Box>
                            );
                          }
                          if (
                            part.type.startsWith("tool-") &&
                            "state" in part &&
                            "input" in part
                          ) {
                            return (
                              <Box key={index} sx={{ my: 1 }}>
                                <Tool>
                                  <ToolHeader
                                    type={part.type as `tool-${string}`}
                                    state={part.state}
                                  />
                                  <ToolContent>
                                    <ToolInput input={part.input} />
                                    {"output" in part &&
                                      (part.output || part.errorText) && (
                                        <ToolOutput
                                          output={part.output}
                                          errorText={part.errorText}
                                        />
                                      )}
                                  </ToolContent>
                                </Tool>
                              </Box>
                            );
                          }
                          return null;
                        })}
                        {message.role === "assistant" && messageText && (
                          <Actions>
                            <Action
                              tooltip="Copy"
                              onClick={() => handleCopy(messageText)}
                            >
                              <CopyIcon size={16} />
                            </Action>
                            <Action
                              tooltip="Regenerate"
                              onClick={() => regenerate()}
                            >
                              <RefreshCwIcon size={16} />
                            </Action>
                          </Actions>
                        )}
                      </MessageContent>
                    </Message>
                  );
                })}

                {status === "submitted" && (
                  <Message from="assistant">
                    <MessageAvatar name="AI Assistant" />
                    <MessageContent variant="flat">
                      <Box
                        sx={{ display: "flex", alignItems: "center", gap: 1 }}
                      >
                        <CircularProgress size={20} />
                        <Typography sx={{ color: "text.secondary" }}>
                          Thinking...
                        </Typography>
                      </Box>
                    </MessageContent>
                  </Message>
                )}

                {error && (
                  <Message from="assistant">
                    <MessageAvatar name="AI Assistant" />
                    <MessageContent variant="flat">
                      <Typography sx={{ color: "error.text" }}>
                        {error.message ||
                          "An error occurred. Please try again."}
                      </Typography>
                    </MessageContent>
                  </Message>
                )}
              </Box>
            )}
            {status === "streaming" && (
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 1,
                  mt: 1,
                }}
              >
                <Loader />
                <Typography sx={{ color: "text.secondary" }}>
                  Streaming...
                </Typography>
              </Box>
            )}
          </ConversationContent>

          <ConversationScrollButton />
        </Conversation>
      </Box>

      {showSuggestions && (
        <Box sx={{ mb: 2 }}>
          <Suggestions>
            {SUGGESTED_PROMPTS.map((prompt, index) => (
              <Suggestion
                key={index}
                suggestion={prompt}
                onClick={handleSuggestionClick}
              />
            ))}
          </Suggestions>
        </Box>
      )}

      <PromptInput onSubmit={handleSubmit}>
        <PromptInputBody>
          <PromptInputTextarea
            placeholder="Ask anything..."
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            disabled={status === "submitted" || error != null}
          />
        </PromptInputBody>
        <PromptInputToolbar>
          {status === "streaming" || status === "submitted" ? (
            <Button
              variant="outlined"
              onClick={(e) => {
                e.preventDefault();
                stop();
              }}
              sx={{
                minWidth: "auto",
                borderRadius: 2,
                p: 1,
              }}
            >
              <SquareIcon size={16} />
            </Button>
          ) : (
            <PromptInputSubmit
              status={status as "ready" | "submitted" | "streaming" | "error"}
              disabled={error != null}
            />
          )}
        </PromptInputToolbar>
      </PromptInput>
    </Box>
  );
}
