import { act, renderHook } from "@testing-library/react";
import { AxiosError } from "axios";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { buscarCommitDaApi } from "../Services/VersaoService";
import { useEhDono } from "./useEhDono";

vi.mock("../Services/VersaoService", () => ({ buscarCommitDaApi: vi.fn() }));

async function consultar() {
  const { result } = renderHook(() => useEhDono());
  expect(result.current).toBe(false);
  await act(async () => {});
  expect(buscarCommitDaApi).toHaveBeenCalledOnce();
  return result.current;
}

beforeEach(() => {
  vi.mocked(buscarCommitDaApi).mockReset();
});

describe("useEhDono", () => {
  // Fora do Render a API responde ao dono com o commit nulo.
  it.each(["abc", null])("a API informou a versão: é o dono (commit %s)", async (commit) => {
    vi.mocked(buscarCommitDaApi).mockResolvedValue(commit);

    expect(await consultar()).toBe(true);
  });

  it.each([
    ["outra conta", new AxiosError("404")],
    ["API fora do ar", new AxiosError("Network Error")],
  ])("%s: não é o dono", async (_, erro) => {
    vi.mocked(buscarCommitDaApi).mockRejectedValue(erro);

    expect(await consultar()).toBe(false);
  });
});
