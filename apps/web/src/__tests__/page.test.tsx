import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import Page from "@/app/page";

test("홈 페이지가 heading 을 렌더한다", async () => {
  render(Page());
  expect(screen.getByRole("heading", { level: 1 })).toBeDefined();
});
