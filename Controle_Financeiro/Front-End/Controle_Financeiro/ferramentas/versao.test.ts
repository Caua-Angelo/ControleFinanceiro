import { describe, expect, it } from "vitest";
import { commitDoBuild } from "./versao";

describe("commitDoBuild", () => {
  it("usa o commit informado pela Vercel", () => {
    expect(commitDoBuild({ VERCEL_GIT_COMMIT_SHA: "abc" }, () => "outro")).toBe("abc");
  });

  it("sem a variável, usa o git", () => {
    expect(commitDoBuild({}, () => "def\n")).toBe("def");
  });

  it("sem a variável e sem git, fica nulo e não quebra o build", () => {
    expect(
      commitDoBuild({}, () => {
        throw new Error("sem git");
      }),
    ).toBeNull();
  });
});
