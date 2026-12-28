/// <reference types="node" />
import { Blob, File } from "node:buffer";
import { ReadableStream, TransformStream, WritableStream } from "node:stream/web";
import "@testing-library/jest-dom";

// jsdom does not provide Node's complete Web Streams implementation. Keep
// these globals available before tests import packages that depend on Undici.
Object.assign(globalThis, {
  Blob,
  File,
  ReadableStream,
  TransformStream,
  WritableStream,
});

Object.defineProperty(window, "matchMedia", {
  writable: true,
  value: (query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => {},
  }),
});
