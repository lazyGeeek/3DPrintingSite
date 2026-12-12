import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  GetHeadersList,
  GetPrint,
  GetPrintsList,
  GetShowcaseImages,
} from "./client";

// Only the network is faked, so the real supabase-js query builder and
// public URL generation are exercised. SUPABASE_URL is set in vitest.config.mts.
const fetchMock = vi.fn<typeof fetch>();
const STORAGE = "https://test.supabase.co/storage/v1/object/public";

const respondWith = (body: unknown, status = 200) =>
  fetchMock.mockImplementation(async () => Response.json(body, { status }));

const requestedUrl = () => new URL(String(fetchMock.mock.calls[0][0]));

beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

const printRow = {
  id: "print-1",
  title: "Griffin",
  description: "A griffin",
  properties: ["SLA"],
  print_images: [
    { bucket_id: "images", object_path: "griffin/G_1.JPEG", is_main: false },
    { bucket_id: "images", object_path: "griffin/G_2.JPEG", is_main: true },
  ],
};

describe("GetPrintsList", () => {
  it("maps rows and uses the image marked as main", async () => {
    respondWith([printRow]);

    expect(await GetPrintsList("uk")).toEqual([
      {
        Id: "print-1",
        Title: "Griffin",
        Description: "A griffin",
        Properties: ["SLA"],
        MainImage: `${STORAGE}/images/griffin/G_2.JPEG`,
        Images: [
          `${STORAGE}/images/griffin/G_1.JPEG`,
          `${STORAGE}/images/griffin/G_2.JPEG`,
        ],
      },
    ]);
  });

  it("requests only published prints and images, in display order", async () => {
    respondWith([]);
    await GetPrintsList("uk");

    const { pathname, searchParams } = requestedUrl();
    expect(pathname).toBe("/rest/v1/prints");
    expect(searchParams.get("is_published")).toBe("eq.true");
    expect(searchParams.get("print_images.is_published")).toBe("eq.true");
    expect(searchParams.get("print_images.order")).toBe(
      "display_order.asc,id.asc",
    );
  });

  it("falls back to the first image when none is main", async () => {
    respondWith([
      { ...printRow, print_images: printRow.print_images.slice(0, 1) },
    ]);

    const [print] = await GetPrintsList("uk");
    expect(print.MainImage).toBe(`${STORAGE}/images/griffin/G_1.JPEG`);
  });

  it("keeps prints without images or properties", async () => {
    respondWith([{ ...printRow, properties: null, print_images: [] }]);

    const [print] = await GetPrintsList("uk");
    expect(print.MainImage).toBe("");
    expect(print.Images).toEqual([]);
    expect(print.Properties).toBeUndefined();
  });

  it("uses English texts only for the English locale", async () => {
    respondWith([
      {
        ...printRow,
        description_en: "English text",
        properties_en: ["Print type: SLA"],
      },
    ]);

    const [english] = await GetPrintsList("en");
    expect(english.Description).toBe("English text");
    expect(english.Properties).toEqual(["Print type: SLA"]);

    const [ukrainian] = await GetPrintsList("uk");
    expect(ukrainian.Description).toBe(printRow.description);
    expect(ukrainian.Properties).toEqual(printRow.properties);
  });

  it.each([
    ["empty", { description_en: null, properties_en: null }],
    ["missing", {}],
  ])("falls back when English columns are %s", async (_name, columns) => {
    respondWith([{ ...printRow, ...columns }]);

    const [print] = await GetPrintsList("en");
    expect(print.Description).toBe(printRow.description);
    expect(print.Properties).toEqual(printRow.properties);
  });
});

describe("GetPrint", () => {
  it("loads one published print in the requested language", async () => {
    respondWith([{ ...printRow, description_en: "English text" }]);

    const print = await GetPrint("print-1", "en");
    expect(print?.Description).toBe("English text");
    expect(print?.MainImage).toBe(`${STORAGE}/images/griffin/G_2.JPEG`);

    const { searchParams } = requestedUrl();
    expect(searchParams.get("id")).toBe("eq.print-1");
    expect(searchParams.get("is_published")).toBe("eq.true");
    expect(searchParams.get("print_images.is_published")).toBe("eq.true");
    expect(searchParams.get("print_images.order")).toBe(
      "display_order.asc,id.asc",
    );
  });

  it("returns null when the print does not exist", async () => {
    respondWith([]);
    expect(await GetPrint("print-1", "uk")).toBeNull();
  });

  it("returns null when the ID is not valid", async () => {
    respondWith({ code: "22P02", message: "invalid input syntax" }, 400);
    expect(await GetPrint("nope", "uk")).toBeNull();
  });
});

describe("GetHeadersList", () => {
  it("maps the light and dark paths of published headers", async () => {
    respondWith([
      {
        id: 1,
        bucket_id: "headers",
        light_object_path: "light.jpg",
        dark_object_path: "dark.jpg",
      },
    ]);

    expect(await GetHeadersList()).toEqual([
      {
        Id: "1",
        LightImage: `${STORAGE}/headers/light.jpg`,
        DarkImage: `${STORAGE}/headers/dark.jpg`,
      },
    ]);
    expect(requestedUrl().pathname).toBe("/rest/v1/headers");
    expect(requestedUrl().searchParams.get("is_published")).toBe("eq.true");
  });

  it("returns an empty URL for a missing variant", async () => {
    respondWith([
      {
        id: 1,
        bucket_id: "headers",
        light_object_path: "light.jpg",
        dark_object_path: null,
      },
    ]);

    const [header] = await GetHeadersList();
    expect(header.DarkImage).toBe("");
  });
});

describe("GetShowcaseImages", () => {
  it("returns public URLs of published images in display order", async () => {
    respondWith([
      { bucket_id: "showcase", object_path: "b.jpg" },
      { bucket_id: "showcase", object_path: "a.jpg" },
    ]);

    expect(await GetShowcaseImages()).toEqual([
      `${STORAGE}/showcase/b.jpg`,
      `${STORAGE}/showcase/a.jpg`,
    ]);

    const { pathname, searchParams } = requestedUrl();
    expect(pathname).toBe("/rest/v1/showcase_images");
    expect(searchParams.get("is_published")).toBe("eq.true");
    expect(searchParams.get("order")).toBe("display_order.asc,id.asc");
  });
});

describe("query errors", () => {
  it.each([
    ["GetPrintsList", () => GetPrintsList("uk")],
    ["GetPrint", () => GetPrint("print-1", "uk")],
    ["GetHeadersList", GetHeadersList],
    ["GetShowcaseImages", GetShowcaseImages],
  ])("%s throws so an empty page is never cached", async (_name, load) => {
    respondWith({ code: "42703", message: "column does not exist" }, 400);

    await expect(load()).rejects.toMatchObject({ code: "42703" });
  });
});
