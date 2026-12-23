// 안드로이드 프로젝트(자동 생성 · git 제외)에 꼭 필요한 설정을 덧입힘 — `npx cap add android` / `sync` 뒤에 실행
//  · 앱을 켜자마자 배경음악이 나오도록: 웹뷰의 '소리는 터치 후에만' 제한을 끔
const fs = require('fs'), path = require('path');
const f = path.join(__dirname, 'android/app/src/main/java/com/friendsisland/game/MainActivity.java');
if (!fs.existsSync(f)) { console.log('no android project yet'); process.exit(0); }
fs.writeFileSync(f, `package com.friendsisland.game;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
  @Override
  public void onCreate(Bundle savedInstanceState) {
    super.onCreate(savedInstanceState);
    allowAutoplay();
  }

  @Override
  public void onResume() {
    super.onResume();
    allowAutoplay();
  }

  // 터치하기 전에도 배경음악이 나오게
  private void allowAutoplay() {
    try {
      if (getBridge() != null && getBridge().getWebView() != null) {
        getBridge().getWebView().getSettings().setMediaPlaybackRequiresUserGesture(false);
        // 가로 폰에서 컴퓨터와 같은 비율로 보이게: 웹페이지의 viewport 너비 지정을 따르게
        getBridge().getWebView().getSettings().setUseWideViewPort(true);
        getBridge().getWebView().getSettings().setLoadWithOverviewMode(true);
      }
    } catch (Exception e) { /* 무시 */ }
  }
}
`);
console.log('patched', f);

// 가로 플레이 전용: 앱은 가로로 고정
const mf = path.join(__dirname, 'android/app/src/main/AndroidManifest.xml');
if (fs.existsSync(mf)) {
  let x = fs.readFileSync(mf, 'utf8');
  if (!/screenOrientation/.test(x)) { x = x.replace('<activity', '<activity\n            android:screenOrientation="sensorLandscape"'); fs.writeFileSync(mf, x); console.log('landscape locked'); }
}
