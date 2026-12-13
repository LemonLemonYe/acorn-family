package studio.acorn.cloudjourney;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.util.Base64;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.Toast;
import java.io.ByteArrayInputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.OutputStream;
import java.util.Collections;
import java.util.concurrent.atomic.AtomicBoolean;

public final class GameActivity extends Activity {
    private static final String HOST = "appassets.androidplatform.net";
    private static final String GAME = "https://" + HOST + "/index.html";
    private static final int EXPORT = 64;
    private final AtomicBoolean saving = new AtomicBoolean(false);
    private WebView web;

    @SuppressLint("SetJavaScriptEnabled")
    @Override public void onCreate(Bundle saved) {
        super.onCreate(saved);
        setVolumeControlStream(android.media.AudioManager.STREAM_MUSIC);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        FrameLayout root = new FrameLayout(this);
        root.setBackgroundColor(0xff44c9f2);
        if (Build.VERSION.SDK_INT >= 30) {
            getWindow().setDecorFitsSystemWindows(false);
            root.setOnApplyWindowInsetsListener((v, w) -> {
                android.graphics.Insets bars = w.getInsets(WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
                v.setPadding(bars.left, bars.top, bars.right, bars.bottom);
                return WindowInsets.CONSUMED;
            });
        } else if (Build.VERSION.SDK_INT >= 28) {
            WindowManager.LayoutParams lp = getWindow().getAttributes();
            lp.layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_NEVER;
            getWindow().setAttributes(lp);
        }
        web = new WebView(this);
        web.setBackgroundColor(0xff44c9f2);
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        web.setHorizontalScrollBarEnabled(false);
        web.setVerticalScrollBarEnabled(false);
        WebSettings settings = web.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setBlockNetworkLoads(true);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setTextZoom(100);
        settings.setOffscreenPreRaster(true);
        settings.setSupportZoom(false);
        web.setWebViewClient(new LocalGame());
        web.addJavascriptInterface(new Photos(), "AcornAlbum");
        root.addView(web, new FrameLayout.LayoutParams(-1, -1));
        setContentView(root);
        if (saved != null) saving.set(saved.getBoolean("saving", false));
        if (Build.VERSION.SDK_INT >= 33) {
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(
                android.window.OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::navigateBack);
        }
        fullscreen();
        web.loadUrl(GAME);
    }
    private class LocalGame extends WebViewClient {
        @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest r) {
            return !GAME.equals(r.getUrl().toString());
        }
        @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest r) {
            Uri u = r.getUrl();
            String p = u.getEncodedPath();
            if ("https".equals(u.getScheme()) && HOST.equals(u.getEncodedAuthority())
                    && "GET".equals(r.getMethod()) && p != null
                    && ("/index.html".equals(p) || p.matches("/art/[a-zA-Z0-9]+[.]webp"))) {
                try {
                    boolean page = p.endsWith("html");
                    return new WebResourceResponse(page ? "text/html" : "image/webp",page ? "utf-8" : null,
                        200, "OK", Collections.singletonMap("Cache-Control","no-store"),
                        getAssets().open(p.substring(1)));
                } catch (IOException ignored) { }
            }
            return new WebResourceResponse("text/plain","utf-8",404,"Not Found",null,
                new ByteArrayInputStream(new byte[0]));
        }
    }
    private void fullscreen() {
        if (Build.VERSION.SDK_INT >= 30) {
            WindowInsetsController ctl = getWindow().getInsetsController();
            if (ctl != null) {
                ctl.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
                ctl.hide(WindowInsets.Type.systemBars());
            }
        } else {
            getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN |
                View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_STABLE |
                View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY);
        }
    }
    @Override public void onWindowFocusChanged(boolean focus) {
        super.onWindowFocusChanged(focus);
        if (focus) fullscreen();
    }
    @Override protected void onPause() {
        if (web != null) {
            web.evaluateJavascript("window.acornSuspend && acornSuspend()", null);
            web.onPause();
        }
        super.onPause();
    }
    @Override protected void onResume() {
        super.onResume();
        if (web != null) web.onResume();
    }
    @Override public void onBackPressed() { navigateBack(); }
    private void navigateBack() {
        if (web == null) { moveTaskToBack(true); return; }
        web.evaluateJavascript("window.acornBack && acornBack()", result -> {
            if (!"true".equals(result) && !isFinishing()) moveTaskToBack(true);
        });
    }
    @Override protected void onSaveInstanceState(Bundle out) {
        out.putBoolean("saving", saving.get());
        super.onSaveInstanceState(out);
    }
    @Override protected void onDestroy() {
        if (web != null) {
            ((ViewGroup) web.getParent()).removeView(web);
            web.removeJavascriptInterface("AcornAlbum");
            web.destroy(); web = null;
        }
        super.onDestroy();
    }
    private File photoFile() { return new File(getCacheDir(), "acorn-album.png"); }
    private void done(String msg) {
        photoFile().delete();
        saving.set(false);
        if (msg != null) runOnUiThread(() -> Toast.makeText(getApplicationContext(), msg, Toast.LENGTH_SHORT).show());
    }
    private final class Photos {
        // Some WebViews reuse stale GPU tiles after swapping a scene for a menu.
        // Keep the scroll pane together and switch back to the GPU for play.
        @JavascriptInterface public void sheet(boolean visible) {
            int type = visible ? View.LAYER_TYPE_SOFTWARE : View.LAYER_TYPE_NONE;
            runOnUiThread(() -> {
                if (web != null && web.getLayerType() != type) {
                    web.setLayerType(type, null);
                    web.postInvalidateOnAnimation();
                }
            });
        }
        @JavascriptInterface public void save(String png) {
            if (png == null || png.length() > 6600000 || !png.startsWith("iVBORw0KGgo") ||
                !saving.compareAndSet(false, true)) return;
            try (FileOutputStream out = new FileOutputStream(photoFile())) {
                out.write(Base64.decode(png, Base64.NO_WRAP));
            } catch (IOException | IllegalArgumentException err) {
                done("合影保存失败，请检查剩余空间"); return;
            }
            runOnUiThread(() -> {
                if (isFinishing() || web == null || !GAME.equals(web.getUrl())) { done(null); return; }
                Intent intent = new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
                    .setType("image/png").putExtra(Intent.EXTRA_TITLE, "橡果一家-旅行合影.png");
                try { startActivityForResult(intent, EXPORT); }
                catch (ActivityNotFoundException err) { done("找不到文件选择器"); }
            });
        }
    }
    @Override protected void onActivityResult(int code, int result, Intent data) {
        super.onActivityResult(code, result, data);
        if (code != EXPORT || !saving.get()) return;
        Uri uri = data == null ? null : data.getData();
        if (result != RESULT_OK || uri == null || !"content".equals(uri.getScheme())) { done(null); return; }
        new Thread(() -> {
            try (FileInputStream in = new FileInputStream(photoFile());
                 OutputStream out = getContentResolver().openOutputStream(uri, "w")) {
                if (out == null) throw new IOException();
                byte[] buf = new byte[32768]; int n;
                while ((n = in.read(buf)) != -1) out.write(buf, 0, n);
            } catch (IOException | RuntimeException err) { done("保存失败，请重新选择位置"); return; }
            done("旅行合影已保存");
        }).start();
    }
}
