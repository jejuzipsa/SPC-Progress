# SPC 공개 개발 포트폴리오

[웹페이지](https://jejuzipsa.github.io/SPC-Progress/)

3개 화면의 세로 스크롤 포트폴리오: 학습 프로그램, 강사용 프로그램, 현재 진행 상황.

- `assets/training-layout.svg`: 현재 구현 코드를 참고한 화면 구성도. 실제 사용자 영상/스크린샷 아님.
- `assets/instructor-layout.svg`: 강사용 설계안. 실제 구현/분석 결과 아님.
- `progress.json`: 최신 상태만 유지(updated, version, current.title, current.summary, current.items). 이전 진행은 축약·교체 가능. 상세 누적 이력은 내부 개발 저장소에서 유지.
- `index.html`: JavaScript 실패 시 최신 기본 내용을 표시하므로 progress.json 수정 시 정적 대체 문구도 동기화.
- GitHub Pages: main / (root). 개인정보, 승인되지 않은 이미지 및 내부 소스 공개 금지.
