import { supabase } from "./supabase";
import type { Post } from "./posts";

// SPEC.md §3 계약표 그대로

// 10초 안에 답이 없으면 멈춘다 (SPEC.md §3 "시간 제한")
export const TIMEOUT_MS = 10_000;

// 시간이 넘어서 멈췄을 때 던지는 오류 (화면이 다른 안내 문구를 보여 준다)
export class TimeoutError extends Error {
  constructor() {
    super("timeout");
    this.name = "TimeoutError";
  }
}

// 10초 뒤 저절로 멈추는 신호. AbortSignal.timeout 이 없는 옛 브라우저(iOS 15 이하 등)는 타이머로 만든다
function timeoutSignal(): AbortSignal {
  if (typeof AbortSignal.timeout === "function") return AbortSignal.timeout(TIMEOUT_MS);
  const controller = new AbortController();
  setTimeout(() => controller.abort(), TIMEOUT_MS);
  return controller.signal;
}

// 요청을 보내고, 시간이 넘어 멈춘 경우는 오류 모양이 어떻든 TimeoutError 하나로 바꾼다
// (supabase-js 는 멈추면 오류를 돌려주기도, 던지기도 한다)
async function withTimeout<T>(signal: AbortSignal, run: () => PromiseLike<T>): Promise<T> {
  let result: T;
  try {
    result = await run();
  } catch (e) {
    if (signal.aborted) throw new TimeoutError();
    throw e;
  }
  if (signal.aborted) throw new TimeoutError();
  return result;
}

// GET — 모든 글을 최신순으로 가져온다
export async function fetchPosts(): Promise<Post[]> {
  const signal = timeoutSignal();
  const { data, error } = await withTimeout(signal, () =>
    supabase
      .from("posts")
      .select("id, name, message, created_at")
      .order("created_at", { ascending: false })
      .abortSignal(signal),
  );

  if (error) throw error;
  return data;
}

// POST — 새 글 하나 저장 (id, created_at 은 보내지 않는다: 서버가 자동으로 넣음)
// clientKey(번호표)가 이미 저장돼 있으면 23505 가 온다 → 앞에서 이미 저장된 것이니 성공으로 본다
export async function createPost(name: string, message: string, clientKey: string): Promise<void> {
  const signal = timeoutSignal();
  const { error } = await withTimeout(signal, () =>
    supabase.from("posts").insert({ name, message, client_key: clientKey }).abortSignal(signal),
  );

  if (error && error.code !== "23505") throw error;
}
