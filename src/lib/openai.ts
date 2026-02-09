import OpenAI from "openai";
import { GitHubActivity, GeneratedContent, Platform } from "@/types";
import { getPromptByPlatform } from "./prompts";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function generateContent(
  activity: GitHubActivity,
  platform: Platform
): Promise<GeneratedContent> {
  const prompt = getPromptByPlatform(platform, activity);

  const response = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [{ role: "user", content: prompt }],
    temperature: 0.7,
    max_tokens: 2000,
  });

  const content = response.choices[0]?.message?.content ?? "";
  const now = new Date().toISOString();

  return {
    id: crypto.randomUUID(),
    platform,
    content: content.trim(),
    createdAt: now,
    updatedAt: now,
    characterCount: content.trim().length,
    isEdited: false,
  };
}

export async function generateAllPlatformContent(
  activity: GitHubActivity
): Promise<GeneratedContent[]> {
  const platforms: Platform[] = ["linkedin", "twitter", "blog"];

  const results = await Promise.all(
    platforms.map((platform) => generateContent(activity, platform))
  );

  return results;
}
