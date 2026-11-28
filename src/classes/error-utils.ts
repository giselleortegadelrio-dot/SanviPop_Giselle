import type { ErrorResponse } from "../interfaces/responses";

export class ErrorUtils {
  static getMessage(error: unknown, fallback: string): string {
    const { message, error: errorText } = error as ErrorResponse;
    if (Array.isArray(message)) return message.join("\n");
    return message ?? errorText ?? fallback;
  }
}
