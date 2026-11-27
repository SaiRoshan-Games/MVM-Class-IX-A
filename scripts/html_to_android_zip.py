#!/usr/bin/env python3
"""
Converts a standalone HTML5 web app into a ready-to-build Android Studio Kotlin WebView project (.zip)
with automatic detection of Camera, Microphone, and Notification permissions.
"""
import os
import re
import sys
import zipfile
from pathlib import Path


def slugify(text: str) -> str:
    cleaned = re.sub(r'[^a-zA-Z0-9]+', '_', text).strip('_').lower()
    if not cleaned:
        return 'student_app'
    if cleaned[0].isdigit():
        cleaned = 'app_' + cleaned
    return cleaned[:28]


def extract_title(html_text: str, fallback: str) -> str:
    m = re.search(r'<title[^>]*>(.*?)</title>', html_text, re.IGNORECASE | re.DOTALL)
    if m:
        t = re.sub(r'\s+', ' ', m.group(1)).strip()
        if t:
            return t[:48]
    return fallback[:48]


def detect_permissions(html_text: str):
    lower = html_text.lower()
    uses_camera = any(k in lower for k in ['getusermedia', 'video:', 'facingmode', 'facelandmarker', 'camera'])
    uses_mic = any(k in lower for k in ['audio:', 'mediarecorder', 'microphone', 'speechrecognition'])
    uses_notif = 'notification' in lower
    return {
        'camera': uses_camera,
        'microphone': uses_mic,
        'notifications': uses_notif,
    }


