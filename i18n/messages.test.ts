import { describe, expect, it } from "vitest";

import { routing } from "@/i18n/routing";
import en from "@/messages/en.json";
import uk from "@/messages/uk.json";

const messages: Record<
  (typeof routing.locales)[number],
  Record<string, string>
> = { uk, en };

const placeholders = (text: string) => (text.match(/\{\w+\}/g) ?? []).sort();

describe.each(routing.locales)("%s messages", (locale) => {
  it("have the same keys as the default language", () => {
    expect(Object.keys(messages[locale]).sort()).toEqual(
      Object.keys(messages[routing.defaultLocale]).sort(),
    );
  });

  it.each(Object.entries(messages[locale]))(
    "%s has text and the same placeholders",
    (key, text) => {
      expect(text.trim()).not.toBe("");
      expect(placeholders(text)).toEqual(
        placeholders(messages[routing.defaultLocale][key]),
      );
    },
  );
});
