// 약속: 글자 수가 넘으면 막는다 (SPEC.md §5-1 — 이름 1~20자, 한마디 1~200자)
// 돌리는 법: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import * as posts from "../lib/posts.ts";

const 글자 = (n) => "가".repeat(n);

// ① 막는 규칙: 딱 맞으면 통과, 한 글자라도 넘으면 막는다
test("이름 20자는 통과", () => {
  assert.equal(posts.validateName(글자(20)), null);
});

test("이름 21자는 막는다", () => {
  assert.notEqual(posts.validateName(글자(21)), null);
});

test("한마디 200자는 통과", () => {
  assert.equal(posts.validateMessage(글자(200)), null);
});

test("한마디 201자는 막는다", () => {
  assert.notEqual(posts.validateMessage(글자(201)), null);
});

test("앞뒤 띄어쓰기는 글자 수에 넣지 않는다", () => {
  assert.equal(posts.validateName(`  ${글자(20)}  `), null);
  assert.equal(posts.validateMessage(`\n${글자(200)} `), null);
});

test("막을 때는 몇 자를 줄이면 되는지 알려 준다", () => {
  assert.match(posts.validateName(글자(25)), /20자까지.*5자만 줄여/);
  assert.match(posts.validateMessage(글자(203)), /200자까지.*3자만 줄여/);
});

// ② 화면 숫자: 넘으면 "○자 넘었어요"
test("딱 맞으면 '0자 남음'", () => {
  assert.equal(posts.counterText(20, posts.NAME_MAX), "0자 남음");
});

test("넘으면 '○자 넘었어요'", () => {
  assert.equal(posts.counterText(21, posts.NAME_MAX), "1자 넘었어요");
  assert.equal(posts.counterText(205, posts.MESSAGE_MAX), "5자 넘었어요");
});
