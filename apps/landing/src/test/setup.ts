import * as matchers from "@testing-library/jest-dom/matchers";
import { cleanup, configure } from "@testing-library/react";
import { afterEach, expect } from "vitest";

expect.extend(matchers);

// The whole suite runs in parallel on a busy machine: waiting for the screen to settle takes longer than the default
configure({ asyncUtilTimeout: 4000 });

afterEach(() => {
  cleanup();
});
