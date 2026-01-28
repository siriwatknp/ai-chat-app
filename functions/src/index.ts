/**
 * Import function triggers from their respective submodules:
 *
 * import {onCall} from "firebase-functions/v2/https";
 * import {onDocumentWritten} from "firebase-functions/v2/firestore";
 *
 * See a full list of supported triggers at https://firebase.google.com/docs/functions
 */

import {setGlobalOptions} from "firebase-functions";
import {onCall, HttpsError} from "firebase-functions/https";
import {defineSecret} from "firebase-functions/params";
import * as logger from "firebase-functions/logger";

const context7ApiKey = defineSecret("CONTEXT7_API_KEY");

setGlobalOptions({maxInstances: 10});

interface Context7SearchResult {
  id: string;
  title: string;
  description: string;
  codeSnippets: number;
  trustScore: number;
  githubStars?: number;
}

interface Context7Response {
  results: Context7SearchResult[];
}

export const searchContext7 = onCall(
  {secrets: [context7ApiKey], cors: true},
  async (request) => {
    const {libraryName, query} = request.data;

    if (!libraryName || !query) {
      throw new HttpsError(
        "invalid-argument",
        "libraryName and query are required"
      );
    }

    const apiKey = context7ApiKey.value();
    if (!apiKey) {
      throw new HttpsError(
        "failed-precondition",
        "Context7 API key not configured"
      );
    }

    const url = new URL("https://context7.com/api/v2/libs/search");
    url.searchParams.set("libraryName", libraryName);
    url.searchParams.set("query", query);

    logger.info("Calling Context7 API", {libraryName, query});

    const response = await fetch(url.toString(), {
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      logger.error("Context7 API error", {
        status: response.status,
        statusText: response.statusText,
      });
      throw new HttpsError(
        "internal",
        `Context7 API error: ${response.statusText}`
      );
    }

    const data = await response.json() as Context7Response;
    logger.info("Context7 API response", {resultCount: data.results?.length});

    return data;
  }
);
