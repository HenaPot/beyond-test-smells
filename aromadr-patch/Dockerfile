# Patched AromaDr for RQ1.5: same pinned image, only the two Jest extractors replaced.
# The *.orig.js files are the untouched originals copied out of this image; diff against them to see the patch.
# Build: docker build -t aromadr-patched aromadr-patch/
FROM --platform=linux/arm64 publioblenilio/aromadr@sha256:30f2ddc76f48312204d5a22b9551c38d1c3046aba884e8407115d8c8aca7012f
COPY extract-tests-from-javascript-jest-ast.js extract-tests-from-typescript-jest-ast.js /app/aromadr/services/extract-tests-from-ast/
