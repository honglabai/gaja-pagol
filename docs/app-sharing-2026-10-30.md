# 약속 공유·앱 알려주기

약속 메시지 끝에 공개 앱 주소 https://pagol.zeromorow.chatgpt.site/?open=chrome 를 추가한다. 약속의 이름·일시·장소·동반자·메모는 기존 방식대로 텍스트에 포함하며 URL에는 개인정보를 넣지 않는다. 받는 사람에게 약속이 자동 등록되는 기능은 아니다.

설치 완료 이벤트 또는 독립 실행 상태에서 기존 홈 추가 버튼 대신 알려주기 버튼을 표시한다. 설치 이벤트 때 해당 버튼만 교체하여 작성 중인 입력은 유지한다. 설정에도 친구에게 알려주기 표시. 알려주기에서 링크 복사와 기기 공유를 제공하며, 복사가 차단되면 기존 길게 눌러 복사 화면을 사용한다.

공유 링크로 모바일 카카오톡 등 내장 브라우저에서 진입할 때 Chrome으로 열기와 그대로 사용 버튼을 제공한다. Android는 com.android.chrome 패키지를 지정한 intent와 안전한 HTTPS 대체 주소, iOS는 googlechromes 스킴을 사용한다. 외부 앱을 자동 강제 실행하지 않는다. 실제 전환은 Chrome 설치 여부와 메신저/OS 정책에 따라 달라진다. Chrome 미설치 시 iOS 스킴은 실행되지 않으므로 안내와 그대로 사용 버튼을 유지한다.

근거: Chrome 개발자 Android intents https://developer.chrome.com/docs/android/intents , Chromium iOS https://chromium.googlesource.com/chromium/src.git/+/master/docs/ios/opening_links.md . 네이티브 앱 간 전환은 현 환경에서 실기기 검증하지 못함. 링크 구성·분기 자동 검증과 모바일 너비 브라우저에서 설치 이벤트 후 버튼 전환, 공유 문구 클립보드 내용, 링크 복사 검증 수행.
