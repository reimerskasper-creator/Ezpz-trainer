package com.ezpz.fitness;

import android.app.Activity;
import android.content.ClipData;
import android.content.Intent;
import android.os.Bundle;
import android.os.CancellationSignal;
import android.os.ParcelFileDescriptor;
import android.print.PageRange;
import android.print.PrintAttributes;
import android.print.PrintDocumentAdapter;
import android.print.PrintDocumentInfo;
import android.print.PrintManager;
import android.util.Base64;
import androidx.activity.result.ActivityResult;
import androidx.core.content.FileProvider;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.File;
import java.io.FileOutputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;

@CapacitorPlugin(name = "EzpzCookbook")
public class CookbookPlugin extends Plugin {
    private static final String PDF = "application/pdf";

    private String filename(PluginCall call) {
        String name = call.getString("name", "My Cookbook.pdf").replaceAll("[\\p{Cntrl}/\\\\:*?\"<>|]", "_");
        return name.length() > 120 ? "My Cookbook.pdf" : name;
    }

    private byte[] bytes(PluginCall call) {
        String encoded = call.getString("pdf", "");
        if (encoded.length() > 60_000_000) throw new IllegalArgumentException("PDF is too large");
        byte[] bytes = Base64.decode(encoded, Base64.DEFAULT);
        if (bytes.length < 5 || !"%PDF-".equals(new String(bytes, 0, 5, StandardCharsets.US_ASCII))) {
            throw new IllegalArgumentException("Invalid PDF");
        }
        return bytes;
    }

    @PluginMethod public void output(PluginCall call) {
        String action = call.getString("action", "");
        String name = filename(call);
        try {
            if ("save".equals(action)) {
                Intent intent = new Intent(Intent.ACTION_CREATE_DOCUMENT);
                intent.setType(PDF);
                intent.addCategory(Intent.CATEGORY_OPENABLE);
                intent.putExtra(Intent.EXTRA_TITLE, name);
                startActivityForResult(call, intent, "saved");
            } else if ("share".equals(action)) {
                File directory = new File(getContext().getCacheDir(), "cookbook");
                if (!directory.isDirectory() && !directory.mkdirs()) throw new IllegalStateException("PDF cache unavailable");
                File[] past = directory.listFiles();
                if (past != null) for (File file : past) {
                    if (file.lastModified() < System.currentTimeMillis() - 86_400_000L) file.delete();
                }
                File output = File.createTempFile("book-", ".pdf", directory);
                File named = new File(directory, output.getName().substring(0, output.getName().length() - 4) + "-" + name);
                if (output.renameTo(named)) output = named;
                try (FileOutputStream stream = new FileOutputStream(output)) { stream.write(bytes(call)); }
                var uri = FileProvider.getUriForFile(getContext(), getContext().getPackageName() + ".fileprovider", output);
                Intent share = new Intent(Intent.ACTION_SEND);
                share.setType(PDF);
                share.putExtra(Intent.EXTRA_STREAM, uri);
                share.setClipData(ClipData.newUri(getContext().getContentResolver(), name, uri));
                share.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                getActivity().runOnUiThread(() -> {
                    try { getActivity().startActivity(Intent.createChooser(share, "Share cookbook")); call.resolve(); }
                    catch (Exception error) { call.reject("Could not share PDF", error); }
                });
            } else if ("print".equals(action)) {
                byte[] pdf = bytes(call);
                int count = Math.max(1, call.getInt("pages", 1));
                getActivity().runOnUiThread(() -> {
                    try {
                        PrintManager manager = getContext().getSystemService(PrintManager.class);
                        if (manager == null) throw new IllegalStateException("Printing unavailable");
                        manager.print(name, new PrintDocumentAdapter() {
                            @Override public void onLayout(PrintAttributes old, PrintAttributes next,
                                    CancellationSignal signal, LayoutResultCallback result, Bundle extras) {
                                if (signal.isCanceled()) { result.onLayoutCancelled(); return; }
                                result.onLayoutFinished(new PrintDocumentInfo.Builder(name)
                                        .setContentType(PrintDocumentInfo.CONTENT_TYPE_DOCUMENT).setPageCount(count).build(),
                                        !next.equals(old));
                            }

                            @Override public void onWrite(PageRange[] ranges, ParcelFileDescriptor destination,
                                    CancellationSignal signal, WriteResultCallback result) {
                                new Thread(() -> {
                                    try (OutputStream stream = new ParcelFileDescriptor.AutoCloseOutputStream(destination)) {
                                        if (signal.isCanceled()) { result.onWriteCancelled(); return; }
                                        stream.write(pdf);
                                    } catch (Exception error) { result.onWriteFailed("Could not write PDF"); return; }
                                    if (signal.isCanceled()) result.onWriteCancelled();
                                    else result.onWriteFinished(new PageRange[]{PageRange.ALL_PAGES});
                                }, "cookbook-print").start();
                            }
                        }, new PrintAttributes.Builder().setMediaSize(PrintAttributes.MediaSize.NA_LETTER).build());
                        call.resolve();
                    } catch (Exception error) { call.reject("Could not print PDF", error); }
                });
            } else call.reject("Unknown PDF action");
        } catch (Exception error) { call.reject("Could not open PDF action", error); }
    }

    @ActivityCallback private void saved(PluginCall call, ActivityResult result) {
        if (call == null) return;
        var intent = result.getData();
        var uri = intent == null ? null : intent.getData();
        if (result.getResultCode() != Activity.RESULT_OK || uri == null) {
            call.resolve(new JSObject().put("saved", false));
            return;
        }
        try (OutputStream stream = getContext().getContentResolver().openOutputStream(uri, "wt")) {
            if (stream == null) throw new IllegalStateException("PDF destination unavailable");
            stream.write(bytes(call));
        } catch (Exception error) { call.reject("Could not save PDF", error); return; }
        call.resolve(new JSObject().put("saved", true));
    }
}
