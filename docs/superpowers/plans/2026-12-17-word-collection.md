# 한 단어 모아보기 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task.

**Goal:** "1년 여정" 탭에서 여는 시트에 챌린지 날짜별 한 단어를 주제별/전체로 보여 준다.
**Architecture:** index.html 한 파일. 기존 시트 패턴(`<div class="sheet" id=...>` + `.sheet-in`)과 `partAt`, `endOf`, `S.log`를 그대로 쓴다.
**Tech Stack:** 순수 HTML/JS, Playwright 테스트(scratchpad mock).
**Spec:** docs/superpowers/specs/2026-12-17-word-collection-design.md

## Global Constraints
- 보기 전용. 저장 데이터 형식 변경 없음. 아래 탭 4개 유지.

## Review Focus
- 챌린지가 없을 때: 안내 문구, 오류 없음.
- 중간에 멈춘 챌린지(p.cut): 멈춘 날까지만.
- 아직 안 온 날: 흐리게, 누를 수 없음.
- 단어에 HTML 문자(<, &): esc로 안전하게.
- 22–30일 "n회차": 하나의 "777 순환"으로 묶임.

### Task 1: 묶기 함수 + 시트
- `wordGroups(p) -> [{label, from, to, days:[{i, date, w, s, future}]}]`: i=0..len-1, date=start+i, cut 넘으면 중단. label=partAt(p,i)[3][0], /회차$/면 '777 순환'. 연속 같은 label 합침.
- `wordSheet()`: `#wordsheet`에 렌더. 상태 `wsMode('group'|'all')`, `wsPlan`(기본 active() 또는 마지막 챌린지), `wsOpen`(펼친 날짜).
- year_() 맨 위에 `<button class="btn ghost" id="wordsopen">한 단어 모아보기</button>`.
- 테스트(Playwright): p40 start 2026-12-01, 오늘 12-17 → 그룹 라벨 [7망대,7여정,7이정표,777 순환,777 + 7 Point]; 12-02 단어 '보좌' 보임; 빈 날 '·'; 12-18 이후 disabled; 날짜 누르면 문장 표시; 전체 모드 40칸; 챌린지 없으면 안내; '<b>' 단어가 텍스트로 보임.
