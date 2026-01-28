import React, { useState } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import CircularProgress from "@mui/material/CircularProgress";
import Link from "@mui/material/Link";
import Typography from "@mui/material/Typography";
import { UIMessage, useChat } from "@ai-sdk/react";
import { SearchIcon, CopyIcon, RefreshCwIcon, SquareIcon } from "lucide-react";
import { app } from "@/lib/firebase-setup";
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
  PromptInputActionAddAttachments,
  PromptInputActionMenu,
  PromptInputActionMenuContent,
  PromptInputActionMenuTrigger,
  PromptInputAttachment,
  PromptInputAttachments,
  PromptInputBody,
  PromptInputSubmit,
  PromptInputTextarea,
  PromptInputToolbar,
  PromptInputTools,
  type PromptInputMessage,
} from "@/mui-treasury/components/ai-prompt-input";
import { Response } from "@/mui-treasury/components/ai-response";
import { Action, Actions } from "@/mui-treasury/components/ai-actions";
import {
  Suggestion,
  Suggestions,
} from "@/mui-treasury/components/ai-suggestion";
import { GroundingMetadata } from "firebase/ai";

const SUGGESTED_PROMPTS = [
  "What are the latest AI developments in 2024?",
  "Who won the most recent Super Bowl?",
  "What's the current weather in Tokyo?",
  "Latest news about renewable energy",
];

export default function App() {
  const [inputValue, setInputValue] = useState("");

  const transport = React.useMemo(
    () =>
      app
        ? new FirebaseChatTransport({
            firebaseApp: app,
            modelParams: {
              model: "gemini-2.5-flash",
              systemInstruction: `You are a helpful AI assistant with access to Google Search for up-to-date information.
When answering questions about current events, recent news, or real-time data, use Google Search to provide accurate and timely information.
Always cite your sources when providing information from search results.
Respond in a clear and helpful manner using Markdown format.`,
            },
            enableGoogleSearch: true,
          })
        : null,
    [],
  );

  const { messages, status, error, sendMessage, stop, regenerate } = useChat<
    UIMessage<GroundingMetadata>
  >({
    id: "firebase-google-search",
    transport: transport!,
  });

  const handleSubmit = (
    message: PromptInputMessage,
    event: React.FormEvent,
  ) => {
    event.preventDefault();
    const hasText = message.text?.trim();
    const hasFiles = message.files && message.files.length > 0;

    if (hasText && hasFiles) {
      sendMessage({ text: message.text!, files: message.files });
    } else if (hasText) {
      sendMessage({ text: message.text! });
    } else if (hasFiles) {
      sendMessage({ files: message.files! });
    }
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
                <SearchIcon size={48} />
                <Typography variant="h4" sx={{ fontWeight: 500 }}>
                  Search AI
                </Typography>
                <Typography color="text.secondary">
                  Ask anything - powered by Google Search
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
                            part.type === "file" &&
                            part.mediaType?.startsWith("image/")
                          ) {
                            return (
                              <Box
                                key={index}
                                component="img"
                                src={part.url}
                                alt={part.filename || "image"}
                                sx={{
                                  maxWidth: "100%",
                                  height: "auto",
                                  borderRadius: 2,
                                  my: 1,
                                }}
                              />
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
                        {/* Google Search Grounding Citations */}
                        {message.role === "assistant" &&
                          message.metadata?.groundingChunks && (
                            <Box sx={{ mt: 2 }}>
                              <Typography
                                variant="caption"
                                sx={{
                                  color: "text.secondary",
                                  fontWeight: 500,
                                  display: "block",
                                  mb: 0.5,
                                }}
                              >
                                Sources:
                              </Typography>
                              <Box
                                sx={{
                                  display: "flex",
                                  flexWrap: "wrap",
                                  gap: 0.5,
                                }}
                              >
                                {(
                                  message.metadata.groundingChunks as Array<{
                                    web?: { uri: string; title: string };
                                  }>
                                ).map((chunk, idx) =>
                                  chunk.web ? (
                                    <Link
                                      key={idx}
                                      href={chunk.web.uri}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      sx={{
                                        fontSize: "0.75rem",
                                        px: 1,
                                        py: 0.25,
                                        bgcolor: "action.hover",
                                        borderRadius: 1,
                                        textDecoration: "none",
                                        "&:hover": {
                                          bgcolor: "action.selected",
                                        },
                                      }}
                                    >
                                      {chunk.web.title}
                                    </Link>
                                  ) : null,
                                )}
                              </Box>
                            </Box>
                          )}
                        {/* Google Search Entry Point (required) */}
                        {message.role === "assistant" &&
                          message.metadata?.searchEntryPoint
                            ?.renderedContent && (
                            <Box
                              sx={{ mt: 2 }}
                              dangerouslySetInnerHTML={{
                                __html: message.metadata.searchEntryPoint
                                  .renderedContent as string,
                              }}
                            />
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

      <PromptInput onSubmit={handleSubmit} accept="image/*" multiple>
        <PromptInputAttachments>
          {(attachment) => <PromptInputAttachment data={attachment} />}
        </PromptInputAttachments>
        <PromptInputBody>
          <PromptInputTextarea
            placeholder="Ask anything - I'll search for you..."
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            disabled={status === "submitted" || error != null}
          />
        </PromptInputBody>
        <PromptInputToolbar>
          <PromptInputTools>
            <PromptInputActionMenu>
              <PromptInputActionMenuTrigger />
              <PromptInputActionMenuContent>
                <PromptInputActionAddAttachments />
              </PromptInputActionMenuContent>
            </PromptInputActionMenu>
          </PromptInputTools>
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
