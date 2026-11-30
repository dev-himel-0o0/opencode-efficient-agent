export type TaskType = "coding" | "analysis" | "writing" | "visual" | "general";
export type Complexity = "low" | "medium" | "high";

export interface PromptProfile {
  taskType: TaskType;
  complexity: Complexity;
  requiresTools: boolean;
  requiresVision: boolean;
}

export interface PromptSignals {
  text: string;
  attachmentMimes?: readonly string[];
}

const CODING_TERMS =
  /\b(code|coding|implement|fix|debug|refactor|typescript|javascript|python|function|bug|test|compile)\b/i;
const ANALYSIS_TERMS =
  /\b(analy[sz]e|review|compare|reason|explain|architecture|design|investigate|evaluate)\b/i;
const WRITING_TERMS =
  /\b(write|draft|summarize|rewrite|translate|email|document)\b/i;
const TOOL_TERMS =
  /\b(create|edit|update|change|run|execute|install|search|find|modify)\b/i;
const HIGH_COMPLEXITY_TERMS =
  /\b(deep|comprehensive|architecture|root cause|multi[- ]step|thorough|complex)\b/i;
const LOW_COMPLEXITY_TERMS = /\b(quick|brief|simple|short)\b/i;

export function analyzePrompt({
  text,
  attachmentMimes = [],
}: PromptSignals): PromptProfile {
  const requiresVision =
    attachmentMimes.some(
      (mime) => mime === "image" || mime.startsWith("image/"),
    ) || /\b(image|photo|picture|screenshot|diagram)\b/i.test(text);
  const isCoding = CODING_TERMS.test(text);
  const taskType: TaskType = requiresVision
    ? "visual"
    : isCoding
      ? "coding"
      : ANALYSIS_TERMS.test(text)
        ? "analysis"
        : WRITING_TERMS.test(text)
          ? "writing"
          : "general";
  const complexity: Complexity =
    HIGH_COMPLEXITY_TERMS.test(text) || text.length >= 900
      ? "high"
      : LOW_COMPLEXITY_TERMS.test(text)
        ? "low"
        : "medium";

  return {
    taskType,
    complexity,
    requiresTools: isCoding || TOOL_TERMS.test(text),
    requiresVision,
  };
}
