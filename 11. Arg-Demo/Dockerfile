FROM alpine
ARG BUILD_VER=v1
ENV APP_ENV=development
RUN echo "build ke time version tha: $BUILD_VER" > /info.txt
CMD ["sh", "-c", "cat /info.txt; echo APP_ENV=$APP_ENV; echo BUILD_VER=$BUILD_VER"]
