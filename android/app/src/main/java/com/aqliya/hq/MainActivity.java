package com.aqliya.hq;

import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Color;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.os.Build;
import android.os.Bundle;
import android.util.TypedValue;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.widget.Button;
import android.widget.FrameLayout;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.TextView;
import androidx.annotation.NonNull;
import androidx.biometric.BiometricManager;
import androidx.biometric.BiometricPrompt;
import androidx.core.content.ContextCompat;
import com.getcapacitor.BridgeActivity;
import java.util.concurrent.Executor;

public class MainActivity extends BridgeActivity {
    public static MainActivity instance = null;
    private static final String PREFS_NAME = "nexus_copilot_security";
    private static final String KEY_LOCK_ENABLED = "biometric_lock_enabled";
    private static final long RELOCK_GRACE_MS = 15_000L; // Re-lock after 15s in background

    private String pendingSharedText = null;
    private FrameLayout lockOverlay = null;
    private TextView statusLabel = null;
    private boolean isUnlocked = false;
    private boolean isPromptShowing = false;
    private long lastBackgroundAt = 0L;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        instance = this;
        handleSendIntent(getIntent());

        // Attach JS bridge for Settings screen toggle
        if (getBridge() != null && getBridge().getWebView() != null) {
            getBridge().getWebView().addJavascriptInterface(new BiometricJsBridge(), "NexusBiometric");
        }

        // Apply FLAG_SECURE to hide sensitive emails/chats in recent apps preview
        applySecureFlag();

        // Build native lock overlay sitting above WebView
        buildLockOverlay();

