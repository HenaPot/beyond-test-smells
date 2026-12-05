# Step 7: the environment the sampled tests run in (Node 24.4.0, as JSTestCraft). Built by run_tests.py build.
# Sources: the commits in data/SOURCE.md; package.json and lockfiles: data/run_env/.
FROM node:24.4.0-bookworm

ARG PROJECTS
COPY --from=env . /env
COPY setup.sh reporter.cjs run_one.mjs bluebird_setup.cjs /opt/run/
RUN sh /opt/run/setup.sh && rm -rf /env && chown -R node:node /UT

# Not root: a test about file permissions must behave as it does for a normal user.
USER node
WORKDIR /UT/dataset
