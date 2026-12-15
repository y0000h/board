// Supabase posts 표의 규칙(글자 수 check, RLS, 권한)이 잘 막는지 공개 열쇠로 시험한다.
// 실행: npm run check:db
// - 열쇠는 .env.local 에서 "이름"으로만 읽고, 값은 화면에 찍지 않는다.
// - 거절돼야 하는 요청만 보내므로 표에 글이 남지 않는다.
import { readFileSync } from "node:fs";

const env = Object.fromEntries(
  readFileSync(new URL("../.env.local", import.meta.url), "utf8")
    .split(/\r?\n/)
    .filter((line) => /^[A-Z_]+=/.test(line))
    .map((line) => [line.slice(0, line.indexOf("=")), line.slice(line.indexOf("=") + 1).trim()]),
);

const url = env.NEXT_PUBLIC_SUPABASE_URL;
const key = env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
if (!url || !key) {
  console.error(".env.local 에 NEXT_PUBLIC_SUPABASE_URL 과 NEXT_PUBLIC_SUPABASE_ANON_KEY 가 필요해요.");
  process.exit(1);
}

const base = `${url}/rest/v1/posts`;
const headers = { apikey: key, "Content-Type": "application/json" };

// [설명, 방법, 주소 뒤, 보낼 내용, 기대하는 결과]
const cases = [
  ["읽기는 된다", "GET", "?select=id&limit=1", undefined, "ok"],
  ["빈 이름은 거절", "POST", "", { name: "", message: "x" }, "blocked"],
  ["공백만 있는 이름은 거절", "POST", "", { name: "   ", message: "x" }, "blocked"],
  ["앞뒤 공백 이름은 거절", "POST", "", { name: " 민지 ", message: "x" }, "blocked"],
  ["21자 이름은 거절", "POST", "", { name: "가".repeat(21), message: "x" }, "blocked"],
  ["빈 한마디는 거절", "POST", "", { name: "민지", message: "" }, "blocked"],
  ["201자 한마디는 거절", "POST", "", { name: "민지", message: "나".repeat(201) }, "blocked"],
  ["시각을 꾸며 쓰기는 거절", "POST", "", { name: "민지", message: "x", created_at: "2000-01-01T00:00:00Z" }, "blocked"],
  ["번호를 정해 쓰기는 거절", "POST", "", { id: 999999, name: "민지", message: "x" }, "blocked"],
  ["번호표(client_key) 읽기는 거절", "GET", "?select=client_key&limit=1", undefined, "blocked"],
  ["번호표 모양이 틀리면 거절", "POST", "", { name: "민지", message: "x", client_key: "not-a-uuid" }, "blocked"],
  ["고치기(update)는 거절", "PATCH", "?id=gt.0", { message: "바꿔치기" }, "blocked"],
  ["지우기(delete)는 거절", "DELETE", "?id=gt.0", undefined, "blocked"],
];

let failed = 0;
for (const [label, method, query, body, expected] of cases) {
  const res = await fetch(base + query, {
    method,
    headers: { ...headers, Prefer: "return=minimal" },
    body: body && JSON.stringify(body),
  });
  const actual = res.ok ? "ok" : "blocked";
  const pass = actual === expected;
  if (!pass) failed++;
  console.log(`${pass ? "✅" : "❌"} ${label} (HTTP ${res.status})`);
}

console.log(failed === 0 ? "\n모두 통과!" : `\n${failed}개 실패`);
process.exit(failed === 0 ? 0 : 1);
