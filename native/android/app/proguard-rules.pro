# Capacitor discovers JavaScript entry points, permission callbacks and
# activity results by reflection. Their names form part of the JS protocol.
-keepattributes RuntimeVisibleAnnotations,RuntimeVisibleParameterAnnotations,AnnotationDefault,Signature,InnerClasses,EnclosingMethod,SourceFile,LineNumberTable
-keep class * extends com.getcapacitor.Plugin { *; }
-keep class com.getcapacitor.Plugin { *; }
-keep @interface com.getcapacitor.PluginMethod
-keep @interface com.getcapacitor.annotation.**
-keepclassmembers class * {
    @android.webkit.JavascriptInterface <methods>;
}
# Keep native callbacks and data objects used in backup / Health Connect flows.
-keep,allowoptimization class com.ezpz.fitness.** { *; }
-keepnames class * implements androidx.health.connect.client.records.Record
