package com.gruposg.letrasingles;

import android.app.Activity;
import androidx.activity.result.ActivityResult;
import androidx.activity.result.ActivityResultLauncher;
import androidx.activity.result.IntentSenderRequest;
import androidx.activity.result.contract.ActivityResultContracts;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.google.android.gms.auth.api.identity.AuthorizationRequest;
import com.google.android.gms.auth.api.identity.AuthorizationResult;
import com.google.android.gms.auth.api.identity.Identity;
import com.google.android.gms.common.api.ApiException;
import com.google.android.gms.common.api.CommonStatusCodes;
import com.google.android.gms.common.api.Scope;
import java.util.Collections;

/** Pide a Google permiso de lectura de YouTube y devuelve el token de acceso. */
@CapacitorPlugin(name = "GoogleAuth")
public class GoogleAuthPlugin extends Plugin {

    private static final String YOUTUBE_READONLY = "https://www.googleapis.com/auth/youtube.readonly";

    private ActivityResultLauncher<IntentSenderRequest> consent;
    private PluginCall pending;

    @Override
    public void load() {
        consent = bridge.registerForActivityResult(
            new ActivityResultContracts.StartIntentSenderForResult(),
            this::onConsent
        );
    }

    @PluginMethod
    public void signIn(PluginCall call) {
        if (pending != null) {
            call.reject("Ya hay un inicio de sesión en curso.");
            return;
        }
        pending = call;
        AuthorizationRequest request = AuthorizationRequest.builder()
            .setRequestedScopes(Collections.singletonList(new Scope(YOUTUBE_READONLY)))
            .build();
        Identity.getAuthorizationClient(getActivity())
            .authorize(request)
            .addOnSuccessListener(result -> {
                if (result.hasResolution()) {
                    consent.launch(new IntentSenderRequest.Builder(result.getPendingIntent().getIntentSender()).build());
                } else {
                    finish(result);
                }
            })
            .addOnFailureListener(this::fail);
    }

    private void onConsent(ActivityResult activityResult) {
        if (pending == null) return;
        try {
            finish(Identity.getAuthorizationClient(getActivity()).getAuthorizationResultFromIntent(activityResult.getData()));
        } catch (ApiException e) {
            fail(e);
        } catch (RuntimeException e) {
            if (activityResult.getResultCode() == Activity.RESULT_CANCELED) reject("Inicio de sesión cancelado.");
            else fail(e);
        }
    }

    private void finish(AuthorizationResult result) {
        if (result.getAccessToken() == null) {
            reject("Google no entregó el permiso.");
            return;
        }
        JSObject data = new JSObject();
        data.put("accessToken", result.getAccessToken());
        PluginCall call = pending;
        pending = null;
        call.resolve(data);
    }

    private void fail(Exception e) {
        int code = e instanceof ApiException ? ((ApiException) e).getStatusCode() : 0;
        if (code == CommonStatusCodes.CANCELED) reject("Inicio de sesión cancelado.");
        else if (code == CommonStatusCodes.DEVELOPER_ERROR) reject("Falta configurar la app en Google (código 10).");
        else reject("Google no pudo iniciar sesión: " + e.getMessage());
    }

    private void reject(String message) {
        PluginCall call = pending;
        pending = null;
        call.reject(message);
    }
}
