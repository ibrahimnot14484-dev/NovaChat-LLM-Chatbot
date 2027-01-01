# Only leaves out what is never used.
-dontobfuscate
-dontoptimize
-keepattributes *
# These are looked up by name, from C++ or while the app runs.
-keep class app.streamclipper.** { *; }
-keep class com.k2fsa.sherpa.onnx.** { *; }
-keep class ai.onnxruntime.** { *; }
-keep class com.yausername.** { *; }
-keep class com.fasterxml.jackson.** { *; }
# Mentioned by libraries, for things that this app does not do.
-dontwarn **
