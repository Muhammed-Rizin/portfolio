import { validateRequest } from "@/lib/ask-rizin/validation";
import { retrieve } from "@/lib/ask-rizin/retrieve";
import { streamAnswer } from "@/lib/ask-rizin/response";
export async function POST(request: Request) {
  const input = await validateRequest(request);
  if (input instanceof Response) return input;
  const prior = input.history.map((message) => message.content);
  const found = await retrieve(input.question, prior);
  return streamAnswer(input.question, prior, found, request);
}