        // Enforce biometric lock immediately on cold start if enabled & device supports it
        if (isLockEnabled() && canAuthenticateDevice()) {
            showLockAndPrompt();
        } else {
            isUnlocked = true;
            hideLockOverlay();
        }
    }

    private SharedPreferences getSecurityPrefs() {
        return getSharedPreferences(PREFS_NAME, MODE_PRIVATE);
    }

    private boolean isLockEnabled() {
        return getSecurityPrefs().getBoolean(KEY_LOCK_ENABLED, true);
    }

    private void setLockEnabled(boolean enabled) {
        getSecurityPrefs().edit().putBoolean(KEY_LOCK_ENABLED, enabled).apply();
        runOnUiThread(this::applySecureFlag);
    }

    private void applySecureFlag() {
        if (isLockEnabled()) {
            getWindow().addFlags(WindowManager.LayoutParams.FLAG_SECURE);
        } else {
            getWindow().clearFlags(WindowManager.LayoutParams.FLAG_SECURE);
        }
    }

    private boolean canAuthenticateDevice() {
        BiometricManager bm = BiometricManager.from(this);
        int authenticators = Build.VERSION.SDK_INT >= Build.VERSION_CODES.R
            ? (BiometricManager.Authenticators.BIOMETRIC_STRONG
                | BiometricManager.Authenticators.BIOMETRIC_WEAK
                | BiometricManager.Authenticators.DEVICE_CREDENTIAL)
            : (BiometricManager.Authenticators.BIOMETRIC_WEAK
                | BiometricManager.Authenticators.DEVICE_CREDENTIAL);
        int result = bm.canAuthenticate(authenticators);
        return result == BiometricManager.BIOMETRIC_SUCCESS;
    }

    private int dp(int value) {
        return (int) TypedValue.applyDimension(
            TypedValue.COMPLEX_UNIT_DIP,
            value,
            getResources().getDisplayMetrics()
        );
    }

    private void buildLockOverlay() {
        if (lockOverlay != null) return;

        lockOverlay = new FrameLayout(this);
        lockOverlay.setBackgroundColor(Color.parseColor("#06141d"));
        lockOverlay.setClickable(true);
        lockOverlay.setFocusable(true);
        lockOverlay.setElevation(1000f);

        LinearLayout card = new LinearLayout(this);
        card.setOrientation(LinearLayout.VERTICAL);
        card.setGravity(Gravity.CENTER_HORIZONTAL);
        card.setPadding(dp(28), dp(28), dp(28), dp(28));

        ImageView icon = new ImageView(this);
        icon.setImageResource(R.mipmap.ic_launcher);
        LinearLayout.LayoutParams iconParams = new LinearLayout.LayoutParams(dp(92), dp(92));
        iconParams.bottomMargin = dp(20);
        card.addView(icon, iconParams);

        TextView title = new TextView(this);
        title.setText("Nexus Copilot");
        title.setTextColor(Color.WHITE);
        title.setTextSize(TypedValue.COMPLEX_UNIT_SP, 22);
        title.setTypeface(null, Typeface.BOLD);
        title.setGravity(Gravity.CENTER);
        card.addView(title);

        statusLabel = new TextView(this);
        statusLabel.setText("التطبيق محمي ببصمة الجهاز");
        statusLabel.setTextColor(Color.parseColor("#94a3b8"));
        statusLabel.setTextSize(TypedValue.COMPLEX_UNIT_SP, 14);
        statusLabel.setGravity(Gravity.CENTER);
        LinearLayout.LayoutParams subParams = new LinearLayout.LayoutParams(
            ViewGroup.LayoutParams.WRAP_CONTENT,
            ViewGroup.LayoutParams.WRAP_CONTENT
        );
        subParams.topMargin = dp(8);
        subParams.bottomMargin = dp(28);
        card.addView(statusLabel, subParams);

        Button unlockBtn = new Button(this);
        unlockBtn.setText("فتح بالبصمة");
        unlockBtn.setTextColor(Color.parseColor("#041218"));
        unlockBtn.setTextSize(TypedValue.COMPLEX_UNIT_SP, 15);
        unlockBtn.setTypeface(null, Typeface.BOLD);
        unlockBtn.setAllCaps(false);
        GradientDrawable btnBg = new GradientDrawable();
        btnBg.setColor(Color.parseColor("#2dd4bf"));
        btnBg.setCornerRadius(dp(14));
        unlockBtn.setBackground(btnBg);
        unlockBtn.setPadding(dp(36), dp(14), dp(36), dp(14));
        unlockBtn.setOnClickListener(v -> triggerBiometricPrompt());
        card.addView(unlockBtn);

        FrameLayout.LayoutParams cardParams = new FrameLayout.LayoutParams(
            ViewGroup.LayoutParams.WRAP_CONTENT,
            ViewGroup.LayoutParams.WRAP_CONTENT,
            Gravity.CENTER
        );
        lockOverlay.addView(card, cardParams);

        ViewGroup root = findViewById(android.R.id.content);
        root.addView(lockOverlay, new FrameLayout.LayoutParams(
            ViewGroup.LayoutParams.MATCH_PARENT,
            ViewGroup.LayoutParams.MATCH_PARENT
        ));
        lockOverlay.setVisibility(View.GONE);
    }

    private void showLockAndPrompt() {
        runOnUiThread(() -> {
            isUnlocked = false;
            if (lockOverlay != null) {
                lockOverlay.setVisibility(View.VISIBLE);
                lockOverlay.bringToFront();
            }
            if (statusLabel != null) {
                statusLabel.setText("التطبيق محمي ببصمة الجهاز");
            }
            triggerBiometricPrompt();
        });
    }

    private void hideLockOverlay() {
        runOnUiThread(() -> {
            if (lockOverlay != null) {
                lockOverlay.setVisibility(View.GONE);
            }
        });
    }

    private void triggerBiometricPrompt() {
        if (isPromptShowing || isFinishing()) return;
        if (!canAuthenticateDevice()) {
            isUnlocked = true;
            hideLockOverlay();
            return;
        }

        isPromptShowing = true;
        Executor executor = ContextCompat.getMainExecutor(this);
        BiometricPrompt biometricPrompt = new BiometricPrompt(
            this,
            executor,
            new BiometricPrompt.AuthenticationCallback() {
                @Override
                public void onAuthenticationSucceeded(@NonNull BiometricPrompt.AuthenticationResult result) {
                    super.onAuthenticationSucceeded(result);
                    isPromptShowing = false;
                    isUnlocked = true;
                    lastBackgroundAt = 0L;
                    hideLockOverlay();
                }

                @Override
                public void onAuthenticationError(int errorCode, @NonNull CharSequence errString) {
                    super.onAuthenticationError(errorCode, errString);
                    isPromptShowing = false;
                    if (statusLabel != null) {
                        statusLabel.setText("اضغط «فتح بالبصمة» للمتابعة");
                    }
                }

                @Override
                public void onAuthenticationFailed() {
                    super.onAuthenticationFailed();
                    if (statusLabel != null) {
                        statusLabel.setText("لم يتم التعرف على البصمة — حاول مجدداً");
                    }
                }
            }
        );

        BiometricPrompt.PromptInfo.Builder builder = new BiometricPrompt.PromptInfo.Builder()
            .setTitle("Nexus Copilot")
            .setSubtitle("تحقق ببصمة الجهاز أو رمز القفل للمتابعة");

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            builder.setAllowedAuthenticators(
                BiometricManager.Authenticators.BIOMETRIC_STRONG
                    | BiometricManager.Authenticators.BIOMETRIC_WEAK
                    | BiometricManager.Authenticators.DEVICE_CREDENTIAL
            );
        } else {
            builder.setDeviceCredentialAllowed(true);
        }

        try {
            biometricPrompt.authenticate(builder.build());
        } catch (Exception e) {
            isPromptShowing = false;
            if (statusLabel != null) {
                statusLabel.setText("اضغط «فتح بالبصمة» للمتابعة");
            }
        }
    }

    @Override
    public void onPause() {
        super.onPause();
        if (isUnlocked && isLockEnabled()) {
            lastBackgroundAt = System.currentTimeMillis();
        }
    }

    @Override
    public void onResume() {
        super.onResume();
        if (isLockEnabled() && canAuthenticateDevice()) {
            boolean graceExpired = lastBackgroundAt > 0L
                && (System.currentTimeMillis() - lastBackgroundAt) > RELOCK_GRACE_MS;
            if (!isUnlocked || graceExpired) {
                showLockAndPrompt();
            }
        } else {
            isUnlocked = true;
            hideLockOverlay();
        }
    }

    public class BiometricJsBridge {
        @JavascriptInterface
        public boolean isAvailable() {
            return canAuthenticateDevice();
        }

        @JavascriptInterface
        public boolean isEnabled() {
            return isLockEnabled();
        }

        @JavascriptInterface
        public void setEnabled(boolean enabled) {
            setLockEnabled(enabled);
        }

        @JavascriptInterface
        public void lockNow() {
            if (canAuthenticateDevice()) {
                setLockEnabled(true);
                showLockAndPrompt();
            }
        }
    }

    @Override
    public void onDestroy() {
        if (instance == this) {
            instance = null;
        }
        super.onDestroy();
    }

    public static void dispatchNotificationToWeb(final String pkg, final String title, final String text) {
        // Legacy notification listener compatibility hook (kept no-op in Nexus Copilot v2.1.0)
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        handleSendIntent(intent);
        dispatchSharedText();
    }

    private void handleSendIntent(Intent intent) {
        if (intent != null && Intent.ACTION_SEND.equals(intent.getAction())) {
            String type = intent.getType();
            if (type != null && ("text/plain".equals(type) || type.startsWith("text/"))) {
                String extraText = intent.getStringExtra(Intent.EXTRA_TEXT);
                if (extraText != null && !extraText.trim().isEmpty()) {
                    this.pendingSharedText = extraText.trim();
                }
            }
        }
    }

    private void dispatchSharedText() {
        if (pendingSharedText != null && getBridge() != null && getBridge().getWebView() != null) {
            final String textToSend = pendingSharedText;
            pendingSharedText = null;
            getBridge().getWebView().post(() -> {
                try {
                    String escaped = textToSend
                        .replace("\\", "\\\\")
                        .replace("\"", "\\\"")
                        .replace("\n", "\\n")
                        .replace("\r", "");
                    String js = "if (window.onAqliyaSharedText) { window.onAqliyaSharedText(\"" + escaped + "\"); }";
                    getBridge().getWebView().evaluateJavascript(js, null);
                } catch (Exception e) {
                    e.printStackTrace();
                }
            });
        }
    }
}
