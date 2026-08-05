import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import Page from "@/app/(protected)/page";

// 페이지가 async server component 로 바뀌어도 깨지지 않는 형태다.
test("홈 페이지가 heading 을 렌더한다", async () => {
  render(await Page());
  expect(screen.getByRole("heading", { level: 1 })).toBeDefined();
});
