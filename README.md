# SPC 공개 개발 포트폴리오

[웹페이지](https://jejuzipsa.github.io/SPC-Progress/)

모바일 전용에 가까운 4개 화면의 풀페이지 페이드 포트폴리오. 한 화면만 표시하며 위/아래 스와이프 또는 휠로 전환. 내용이 긴 화면은 내부 스크롤 허용. 학습 프로그램 → 강사용 프로그램 → 현재 진행 상황 → 개발 로드맵. 데스크톱 별도 레이아웃 없이 모바일 폭의 동일 콘텐츠 유지.

- `assets/training-layout.svg`: 구현 코드 기준 화면 구성도. 실제 사용자 영상/스크린샷 아님.
- `assets/instructor-layout.svg`: 강사용 설계안. 실제 구현/분석 결과 아님.
- `progress.json`: 최신 상태만 유지(updated, version, current, roadmap). 현재 진행 요약은 축약·교체하고 로드맵은 상태 갱신. 누적 상세 기록은 내부 저장소에 보존.
- 로드맵 상태: done(완료·회색), active(진행 중·옅은 하늘색), planned(예정·매우 옅은 붉은색). 완료 상태는 확인된 범위만 표시.
- `index.html`: JS 실패 시 일반 세로 스크롤 및 대체 문구/로드맵 표시. JSON 갱신 시 정적 대체 내용도 동기화.
- GitHub Pages: main / (root). 개인정보, 미승인 이미지 및 내부 소스 공개 금지.
