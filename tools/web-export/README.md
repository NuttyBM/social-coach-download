Regenerates `docs/data.js` from the Android app's Kotlin content files.

1. `python3 slice.py <android-src-dir> out/` (keeps only the data declarations), then copy `Dump.kt`, `Stub.kt` and `Personas.kt` into `out/`.
2. `kotlinc out -include-runtime -d d.jar && java -Dfile.encoding=UTF-8 -Dstdout.encoding=UTF-8 -jar d.jar > data.json`
3. `(printf 'window.DATA = '; cat data.json; printf ';\n') > ../../docs/data.js`, then bump `VERSION` in `docs/sw.js`.