def build_android_project_zip(html_path: str, output_zip_path: str, app_name_override: str = '') -> dict:
    src = Path(html_path)
    if not src.exists():
        raise FileNotFoundError(f'HTML file not found: {html_path}')

    html_bytes = src.read_bytes()
    html_text = html_bytes.decode('utf-8', errors='replace')

    base_label = app_name_override.strip() or src.stem
    app_title = extract_title(html_text, base_label)
    safe_pkg_slug = slugify(base_label)
    package_name = f'in.mvmpondicherry.exhibition.{safe_pkg_slug}'
    root_dir = f'{safe_pkg_slug}_android_project'
    perms = detect_permissions(html_text)

    manifest_perms = [
        '    <uses-permission android:name="android.permission.INTERNET" />',
        '    <uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />',
    ]
    if perms['camera']:
        manifest_perms.append('    <uses-permission android:name="android.permission.CAMERA" />')
        manifest_perms.append('    <uses-feature android:name="android.hardware.camera" android:required="false" />')
    if perms['microphone']:
        manifest_perms.append('    <uses-permission android:name="android.permission.RECORD_AUDIO" />')
        manifest_perms.append('    <uses-permission android:name="android.permission.MODIFY_AUDIO_SETTINGS" />')
    if perms['notifications']:
        manifest_perms.append('    <uses-permission android:name="android.permission.POST_NOTIFICATIONS" />')

    manifest_xml = f'''<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android">

{chr(10).join(manifest_perms)}

    <application
        android:allowBackup="true"
        android:label="@string/app_name"
        android:supportsRtl="true"
        android:usesCleartextTraffic="true"
        android:theme="@android:style/Theme.DeviceDefault.Light.NoActionBar">
        <activity
            android:name=".MainActivity"
            android:exported="true"
            android:configChanges="orientation|screenSize|keyboardHidden">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>
    </application>
</manifest>
'''

    settings_gradle = f'''pluginManagement {{
    repositories {{
        google()
        mavenCentral()
        gradlePluginPortal()
    }}
}}
dependencyResolutionManagement {{
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories {{
        google()
        mavenCentral()
    }}
}}
rootProject.name = "{safe_pkg_slug}"
include(":app")
'''

    root_build_gradle = '''plugins {
    id("com.android.application") version "8.4.0" apply false
    id("org.jetbrains.kotlin.android") version "1.9.24" apply false
}
'''

    app_build_gradle = f'''plugins {{
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}}

android {{
    namespace = "{package_name}"
    compileSdk = 34

    defaultConfig {{
        applicationId = "{package_name}"
        minSdk = 24
        targetSdk = 34
        versionCode = 1
        versionName = "1.0"
    }}

    buildTypes {{
        release {{
            isMinifyEnabled = false
        }}
    }}
    compileOptions {{
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }}
    kotlinOptions {{
        jvmTarget = "17"
    }}
}}

dependencies {{
    implementation("androidx.core:core-ktx:1.13.1")
    implementation("androidx.appcompat:appcompat:1.7.0")
    implementation("androidx.webkit:webkit:1.11.0")
}}
'''

    escaped_title = app_title.replace('&', '&amp;').replace('<', '&lt;').replace('"', '\\"')
    strings_xml = f'''<?xml version="1.0" encoding="utf-8"?>
<resources>
    <string name="app_name">{escaped_title}</string>
</resources>
'''

    runtime_perm_list = []
    if perms['camera']:
        runtime_perm_list.append('Manifest.permission.CAMERA')
    if perms['microphone']:
        runtime_perm_list.append('Manifest.permission.RECORD_AUDIO')

    runtime_perm_block = ', '.join(runtime_perm_list)

    main_activity_kt = f'''package {package_name}

import android.Manifest
import android.annotation.SuppressLint
import android.content.pm.PackageManager
import android.os.Build
import android.os.Bundle
import android.webkit.PermissionRequest
import android.webkit.WebChromeClient
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.activity.result.contract.ActivityResultContracts
import androidx.appcompat.app.AppCompatActivity
import androidx.core.content.ContextCompat

class MainActivity : AppCompatActivity() {{
    private lateinit var webView: WebView

    private val permissionLauncher = registerForActivityResult(
        ActivityResultContracts.RequestMultiplePermissions()
    ) {{ _ ->
        webView.loadUrl("file:///android_asset/index.html")
    }}

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {{
        super.onCreate(savedInstanceState)
        webView = WebView(this)
        setContentView(webView)

        val ws: WebSettings = webView.settings
        ws.javaScriptEnabled = true
        ws.domStorageEnabled = true
        ws.databaseEnabled = true
        ws.mediaPlaybackRequiresUserGesture = false
        ws.allowFileAccess = true
        ws.allowContentAccess = true

        webView.webViewClient = WebViewClient()
        webView.webChromeClient = object : WebChromeClient() {{
            override fun onPermissionRequest(request: PermissionRequest) {{
                runOnUiThread {{
                    request.grant(request.resources)
                }}
            }}
        }}

        val needed = mutableListOf<String>({runtime_perm_block})
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {{
            needed.add(Manifest.permission.POST_NOTIFICATIONS)
        }}

        val missing = needed.filter {{
            ContextCompat.checkSelfPermission(this, it) != PackageManager.PERMISSION_GRANTED
        }}

        if (missing.isNotEmpty()) {{
            permissionLauncher.launch(missing.toTypedArray())
        }} else {{
            webView.loadUrl("file:///android_asset/index.html")
        }}
    }}

    override fun onBackPressed() {{
        if (webView.canGoBack()) {{
            webView.goBack()
        }} else {{
            super.onBackPressed()
        }}
    }}
}}
'''

    readme_txt = f'''MVM Project Day Class 9-A — Android WebView APK Project
App Title: {app_title}
Package ID: {package_name}
Detected Permissions: Camera={perms["camera"]}, Microphone={perms["microphone"]}, Notifications={perms["notifications"]}

HOW TO GENERATE YOUR SIGNED .APK:
1. Unzip this folder and open "{root_dir}" in Android Studio.
2. Wait for Gradle Sync to finish.
3. Click "Build" -> "Build Bundle(s) / APK(s)" -> "Build APK(s)".
4. Upload the generated app-debug.apk / release APK inside the MVM Admin Panel under this project's "Student Interactive App (HTML / APK)" section so visitors can download the APK in 1 tap!
'''

    out_path = Path(output_zip_path)
    out_path.parent.mkdir(parents=True, exist_ok=True)

    pkg_path = package_name.replace('.', '/')
    with zipfile.ZipFile(out_path, 'w', compression=zipfile.ZIP_DEFLATED) as zf:
        zf.writestr(f'{root_dir}/settings.gradle.kts', settings_gradle)
        zf.writestr(f'{root_dir}/build.gradle.kts', root_build_gradle)
        zf.writestr(f'{root_dir}/app/build.gradle.kts', app_build_gradle)
        zf.writestr(f'{root_dir}/app/src/main/AndroidManifest.xml', manifest_xml)
        zf.writestr(f'{root_dir}/app/src/main/res/values/strings.xml', strings_xml)
        zf.writestr(f'{root_dir}/app/src/main/java/{pkg_path}/MainActivity.kt', main_activity_kt)
        zf.writestr(f'{root_dir}/app/src/main/assets/index.html', html_bytes)
        zf.writestr(f'{root_dir}/BUILD_APK_README.txt', readme_txt)

    return {
        'ok': True,
        'appTitle': app_title,
        'packageName': package_name,
        'permissions': perms,
        'zipSizeBytes': out_path.stat().st_size,
    }


if __name__ == '__main__':
    if len(sys.argv) < 3:
        print('Usage: html_to_android_zip.py <input.html> <output.zip> [app_name]', file=sys.stderr)
        sys.exit(1)
    html_in = sys.argv[1]
    zip_out = sys.argv[2]
    name_arg = sys.argv[3] if len(sys.argv) > 3 else ''
    import json
    result = build_android_project_zip(html_in, zip_out, name_arg)
    print(json.dumps(result))
